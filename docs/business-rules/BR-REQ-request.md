# BR-REQ — Business Rules: Quản lý Yêu cầu (Request)

> [!WARNING]
> **Trạng thái: DRAFT — reverse-engineered from backend.**
> Tài liệu này được trích xuất từ mã nguồn backend (cập nhật theo `main` commit `b1c99ab`, branch `docs/ba-reverse-engineering`), **chưa phải** nguồn sự thật nghiệp vụ.
> Human owner phải duyệt / sửa từng rule. Mọi rule bị owner bác bỏ sẽ trở thành **Alignment Issue** với backend.
> Các hành vi đáng ngờ của backend **không** được ghi thành rule — xem mục [Backend Observations](#6-backend-observations).

| Thuộc tính | Giá trị |
|---|---|
| Module | Request (`src/ApprovalWorkflow/Feature/Request`) |
| Use case liên quan | [UC-REQ-01](../use-cases/UC-REQ-01-tao-yeu-cau.md), [UC-REQ-02](../use-cases/UC-REQ-02-gui-duyet-yeu-cau.md), [UC-REQ-03](../use-cases/UC-REQ-03-huy-yeu-cau.md), [UC-REQ-04](../use-cases/UC-REQ-04-xem-danh-sach-yeu-cau-cua-toi.md), [UC-REQ-05](../use-cases/UC-REQ-05-xem-chi-tiet-yeu-cau.md) |
| Độ tin cậy dẫn chứng | Code handler (cao) · Integration test chỉ cover happy path (xem OBS-REQ-15) |

**Quy ước cột "Độ chắc chắn":**
- **Code** — đọc trực tiếp từ handler/entity.
- **Suy luận** — suy ra từ framework hoặc từ việc *không* có code; cần xác minh runtime ở Phase 3.

---

## 1. Thuật ngữ

| Thuật ngữ | Định nghĩa |
|---|---|
| Yêu cầu (Request) | Đề nghị do một thành viên tạo trong một workspace, đi qua một workflow phê duyệt. |
| Người tạo (Requester) | Người dùng đã tạo yêu cầu (`Requests.CreatedBy`). |
| Bước phê duyệt (Approval step) | Bản ghi `RequestApproval` sinh ra khi gửi duyệt, là bản sao (snapshot) của một `WorkFlowSteps`. |
| Người phê duyệt (Approver) | Người dùng được gán cho một bước phê duyệt (`RequestApproval.ApproverUserId`). |
| Thành viên Active | Bản ghi `WorkSpaceMember` có `Status = Active` cho cặp (workspace, user). |

---

## 2. Trạng thái

### 2.1 Trạng thái Yêu cầu (`RequestStatus`)

API trả về **mã viết tắt**, không phải tên đầy đủ. Frontend cần bảng ánh xạ này.

| Mã API | Tên | Ý nghĩa | Trạng thái kết thúc? |
|---|---|---|---|
| `DA` | Draft | Mới tạo, chưa gửi duyệt | Không |
| `PED` | Pending | Đã gửi, đang chờ phê duyệt | Không |
| `APR` | Approved | Đã được duyệt (do module Approval đặt) | Có (Suy luận) |
| `RJE` | Rejected | Đã bị từ chối (do module Approval đặt) | Có (Suy luận) |
| `CCD` | Cancelled | Đã bị người tạo hủy | Có (Suy luận) |

Dẫn chứng: [Requests.cs](../../src/ApprovalWorkflow/Infrastructure/Persistence/Entities/Requests.cs)

### 2.2 Trạng thái Bước phê duyệt (`ApprovalStatus`)

| Mã API | Tên | Ghi chú |
|---|---|---|
| `PEN` | Pending | Gán khi gửi duyệt |
| `APR` | Approved | Do module Approval đặt |
| `REJ` | Rejected | Do module Approval đặt |
| `SKP` | Skipped | **Được khai báo nhưng không có code nào sử dụng** |

> [!NOTE]
> Mã trạng thái Yêu cầu và Bước phê duyệt **khác nhau** cho cùng khái niệm "Rejected" (`RJE` và `REJ`) và "Pending" (`PED` và `PEN`).

Dẫn chứng: [RequestApproval.cs](../../src/ApprovalWorkflow/Infrastructure/Persistence/Entities/RequestApproval.cs)

### 2.3 Sơ đồ chuyển trạng thái Yêu cầu

```mermaid
stateDiagram-v2
    [*] --> Draft: UC-REQ-01 Tạo yêu cầu
    Draft --> Pending: UC-REQ-02 Gửi duyệt
    Draft --> Cancelled: UC-REQ-03 Hủy
    Pending --> Cancelled: UC-REQ-03 Hủy
    Pending --> Approved: UC-APR-02 Duyệt bước cuối
    Pending --> Rejected: UC-APR-03 Từ chối bước
    Approved --> [*]
    Rejected --> [*]
    Cancelled --> [*]
```

---

## 3. Quy tắc quyền truy cập

| ID | Quy tắc | Áp dụng cho | Độ chắc chắn | Dẫn chứng |
|---|---|---|---|---|
| BR-REQ-01 | Chỉ **thành viên Active** của một workspace mới được tạo yêu cầu trong workspace đó. Mọi vai trò (Owner / Admin / Member) đều được tạo. | UC-REQ-01 | Code | [RequestCreate.cs#L77-L88](../../src/ApprovalWorkflow/Feature/Request/CreateRequest/RequestCreate.cs#L77-L88) |
| BR-REQ-02 | Người tạo yêu cầu **luôn là người dùng đang đăng nhập**; client không thể chỉ định người tạo. | UC-REQ-01 | Code | [RequestCreate.cs#L42-L49](../../src/ApprovalWorkflow/Feature/Request/CreateRequest/RequestCreate.cs#L42-L49) |
| BR-REQ-04 | Chỉ **người tạo** mới được gửi duyệt và hủy yêu cầu của mình. | UC-REQ-02, UC-REQ-03 | Code | [RequestSubmit.cs#L60-L68](../../src/ApprovalWorkflow/Feature/Request/SubmitRequest/RequestSubmit.cs#L60-L68), [RequestCancel.cs#L52-L67](../../src/ApprovalWorkflow/Feature/Request/CancelRequest/RequestCancel.cs#L52-L67) |
| BR-REQ-05 | Người thao tác phải **đang là thành viên Active** của workspace chứa yêu cầu **tại thời điểm thao tác** (gửi duyệt, hủy, xem danh sách, xem chi tiết). Mất tư cách Active thì mất quyền thao tác với các yêu cầu cũ. | UC-REQ-02..05 | Code | Các handler tương ứng |
| BR-REQ-06 | Danh sách "Yêu cầu của tôi" chỉ gồm các yêu cầu **do chính người dùng tạo**, thuộc **các workspace mà người dùng còn Active**, gộp tất cả workspace. | UC-REQ-04 | Code | [RequestGet.cs#L66-L78](../../src/ApprovalWorkflow/Feature/Request/GetRequest/RequestGet.cs#L66-L78) |
| BR-REQ-07 | Chỉ **người tạo** hoặc **người phê duyệt được gán vào bất kỳ bước nào** của yêu cầu mới được xem chi tiết. Người phê duyệt ở bước sau vẫn xem được trước khi đến lượt mình. | UC-REQ-05 | Code | [RequestDetailGet.cs#L95-L106](../../src/ApprovalWorkflow/Feature/Request/GetRequestDetail/RequestDetailGet.cs#L95-L106) |

## 4. Quy tắc trạng thái & quy trình

| ID | Quy tắc | Áp dụng cho | Độ chắc chắn | Dẫn chứng |
|---|---|---|---|---|
| BR-REQ-03 | Workflow được chọn phải **tồn tại** và **thuộc cùng workspace** với yêu cầu. | UC-REQ-01, UC-REQ-02 | Code | [RequestCreate.cs#L90-L100](../../src/ApprovalWorkflow/Feature/Request/CreateRequest/RequestCreate.cs#L90-L100), [RequestSubmit.cs#L94-L104](../../src/ApprovalWorkflow/Feature/Request/SubmitRequest/RequestSubmit.cs#L94-L104) |
| BR-REQ-10 | Yêu cầu mới tạo luôn ở trạng thái **Draft**. Chưa có bước phê duyệt nào. | UC-REQ-01 | Code | [RequestCreate.cs#L110](../../src/ApprovalWorkflow/Feature/Request/CreateRequest/RequestCreate.cs#L110) |
| BR-REQ-11 | Chỉ gửi duyệt được khi yêu cầu đang **Draft**. | UC-REQ-02 | Code | [RequestSubmit.cs#L70](../../src/ApprovalWorkflow/Feature/Request/SubmitRequest/RequestSubmit.cs#L70) |
| BR-REQ-12 | Workflow phải ở trạng thái **Active** tại thời điểm gửi duyệt (không kiểm tra lúc tạo — xem OBS-REQ-05). | UC-REQ-02 | Code | [RequestSubmit.cs#L106](../../src/ApprovalWorkflow/Feature/Request/SubmitRequest/RequestSubmit.cs#L106) |
| BR-REQ-13 | Workflow phải có **ít nhất 1 bước** tại thời điểm gửi duyệt. | UC-REQ-02 | Code | [RequestSubmit.cs#L110-L114](../../src/ApprovalWorkflow/Feature/Request/SubmitRequest/RequestSubmit.cs#L110-L114) |
| BR-REQ-14 | Khi gửi duyệt, hệ thống **chụp lại (snapshot)** mọi bước của workflow theo thứ tự — tên bước, thứ tự, người phê duyệt — thành các bước phê duyệt trạng thái **Pending**; yêu cầu chuyển sang **Pending** và ghi thời điểm gửi. | UC-REQ-02 | Code | [RequestSubmit.cs#L116-L133](../../src/ApprovalWorkflow/Feature/Request/SubmitRequest/RequestSubmit.cs#L116-L133) |
| BR-REQ-15 | Chỉ hủy được khi yêu cầu đang **Draft** hoặc **Pending**. Khi hủy: trạng thái → **Cancelled**, ghi thời điểm hoàn tất (`CompletedAt`). | UC-REQ-03 | Code | [RequestCancel.cs#L69-L78](../../src/ApprovalWorkflow/Feature/Request/CancelRequest/RequestCancel.cs#L69-L78) |
| BR-REQ-16 | **Approved, Rejected, Cancelled** là trạng thái kết thúc — không có thao tác nào chuyển ra khỏi các trạng thái này. | Toàn module | Suy luận (không có endpoint nào làm việc này) | — |
| BR-REQ-17 | Yêu cầu không còn Pending (ví dụ đã hủy) **không còn xuất hiện** trong hộp duyệt của người phê duyệt. | UC-REQ-03 | Code | [ApprovalInboxGet.cs](../../src/ApprovalWorkflow/Feature/Approval/GetApprovalInbox/ApprovalInboxGet.cs) — điều kiện `Requests.Status == Pending` |

## 5. Quy tắc dữ liệu

| ID | Quy tắc | Độ chắc chắn | Dẫn chứng |
|---|---|---|---|
| BR-REQ-20 | **Tiêu đề** bắt buộc, tối đa **250 ký tự**. | Bắt buộc: Suy luận (implicit `[Required]` cho `string` non-nullable) · 250: Code (giới hạn DB) | [RequestsConfig.cs](../../src/ApprovalWorkflow/Infrastructure/Persistence/Configuration/RequestsConfig.cs) |
| BR-REQ-21 | **Mô tả** bắt buộc ở tầng API, không giới hạn độ dài. (DB cho phép null — xem OBS-REQ-14.) | Suy luận | [RequestCreate.cs](../../src/ApprovalWorkflow/Feature/Request/CreateRequest/RequestCreate.cs), [RequestsConfig.cs](../../src/ApprovalWorkflow/Infrastructure/Persistence/Configuration/RequestsConfig.cs) |
| BR-REQ-22 | Danh sách "Yêu cầu của tôi" sắp xếp theo **thời điểm tạo, mới nhất trước**. Không phân trang, không lọc. | Code | [RequestGet.cs#L82](../../src/ApprovalWorkflow/Feature/Request/GetRequest/RequestGet.cs#L82) |
| BR-REQ-23 | Lịch sử phê duyệt trong chi tiết sắp xếp theo **thứ tự bước tăng dần**. | Code | [RequestDetailGet.cs#L123](../../src/ApprovalWorkflow/Feature/Request/GetRequestDetail/RequestDetailGet.cs#L123) |

---

## 6. Backend Observations

> [!IMPORTANT]
> Đây là các hành vi backend **đáng ngờ, thiếu, hoặc chưa rõ ý đồ**. Chúng **không** phải business rule.
> Owner cần trả lời từng mục: *đúng ý đồ* → nâng thành BR; *sai* → backend owner sửa; *chưa quyết* → flow liên quan bị **BLOCKED** ở Phase 5.

| ID | Mức | Quan sát | Ảnh hưởng tới Frontend | Câu hỏi cho owner |
|---|---|---|---|---|
| OBS-REQ-01 | 🔴 Cao | **Không có mã lỗi ổn định.** Lỗi trả về dạng ProblemDetails chỉ gồm HTTP status + `detail` chung theo loại exception. `Reason` chi tiết không bao giờ được trả về. Gửi duyệt có 3 lỗi khác nhau cùng HTTP 400 (không phải thành viên / workflow không hợp lệ / workflow không Active), trong đó 2 lỗi trùng cả `detail` "Invalid Workflow". | Frontend không phân biệt được lỗi để hiển thị thông báo đúng (AGENTS.md §11). Rẽ nhánh theo text `detail` là không được phép. | Backend có bổ sung mã lỗi máy đọc được (ví dụ `Request.WorkflowInactive`) không? |
| OBS-REQ-02 | ✅ Đã xử lý | **Đã bổ sung endpoint liệt kê workflow theo workspace:** `GET /api/v1/workflow/{workspaceId}` ([WorkflowGet.cs](../../src/ApprovalWorkflow/Feature/Workflow/GetWorkflow/WorkflowGet.cs)). Trả về mọi trạng thái (`Draft`, `Active`, `Inactive`) kèm `stepCount`. | UC-REQ-01 có thể lấy danh sách workflow để chọn (cần chú ý lọc/cảnh báo nếu workflow không `Active`). | Đóng OBS hoặc bổ sung filter `status=Active`? |
| OBS-REQ-03 | 🟠 TB (Một phần) | **Vẫn thiếu tên hiển thị cho `Member` thường.** Backend đã thêm `GET /api/v1/user/me` và `GET /api/v1/user/lookup` ([UserGet.cs](../../src/ApprovalWorkflow/Feature/User/GetUser/UserGet.cs)), nhưng `/user/lookup` chỉ cho **`Owner` hoặc `Admin`** gọi. `RequestDetailGet` và `GET /workspace/members` vẫn chỉ trả `Guid` (`createdBy`, `approverUserId`, `userId`). | User role `Member` xem chi tiết Request vẫn chỉ thấy `Guid` của người tạo / người phê duyệt khác; `Owner`/`Admin` phải gọi N+1 request sang `/user/lookup`. | Bổ sung `displayName` vào `RequestDetailGet` & `GetAllMember`, hoặc mở quyền `/user/lookup` cho thành viên Active? |
| OBS-REQ-04 | 🟠 TB | `GET /request/me` trả **403** khi người dùng chưa là thành viên Active của workspace nào, thay vì danh sách rỗng. | Người dùng mới sẽ thấy lỗi quyền truy cập thay vì empty state. | Đúng ý đồ hay nên trả `[]`? |
| OBS-REQ-05 | 🟠 TB | Tạo yêu cầu **không kiểm tra trạng thái workflow** → có thể tạo Draft trên workflow Draft/Inactive; chỉ bị chặn khi gửi duyệt. | Người dùng tạo được yêu cầu mà không bao giờ gửi đi được. | Có nên chặn ngay lúc tạo? |
| OBS-REQ-06 | 🟠 TB | Hủy yêu cầu Pending **không cập nhật các bước phê duyệt** → chi tiết yêu cầu Cancelled vẫn hiện các bước `PEN`. `SKP` tồn tại nhưng không dùng. | Timeline phê duyệt hiển thị mâu thuẫn ("Đã hủy" nhưng các bước "Đang chờ"). | Khi hủy, các bước Pending có nên chuyển sang `SKP`? |
| OBS-REQ-07 | 🟡 Thấp | Tiêu đề > 250 ký tự không được validate → lỗi DB → **HTTP 500** "Unknown System Error". | Frontend chỉ có thể báo lỗi hệ thống chung. | Backend validate độ dài và trả 400? |
| OBS-REQ-08 | 🟡 Thấp | Phản hồi không nhất quán khi không phải người tạo: gửi duyệt → **404** "Request Not Found"; hủy → **403**. Hủy yêu cầu không tồn tại cũng → **403** (không phải 404). | Cùng một tình huống nghiệp vụ, hai màn hình phải xử lý khác nhau. | Thống nhất? |
| OBS-REQ-09 | 🟡 Thấp | Body tạo yêu cầu dùng `RequestCreateCommand` có trường `createdBy` (bị server bỏ qua). `RequestCreateSubCommand` được khai báo nhưng không dùng. | OpenAPI sẽ lộ trường `createdBy` thừa trong request schema. | Dùng `RequestCreateSubCommand` làm body? |
| OBS-REQ-10 | 🟡 Thấp | Gửi duyệt trả **201 Created** (thao tác chuyển trạng thái). Route `{requestId}` thiếu ràng buộc `:guid` (khác các endpoint còn lại). | Không chặn được frontend; chỉ ghi nhận. | — |
| OBS-REQ-11 | ❓ Nghiệp vụ | Gửi duyệt **không kiểm tra** người phê duyệt của từng bước **còn là thành viên Active**, và **không chặn** trường hợp người tạo cũng là người phê duyệt một bước (tự duyệt). | Không thể suy ra rule. | Có rule "không tự duyệt" / "người duyệt phải Active lúc gửi" không? |
| OBS-REQ-12 | ❓ Nghiệp vụ | Hủy yêu cầu Pending được phép **kể cả khi đã có bước được duyệt**. | — | Đúng ý đồ? |
| OBS-REQ-13 | 🟡 Thấp | Chi tiết yêu cầu không trả `createdAt` (danh sách có trả). | Màn chi tiết không hiển thị được ngày tạo. | Bổ sung? |
| OBS-REQ-14 | ❓ Nghiệp vụ | Mô tả: bắt buộc ở API (`string` non-nullable) nhưng DB cho phép null. | Không rõ trường Mô tả là bắt buộc hay tùy chọn trên form. | Mô tả bắt buộc hay không? |
| OBS-REQ-15 | ℹ️ Thông tin | Integration tests của module chỉ có **1 kịch bản happy path** cho mỗi endpoint. Mọi luồng ngoại lệ chỉ được suy ra từ code, chưa được test kiểm chứng. | Cần xác minh runtime ở Phase 3–4. | — |

---

## 7. Bảng tra cứu lỗi backend (module Request)

Định dạng lỗi: `ProblemDetails { status, detail, instance }`. Ở môi trường Development có thêm `SystemDetail` (= message chung của exception) và `Traceback`.

| Exception | HTTP | `detail` | Phát sinh tại |
|---|---|---|---|
| `UserNotInWorkspaceException` | 400 | `User not belong in the Workspace` | Tạo, Gửi duyệt |
| `WorkflowNotFoundException` | 404 | `Workflow not found` | Tạo |
| `RequestNotFoundException` | 404 | `Request Not Found` | Gửi duyệt, Chi tiết |
| `InvalidRequestStatusException` | 422 | `Request status invalid` | Gửi duyệt, Hủy |
| `WorkspaceNotFoundException` | 404 | `Workspace not found` | Gửi duyệt (thực tế khó xảy ra do ràng buộc FK) |
| `InvalidWorkflowException` | 400 | `Invalid Workflow` | Gửi duyệt (2 nguyên nhân) |
| `InvalidWorkflowStatusException` | 400 | `Invalid Workflow status` | Gửi duyệt |
| `InvalidOwnerOrApproverException` | 403 | `Request's Owner Invalid` | Hủy, Danh sách, Chi tiết |
| `InvalidRequestAccessException` | 403 | `Invalid Request access` | Chi tiết |
| Lỗi validate model (framework) | 400 | ValidationProblemDetails (`errors` theo trường) | Tạo (Suy luận) |
| Bất kỳ lỗi không xác định | 500 | `Unknown System Error` | Mọi endpoint |
| Thiếu / hết hạn cookie `access_token` | 401 | (do middleware JWT) | Mọi endpoint |

Dẫn chứng: [GlobalExceptionHandling.cs](../../src/ApprovalWorkflow/Infrastructure/ErrorHandling/GlobalExceptionHandling.cs)
