# BR-APR — Business Rules: Phê duyệt (Approval)

> [!WARNING]
> **Trạng thái: DRAFT — reverse-engineered from backend.**
> Tài liệu này được trích xuất từ mã nguồn backend (`main` commit `b1c99ab`, branch `docs/ba-reverse-engineering`), **chưa phải** nguồn sự thật nghiệp vụ.
> Human owner phải duyệt / sửa từng rule. Mọi rule bị owner bác bỏ sẽ trở thành **Alignment Issue** với backend.
> Các hành vi đáng ngờ của backend **không** được ghi thành rule — xem mục [Backend Observations](#5-backend-observations).

| Thuộc tính | Giá trị |
|---|---|
| Module | Approval (`src/ApprovalWorkflow/Feature/Approval`) |
| Use case liên quan | [UC-APR-01](../use-cases/UC-APR-01-xem-hop-thu-phe-duyet.md), [UC-APR-02](../use-cases/UC-APR-02-phe-duyet-buoc-yeu-cau.md), [UC-APR-03](../use-cases/UC-APR-03-tu-choi-buoc-yeu-cau.md) |
| Độ tin cậy dẫn chứng | Code handler & entity (cao) · Integration test chỉ cover happy path (xem OBS-APR-06) |

---

## 1. Thuật ngữ

| Thuật ngữ | Định nghĩa |
|---|---|
| Hộp thư phê duyệt (Approval Inbox) | Danh sách các bước phê duyệt đến lượt người dùng hiện tại xử lý trên các yêu cầu đang chờ. |
| Bước phê duyệt (`RequestApproval`) | Bản ghi đại diện cho một bước duyệt của một yêu cầu cụ thể (`PEN` / `APR` / `REJ` / `SKP`). |
| Bước hiện hành | Bước có `Status = PEN` và có `StepOrder` nhỏ nhất còn đang `PEN` của một yêu cầu `PED`. |

---

## 2. Quy tắc quyền truy cập

| ID | Quy tắc | Áp dụng cho | Độ chắc chắn | Dẫn chứng |
|---|---|---|---|---|
| BR-APR-01 | Mọi endpoint trong module `Approval` yêu cầu người dùng đã đăng nhập (`[Authorize]`). | UC-APR-01..03 | Code | [ApprovalApi.cs#L9](../../src/ApprovalWorkflow/Feature/Approval/ApprovalApi.cs#L9) |
| BR-APR-02 | Hộp thư phê duyệt chỉ hiển thị các bước được gán cho **chính người dùng hiện tại** tại các workspace mà người dùng đang là thành viên **Active**. | UC-APR-01 | Code | [ApprovalInboxGet.cs#L59-L83](../../src/ApprovalWorkflow/Feature/Approval/GetApprovalInbox/ApprovalInboxGet.cs#L59-L83) |
| BR-APR-03 | Chỉ **chính người phê duyệt được gán** cho bước đó (`ApproverUserId == CurrentUserId`) mới được duyệt hoặc từ chối bước. | UC-APR-02, UC-APR-03 | Code | [ApproveRequest.cs#L75-L77](../../src/ApprovalWorkflow/Feature/Approval/ApproveRequest/ApproveRequest.cs#L75-L77), [RejectRequest.cs#L76-L78](../../src/ApprovalWorkflow/Feature/Approval/RejectRequest/RejectRequest.cs#L76-L78) |
| BR-APR-04 | Người phê duyệt phải đang là thành viên **Active** của workspace chứa yêu cầu tại thời điểm thực hiện duyệt hoặc từ chối. | UC-APR-02, UC-APR-03 | Code | [ApproveRequest.cs#L109-L119](../../src/ApprovalWorkflow/Feature/Approval/ApproveRequest/ApproveRequest.cs#L109-L119), [RejectRequest.cs#L110-L120](../../src/ApprovalWorkflow/Feature/Approval/RejectRequest/RejectRequest.cs#L110-L120) |

---

## 3. Quy tắc quy trình & chuyển trạng thái

| ID | Quy tắc | Áp dụng cho | Độ chắc chắn | Dẫn chứng |
|---|---|---|---|---|
| BR-APR-10 | Phê duyệt diễn ra **tuần tự theo `stepOrder` tăng dần**: một bước chỉ xuất hiện trong hộp thư và chỉ được phép xử lý (duyệt/từ chối) khi **không còn bước nào trước đó (`StepOrder` nhỏ hơn)** đang ở trạng thái `Pending` (`PEN`). | UC-APR-01..03 | Code | [ApprovalInboxGet.cs#L68-L74](../../src/ApprovalWorkflow/Feature/Approval/GetApprovalInbox/ApprovalInboxGet.cs#L68-L74), [ApproveRequest.cs#L97-L107](../../src/ApprovalWorkflow/Feature/Approval/ApproveRequest/ApproveRequest.cs#L97-L107), [RejectRequest.cs#L98-L108](../../src/ApprovalWorkflow/Feature/Approval/RejectRequest/RejectRequest.cs#L98-L108) |
| BR-APR-11 | Chỉ thao tác được trên bước đang ở trạng thái **`Pending` (`PEN`)** thuộc yêu cầu đang ở trạng thái **`Pending` (`PED`)**. | UC-APR-02, UC-APR-03 | Code | [ApproveRequest.cs#L78-L94](../../src/ApprovalWorkflow/Feature/Approval/ApproveRequest/ApproveRequest.cs#L78-L94), [RejectRequest.cs#L79-L95](../../src/ApprovalWorkflow/Feature/Approval/RejectRequest/RejectRequest.cs#L79-L95) |
| BR-APR-12 | Khi **Phê duyệt**: bước hiện tại chuyển sang **`Approved` (`APR`)**, ghi `ActedAt` và `Comment` (nếu có). Nếu **tất cả** các bước của yêu cầu đều đã `APR`, yêu cầu tự động chuyển sang **`Approved` (`APR`)** và ghi `CompletedAt`. Nếu còn bước sau, yêu cầu giữ nguyên `PED` và bước kế tiếp sẽ xuất hiện ở hộp thư của người duyệt tiếp theo. | UC-APR-02 | Code | [ApproveRequest.cs#L122-L138](../../src/ApprovalWorkflow/Feature/Approval/ApproveRequest/ApproveRequest.cs#L122-L138) |
| BR-APR-13 | Khi **Từ chối**: bước hiện tại chuyển sang **`Rejected` (`REJ`)**, ghi `ActedAt` và `Comment`; đồng thời **yêu cầu lập tức chuyển sang `Rejected` (`RJE`)** và ghi `CompletedAt` (dừng quy trình). | UC-APR-03 | Code | [RejectRequest.cs#L123-L129](../../src/ApprovalWorkflow/Feature/Approval/RejectRequest/RejectRequest.cs#L123-L129) |

---

## 4. Quy tắc dữ liệu

| ID | Quy tắc | Độ chắc chắn | Dẫn chứng |
|---|---|---|---|
| BR-APR-20 | **Ghi chú khi phê duyệt (`comment`)**: tùy chọn (`string? = null`), không giới hạn độ dài (`text`). | Code | [ApproveRequest.cs#L21-L23](../../src/ApprovalWorkflow/Feature/Approval/ApproveRequest/ApproveRequest.cs#L21-L23), [RequestApprovalConfig.cs](../../src/ApprovalWorkflow/Infrastructure/Persistence/Configuration/RequestApprovalConfig.cs) |
| BR-APR-21 | **Lý do khi từ chối (`comment`)**: bắt buộc (`string` non-nullable), không giới hạn độ dài (`text`). | Bắt buộc: Suy luận · Độ dài: Code (DB) | [RejectRequest.cs#L21-L24](../../src/ApprovalWorkflow/Feature/Approval/RejectRequest/RejectRequest.cs#L21-L24), [RequestApprovalConfig.cs](../../src/ApprovalWorkflow/Infrastructure/Persistence/Configuration/RequestApprovalConfig.cs) |
| BR-APR-22 | Hộp thư phê duyệt gộp các bước cần duyệt trên **tất cả workspace** mà người dùng đang Active, không có thứ tự sắp xếp cố định và không phân trang. | Code | [ApprovalInboxGet.cs#L54-L97](../../src/ApprovalWorkflow/Feature/Approval/GetApprovalInbox/ApprovalInboxGet.cs#L54-L97) |

---

## 5. Backend Observations

> [!IMPORTANT]
> Đây là các hành vi backend **đáng ngờ, thiếu, hoặc chưa rõ ý đồ**. Chúng **không** phải business rule.

| ID | Mức | Quan sát | Ảnh hưởng tới Frontend | Câu hỏi cho owner |
|---|---|---|---|---|
| OBS-APR-01 | 🔴 Cao | **Phản hồi OpenAPI bị lệch wrapper ở 2 endpoint:** `ApproveRequest` khai báo `[ProducesResponseType<ApproveRequestResult>]` và `RejectRequest` khai báo `[ProducesResponseType<RejectRequestResult>]`, nhưng thực tế controller trả `ApiResponse<T>`. Ngoài ra `Approve` và `Reject` **lệch quy ước route**: Approve truyền `reqApprId` qua URL (`POST /{reqApprId}/approve`), còn Reject truyền `requestApprovalId` qua body (`POST /reject`). | Orval sẽ sinh sai kiểu dữ liệu trả về (thiếu `{ data, message }`). | Sửa `[ProducesResponseType<ApiResponse<...>>]`? Có thống nhất route cho `reject` không? |
| OBS-APR-02 | 🔴 Cao | **Thiếu mã lỗi ổn định & trùng HTTP 404:** Cả `ApproverNotFoundException` (bước không tồn tại) và `InvalidApproverException` (không phải người được gán duyệt bước này) đều trả **HTTP `404` · `"Approver not found"`**. Lỗi `InvalidApproverException` về ngữ nghĩa là lỗi phân quyền (`403`), nhưng lại trả `404`. | Không phân biệt được bước không tồn tại với việc người dùng không có quyền duyệt bước đó. | Đổi `InvalidApproverException` sang `403` + thêm `errorCode`? |
| OBS-APR-03 | 🟠 TB | Khi từ chối (`Reject`), các bước sau đang là `PEN` **không được cập nhật sang `SKP`** (tương tự `OBS-REQ-06` khi hủy). Trong màn chi tiết yêu cầu (`UC-REQ-05`), yêu cầu trạng thái `RJE` nhưng các bước sau vẫn hiện `PEN`. | Timeline phê duyệt hiển thị mâu thuẫn trên UI. | Có chuyển các bước `PEN` còn lại sang `SKP` khi Reject không? |
| OBS-APR-04 | 🟠 TB | `ApprovalInboxGet` chỉ trả `requestBy` (`Guid`) và `workspaceId` (`Guid`), không có `requesterDisplayName` hay `workspaceName`. | Trong hộp thư phê duyệt, `Member` không biết ai là người gửi yêu cầu (chỉ có UUID). | Bổ sung `requesterDisplayName` / `workspaceName` vào inbox? |
| OBS-APR-05 | 🟡 Thấp | Trong `ApproveRequest.cs`, `HandleAsync([FromRoute] Guid reqApprId, [FromBody] ApproveRequestSubCommand body)` nhận body không nullable: nếu client gửi POST không có body (hoặc `Content-Type` thiếu) mà không gửi `{}` hoặc `{ comment: null }` có thể bị `415`/`400`. | Frontend phải luôn gửi `{ comment: null }` hoặc `{}` khi bấm Duyệt không kèm ghi chú. | — |
| OBS-APR-06 | ℹ️ Thông tin | Integration tests (`ApprovalInboxGetTest`, `ApproveRequestTest`, `RejectRequestTest`) chỉ có **1 happy path** mỗi endpoint. | Các luồng lỗi thứ tự bước, sai người duyệt, từ chối thiếu comment chưa có test kiểm chứng. | — |

---

## 6. Bảng tra cứu lỗi backend (module Approval)

| Exception | HTTP | `detail` | Phát sinh tại |
|---|---|---|---|
| `ApproverNotFoundException` | 404 | `Approver not found` | Duyệt, Từ chối (không tìm thấy `RequestApproval`) |
| `InvalidApproverException` | 404 | `Approver not found` | Duyệt, Từ chối (không phải người được gán) |
| `InvalidReqApprovalStatusException` | 400 | `Approval Status is invalid` | Duyệt, Từ chối (bước không ở trạng thái `PEN`) |
| `InvalidRequestStatusException` | 422 | `Request status invalid` | Duyệt, Từ chối (yêu cầu không ở trạng thái `PED`) |
| `InvalidStepOrderException` | 409 | `Step's Order invalid` | Duyệt, Từ chối (còn bước trước chưa duyệt) |
| `UserNotInWorkspaceException` | 400 | `User not belong in the Workspace` | Duyệt, Từ chối (mất tư cách Active) |
| Lỗi validate model (framework) | 400 | ValidationProblemDetails (`errors` theo trường) | Từ chối thiếu `comment`, Duyệt thiếu body (Suy luận) |
| Bất kỳ lỗi không xác định | 500 | `Unknown System Error` | Mọi endpoint |
| Thiếu / hết hạn cookie `access_token` | 401 | (middleware JWT) | Mọi endpoint |

Dẫn chứng: [GlobalExceptionHandling.cs](../../src/ApprovalWorkflow/Infrastructure/ErrorHandling/GlobalExceptionHandling.cs)
