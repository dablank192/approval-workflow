# UC-APR-03 — Từ chối bước yêu cầu

> [!WARNING]
> **DRAFT — reverse-engineered from backend.** Chưa được human owner duyệt. Cột "Thông báo cho người dùng" để **TBD** — owner điền.

| Thuộc tính | Giá trị |
|---|---|
| ID | UC-APR-03 |
| Tên | Từ chối bước yêu cầu |
| Actor chính | Người phê duyệt được gán ở bước hiện hành |
| Mục tiêu | Từ chối bước phê duyệt đang đến lượt kèm lý do, làm yêu cầu chuyển sang Rejected |
| Endpoint | `POST /api/v1/approval/reject` → `200 OK` |
| Business rules | BR-APR-01, BR-APR-03, BR-APR-04, BR-APR-10, BR-APR-11, BR-APR-13, BR-APR-21 — xem [BR-APR](../business-rules/BR-APR-approval.md) |
| Dẫn chứng | [RejectRequest.cs](../../src/ApprovalWorkflow/Feature/Approval/RejectRequest/RejectRequest.cs) |

## Tiền điều kiện

1. Người dùng đã đăng nhập và là thành viên Active của workspace chứa yêu cầu.
2. Bước phê duyệt đang ở trạng thái `PEN`, được gán cho người dùng hiện tại, thuộc yêu cầu đang `PED`, và là bước `PEN` có thứ tự nhỏ nhất còn lại.

## Trigger

Người phê duyệt chọn "Từ chối" tại hộp thư ([UC-APR-01](UC-APR-01-xem-hop-thu-phe-duyet.md)) hoặc màn hình chi tiết yêu cầu ([UC-REQ-05](UC-REQ-05-xem-chi-tiet-yeu-cau.md)).

## Luồng chính

1. Người phê duyệt nhập **Lý do từ chối (`comment`)** (bắt buộc — BR-APR-21).
2. Người phê duyệt xác nhận "Từ chối".
3. Hệ thống kiểm tra bước phê duyệt tồn tại cùng yêu cầu cha.
4. Hệ thống kiểm tra người thao tác đúng là người được gán (`ApproverUserId`) (BR-APR-03).
5. Hệ thống kiểm tra bước đang `PEN` và yêu cầu đang `PED` (BR-APR-11).
6. Hệ thống kiểm tra không còn bước nào trước đó đang `PEN` (BR-APR-10).
7. Hệ thống kiểm tra người phê duyệt vẫn là thành viên Active của workspace (BR-APR-04).
8. Hệ thống chuyển bước sang **`REJ`**, ghi `ActedAt` và `Comment`.
9. Hệ thống lập tức chuyển yêu cầu cha sang **`RJE`** và ghi `CompletedAt` (BR-APR-13).
10. Hệ thống trả về `requestId`, `requestApprovalId`, `message`.

## Hậu điều kiện (thành công)

- Yêu cầu kết thúc với trạng thái `RJE`.
- Bước vừa từ chối và các bước sau (nếu có) không còn xuất hiện trong hộp thư của bất kỳ ai.
- Lưu ý: các bước sau vẫn giữ trạng thái `PEN` trong dữ liệu (xem OBS-APR-03).

## Luồng thay thế

*Không phát hiện luồng thay thế trong backend.*

## Luồng ngoại lệ

| ID | Điều kiện | Tại bước | Backend (HTTP · `detail`) | Thông báo cho người dùng |
|---|---|---|---|---|
| E1 | Không tìm thấy bước phê duyệt | 3 | 404 · `Approver not found` | TBD |
| E2 | Người dùng không phải người được gán cho bước này | 4 | 404 · `Approver not found` (trùng E1 — xem OBS-APR-02) | TBD |
| E3 | Bước không ở trạng thái `PEN` | 5 | 400 · `Approval Status is invalid` | TBD |
| E4 | Yêu cầu không ở trạng thái `PED` | 5 | 422 · `Request status invalid` | TBD |
| E5 | Chưa đến lượt (còn bước trước đang `PEN`) | 6 | 409 · `Step's Order invalid` | TBD |
| E6 | Người dùng không còn là thành viên Active của workspace | 7 | 400 · `User not belong in the Workspace` | TBD |
| E7 | Thiếu `comment` (hoặc `requestApprovalId`) | 2 | 400 · ValidationProblemDetails *(Suy luận)* | TBD |
| E8 | Chưa đăng nhập / phiên hết hạn | — | 401 | TBD |

## Dữ liệu

**Đầu vào:** body `{ requestApprovalId: Guid, comment: string }`.

**Đầu ra thực tế:** `{ data: { requestId, requestApprovalId, message: "Step reject successfully" }, message: "success" }` *(OpenAPI khai báo thiếu wrapper `ApiResponse` — OBS-APR-01)*.

## Vấn đề mở

- **OBS-APR-01** (🔴) — OpenAPI schema thiếu wrapper `ApiResponse`; `requestApprovalId` đặt trong body khác với route của `UC-APR-02`.
- **OBS-APR-02** (🔴) — E1 và E2 trùng HTTP 404 + `detail`.
- **OBS-APR-03** — các bước sau vẫn giữ `PEN` thay vì `SKP`.
