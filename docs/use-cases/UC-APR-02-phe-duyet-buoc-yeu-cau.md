# UC-APR-02 — Phê duyệt bước yêu cầu

> [!WARNING]
> **DRAFT — reverse-engineered from backend.** Chưa được human owner duyệt. Cột "Thông báo cho người dùng" để **TBD** — owner điền.

| Thuộc tính | Giá trị |
|---|---|
| ID | UC-APR-02 |
| Tên | Phê duyệt bước yêu cầu |
| Actor chính | Người phê duyệt được gán ở bước hiện hành |
| Mục tiêu | Xác nhận đồng ý bước phê duyệt đang đến lượt, kèm ghi chú tùy chọn |
| Endpoint | `POST /api/v1/approval/{reqApprId:guid}/approve` → `200 OK` |
| Business rules | BR-APR-01, BR-APR-03, BR-APR-04, BR-APR-10, BR-APR-11, BR-APR-12, BR-APR-20 — xem [BR-APR](../business-rules/BR-APR-approval.md) |
| Dẫn chứng | [ApproveRequest.cs](../../src/ApprovalWorkflow/Feature/Approval/ApproveRequest/ApproveRequest.cs) |

## Tiền điều kiện

1. Người dùng đã đăng nhập và là thành viên Active của workspace chứa yêu cầu.
2. Bước phê duyệt đang ở trạng thái `PEN`, được gán cho người dùng hiện tại, thuộc yêu cầu đang `PED`, và là bước `PEN` có thứ tự nhỏ nhất còn lại.

## Trigger

Người phê duyệt chọn "Phê duyệt" tại hộp thư ([UC-APR-01](UC-APR-01-xem-hop-thu-phe-duyet.md)) hoặc màn hình chi tiết yêu cầu ([UC-REQ-05](UC-REQ-05-xem-chi-tiet-yeu-cau.md)).

## Luồng chính

1. Người phê duyệt có thể nhập **Ghi chú (`comment`)** (không bắt buộc — BR-APR-20).
2. Người phê duyệt xác nhận "Phê duyệt".
3. Hệ thống kiểm tra bước phê duyệt tồn tại cùng yêu cầu cha.
4. Hệ thống kiểm tra người thao tác đúng là người được gán (`ApproverUserId`) (BR-APR-03).
5. Hệ thống kiểm tra bước đang `PEN` và yêu cầu đang `PED` (BR-APR-11).
6. Hệ thống kiểm tra không còn bước nào trước đó đang `PEN` (BR-APR-10).
7. Hệ thống kiểm tra người phê duyệt vẫn là thành viên Active của workspace (BR-APR-04).
8. Hệ thống chuyển bước sang **`APR`**, ghi `ActedAt` và `Comment`.
9. Nếu tất cả các bước của yêu cầu đều đã `APR`, hệ thống chuyển yêu cầu sang **`APR`** và ghi `CompletedAt` (BR-APR-12).
10. Hệ thống trả về `requestId`, `requestApprovalId`, `message`.

## Hậu điều kiện (thành công)

- Bước vừa duyệt biến mất khỏi hộp thư của người dùng hiện tại.
- Nếu còn bước sau, yêu cầu xuất hiện trong hộp thư của người duyệt bước kế tiếp.
- Nếu là bước cuối, yêu cầu chuyển trạng thái hoàn tất `APR`.

## Luồng thay thế

| ID | Điều kiện | Khác biệt |
|---|---|---|
| A1 | Còn bước phê duyệt tiếp theo | Yêu cầu giữ trạng thái `PED`, chưa ghi `CompletedAt` |
| A2 | Không nhập ghi chú (`comment = null`) | Vẫn phê duyệt thành công |

## Luồng ngoại lệ

| ID | Điều kiện | Tại bước | Backend (HTTP · `detail`) | Thông báo cho người dùng |
|---|---|---|---|---|
| E1 | Không tìm thấy bước phê duyệt | 3 | 404 · `Approver not found` | TBD |
| E2 | Người dùng không phải người được gán cho bước này | 4 | 404 · `Approver not found` (trùng E1 — xem OBS-APR-02) | TBD |
| E3 | Bước không ở trạng thái `PEN` (đã duyệt / từ chối trước đó) | 5 | 400 · `Approval Status is invalid` | TBD |
| E4 | Yêu cầu không ở trạng thái `PED` (đã hủy / đã kết thúc) | 5 | 422 · `Request status invalid` | TBD |
| E5 | Chưa đến lượt (còn bước trước đang `PEN`) | 6 | 409 · `Step's Order invalid` | TBD |
| E6 | Người dùng không còn là thành viên Active của workspace | 7 | 400 · `User not belong in the Workspace` | TBD |
| E7 | Thiếu request body JSON (chưa gửi `{}`) | 2 | 400 / 415 *(Suy luận — xem OBS-APR-05)* | TBD |
| E8 | Chưa đăng nhập / phiên hết hạn | — | 401 | TBD |

## Dữ liệu

**Đầu vào:** `reqApprId` (route), body `{ comment?: string | null }`.

**Đầu ra thực tế:** `{ data: { requestId, requestApprovalId, message: "Step Approved successfully!" }, message: "Success" }` *(OpenAPI khai báo thiếu wrapper `ApiResponse` — OBS-APR-01)*.

## Vấn đề mở

- **OBS-APR-01** (🔴) — OpenAPI schema thiếu wrapper `ApiResponse`.
- **OBS-APR-02** (🔴) — E1 và E2 trùng HTTP 404 + `detail`.
- **OBS-APR-05** — cần luôn gửi JSON body (ít nhất `{}`).
