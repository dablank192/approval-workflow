# UC-REQ-02 — Gửi duyệt yêu cầu

> [!WARNING]
> **DRAFT — reverse-engineered from backend.** Chưa được human owner duyệt. Cột "Thông báo cho người dùng" để **TBD** — owner điền.

| Thuộc tính | Giá trị |
|---|---|
| ID | UC-REQ-02 |
| Tên | Gửi duyệt yêu cầu |
| Actor chính | Người tạo yêu cầu |
| Mục tiêu | Đưa yêu cầu Draft vào quy trình phê duyệt |
| Endpoint | `POST /api/v1/request/{requestId}/submit` → `201 Created` |
| Business rules | BR-REQ-03, BR-REQ-04, BR-REQ-05, BR-REQ-11, BR-REQ-12, BR-REQ-13, BR-REQ-14 — xem [BR-REQ](../business-rules/BR-REQ-request.md) |
| Dẫn chứng | [RequestSubmit.cs](../../src/ApprovalWorkflow/Feature/Request/SubmitRequest/RequestSubmit.cs) |

## Tiền điều kiện

1. Người dùng đã đăng nhập.
2. Người dùng là người tạo yêu cầu và vẫn là thành viên Active của workspace.
3. Yêu cầu đang ở trạng thái Draft.
4. Workflow của yêu cầu đang Active và có ít nhất 1 bước.

## Trigger

Người tạo chọn "Gửi duyệt" trên một yêu cầu Draft.

## Luồng chính

1. Người tạo chọn "Gửi duyệt".
2. Hệ thống kiểm tra yêu cầu tồn tại **và** thuộc về người dùng (BR-REQ-04).
3. Hệ thống kiểm tra yêu cầu đang Draft (BR-REQ-11).
4. Hệ thống kiểm tra người dùng là thành viên Active của workspace của yêu cầu (BR-REQ-05).
5. Hệ thống kiểm tra workflow tồn tại và cùng workspace (BR-REQ-03).
6. Hệ thống kiểm tra workflow đang Active (BR-REQ-12).
7. Hệ thống kiểm tra workflow có ≥ 1 bước (BR-REQ-13).
8. Hệ thống tạo các bước phê duyệt (snapshot từ workflow, theo thứ tự), mỗi bước trạng thái Pending (BR-REQ-14).
9. Hệ thống chuyển yêu cầu sang **Pending**, ghi thời điểm gửi.
10. Hệ thống trả về trạng thái mới, thời điểm gửi, số bước phê duyệt.

## Hậu điều kiện (thành công)

- Yêu cầu ở trạng thái `PED`; có N bước phê duyệt `PEN` (N = số bước workflow).
- Người phê duyệt bước đầu tiên thấy yêu cầu trong hộp duyệt *(theo module Approval — sẽ xác nhận khi trích xuất module đó)*.
- Thay đổi workflow về sau không ảnh hưởng các bước đã snapshot.

## Luồng thay thế

*Không phát hiện luồng thay thế trong backend.*

## Luồng ngoại lệ

| ID | Điều kiện | Tại bước | Backend (HTTP · `detail`) | Thông báo cho người dùng |
|---|---|---|---|---|
| E1 | Yêu cầu không tồn tại **hoặc** người dùng không phải người tạo | 2 | 404 · `Request Not Found` | TBD |
| E2 | Yêu cầu không ở trạng thái Draft (đã gửi / đã hủy / đã kết thúc) | 3 | 422 · `Request status invalid` | TBD |
| E3 | Người dùng không còn là thành viên Active | 4 | 400 · `User not belong in the Workspace` | TBD |
| E4 | Workflow không tồn tại / khác workspace | 5 | 400 · `Invalid Workflow` | TBD |
| E5 | Workflow không Active (Draft / Inactive) | 6 | 400 · `Invalid Workflow status` | TBD |
| E6 | Workflow không có bước nào | 7 | 400 · `Invalid Workflow` (trùng E4) | TBD |
| E7 | Chưa đăng nhập / phiên hết hạn | — | 401 | TBD |

> [!CAUTION]
> E3, E4, E5, E6 cùng trả **HTTP 400**; E4 và E6 trùng cả `detail`. Frontend không thể phân biệt một cách ổn định — xem **OBS-REQ-01**.

## Dữ liệu

**Đầu vào:** `requestId` (route).

**Đầu ra:** `{ data: { requestId, requestStatus, submittedAt, approvalStepCount }, message }`

## Vấn đề mở

- **OBS-REQ-01** (🔴) — không phân biệt được các lỗi 400.
- **OBS-REQ-08** — không phải người tạo → 404 (khác Hủy → 403).
- **OBS-REQ-11** — không kiểm tra người phê duyệt còn Active; không chặn tự duyệt.
