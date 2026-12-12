# UC-REQ-01 — Tạo yêu cầu

> [!WARNING]
> **DRAFT — reverse-engineered from backend.** Chưa được human owner duyệt. Cột "Thông báo cho người dùng" để **TBD** — owner điền.

| Thuộc tính | Giá trị |
|---|---|
| ID | UC-REQ-01 |
| Tên | Tạo yêu cầu |
| Actor chính | Thành viên Active của workspace (mọi vai trò) |
| Mục tiêu | Tạo một yêu cầu ở trạng thái Draft, gắn với một workflow, để gửi duyệt sau |
| Endpoint | `POST /api/v1/request` → `201 Created` |
| Business rules | BR-REQ-01, BR-REQ-02, BR-REQ-03, BR-REQ-10, BR-REQ-20, BR-REQ-21 — xem [BR-REQ](../business-rules/BR-REQ-request.md) |
| Dẫn chứng | [RequestCreate.cs](../../src/ApprovalWorkflow/Feature/Request/CreateRequest/RequestCreate.cs) |

## Tiền điều kiện

1. Người dùng đã đăng nhập (cookie `access_token` hợp lệ).
2. Người dùng là thành viên Active của workspace đích.
3. Workspace có ít nhất một workflow.

## Trigger

Người dùng chọn hành động "Tạo yêu cầu".

## Luồng chính

1. Người dùng chọn workspace (từ `GET /api/v1/workspace`).
2. Người dùng chọn workflow thuộc workspace đó (từ `GET /api/v1/workflow/{workspaceId}`). *Lưu ý: API trả về mọi trạng thái; chỉ workflow `Active` mới gửi duyệt được ở UC-REQ-02 — xem OBS-REQ-05.*
3. Người dùng nhập **Tiêu đề** và **Mô tả**.
4. Người dùng xác nhận tạo.
5. Hệ thống kiểm tra người dùng là thành viên Active của workspace (BR-REQ-01).
6. Hệ thống kiểm tra workflow tồn tại và thuộc workspace (BR-REQ-03).
7. Hệ thống tạo yêu cầu với trạng thái **Draft**, người tạo là người dùng hiện tại (BR-REQ-02, BR-REQ-10).
8. Hệ thống trả về mã yêu cầu (`requestId`).

## Hậu điều kiện (thành công)

- Tồn tại yêu cầu mới, trạng thái `DA` (Draft), chưa có bước phê duyệt.
- Yêu cầu xuất hiện trong danh sách "Yêu cầu của tôi" (UC-REQ-04).

## Luồng thay thế

*Không phát hiện luồng thay thế trong backend.*

## Luồng ngoại lệ

| ID | Điều kiện | Tại bước | Backend (HTTP · `detail`) | Thông báo cho người dùng |
|---|---|---|---|---|
| E1 | Người dùng không phải thành viên Active của workspace | 5 | 400 · `User not belong in the Workspace` | TBD |
| E2 | Workflow không tồn tại | 6 | 404 · `Workflow not found` | TBD |
| E3 | Workflow không thuộc workspace đã chọn | 6 | 404 · `Workflow not found` (trùng E2) | TBD |
| E4 | Thiếu Tiêu đề hoặc Mô tả | 4 | 400 · ValidationProblemDetails *(Suy luận)* | TBD |
| E5 | Tiêu đề > 250 ký tự | 7 | 500 · `Unknown System Error` — xem OBS-REQ-07 | TBD |
| E6 | Chưa đăng nhập / phiên hết hạn | — | 401 | TBD |

## Dữ liệu

**Đầu vào:** `workspaceId` (Guid), `workflowId` (Guid), `title` (string, ≤ 250), `description` (string). Trường `createdBy` trong body bị bỏ qua (OBS-REQ-09).

**Đầu ra:** `{ data: { requestId, message }, message }`

## Vấn đề mở

- **OBS-REQ-02** (✅ đã xử lý) — đã có `GET /api/v1/workflow/{workspaceId}`.
- **OBS-REQ-05** — không kiểm tra trạng thái workflow khi tạo.
- **OBS-REQ-14** — Mô tả bắt buộc hay tùy chọn?
