# UC-REQ-04 — Xem danh sách yêu cầu của tôi

> [!WARNING]
> **DRAFT — reverse-engineered from backend.** Chưa được human owner duyệt. Cột "Thông báo cho người dùng" để **TBD** — owner điền.

| Thuộc tính | Giá trị |
|---|---|
| ID | UC-REQ-04 |
| Tên | Xem danh sách yêu cầu của tôi |
| Actor chính | Người dùng đã đăng nhập |
| Mục tiêu | Theo dõi tất cả yêu cầu mình đã tạo |
| Endpoint | `GET /api/v1/request/me` → `200 OK` |
| Business rules | BR-REQ-05, BR-REQ-06, BR-REQ-22 — xem [BR-REQ](../business-rules/BR-REQ-request.md) |
| Dẫn chứng | [RequestGet.cs](../../src/ApprovalWorkflow/Feature/Request/GetRequest/RequestGet.cs) |

## Tiền điều kiện

1. Người dùng đã đăng nhập.
2. Người dùng là thành viên Active của ít nhất một workspace (xem E1).

## Trigger

Người dùng mở màn hình "Yêu cầu của tôi".

## Luồng chính

1. Người dùng mở danh sách.
2. Hệ thống kiểm tra người dùng là thành viên Active của ít nhất một workspace.
3. Hệ thống lấy mọi yêu cầu do người dùng tạo, thuộc các workspace người dùng còn Active (BR-REQ-06).
4. Hệ thống trả về danh sách, mới nhất trước (BR-REQ-22).

## Hậu điều kiện

Không thay đổi dữ liệu.

## Luồng thay thế

| ID | Điều kiện | Kết quả |
|---|---|---|
| A1 | Người dùng là thành viên Active nhưng chưa tạo yêu cầu nào | Danh sách rỗng `[]` — **empty state** |
| A2 | Người dùng đã bị chuyển Inactive ở một workspace | Yêu cầu ở workspace đó **bị ẩn** khỏi danh sách |

## Luồng ngoại lệ

| ID | Điều kiện | Tại bước | Backend (HTTP · `detail`) | Thông báo cho người dùng |
|---|---|---|---|---|
| E1 | Người dùng không là thành viên Active của workspace nào | 2 | 403 · `Request's Owner Invalid` — xem OBS-REQ-04 | TBD |
| E2 | Chưa đăng nhập / phiên hết hạn | — | 401 | TBD |

## Dữ liệu

**Đầu ra:** `{ data: [ { requestId, workspaceId, workflowId, title, status, createdAt, submittedAt, completedAt } ], message }`

- `status` là mã viết tắt (`DA`, `PED`, `APR`, `RJE`, `CCD`) — xem BR-REQ §2.1.
- Chỉ trả `workspaceId` / `workflowId`, **không** trả tên workspace / workflow.
- Không phân trang, không lọc, không tìm kiếm.

## Vấn đề mở

- **OBS-REQ-04** — người dùng mới gặp 403 thay vì empty state.
