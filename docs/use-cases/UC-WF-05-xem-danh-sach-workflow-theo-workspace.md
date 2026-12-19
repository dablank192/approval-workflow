# UC-WF-05 — Xem danh sách Workflow theo Workspace

> [!NOTE]
> **Trạng thái: APPROVED (Gate 0).** Đã chốt thông báo người dùng và giữ nguyên hiện trạng `OBS-WF-06`.

| Thuộc tính | Giá trị |
|---|---|
| ID | UC-WF-05 |
| Tên | Xem danh sách Workflow theo Workspace |
| Actor chính | Thành viên Active của workspace (mọi vai trò) |
| Mục tiêu | Xem toàn bộ workflow trong một workspace kèm trạng thái và số bước |
| Endpoint | `GET /api/v1/workflow/{workspaceId}` → `200 OK` |
| Business rules | BR-WF-01, BR-WF-02, BR-WF-23 — xem [BR-WF](../business-rules/BR-WF-workflow.md) |
| Dẫn chứng | [WorkflowGet.cs](../../src/ApprovalWorkflow/Feature/Workflow/GetWorkflow/WorkflowGet.cs) |

## Tiền điều kiện

1. Người dùng đã đăng nhập.
2. Người dùng là thành viên Active của workspace đích.

## Trigger

Người dùng mở trang Workflow của workspace, hoặc mở form Tạo yêu cầu ([UC-REQ-01](UC-REQ-01-tao-yeu-cau.md)) để chọn workflow.

## Luồng chính

1. Người dùng chọn workspace.
2. Hệ thống kiểm tra workspace tồn tại.
3. Hệ thống kiểm tra người dùng là thành viên Active của workspace (BR-WF-02).
4. Hệ thống trả về danh sách workflow của workspace, sắp xếp mới nhất trước (BR-WF-23), mỗi mục gồm `workflowId`, `workspaceId`, `workflowName`, `description`, `status`, `stepCount`.

## Hậu điều kiện

Không thay đổi dữ liệu.

## Luồng thay thế

| ID | Điều kiện | Kết quả |
|---|---|---|
| A1 | Workspace chưa có workflow nào | Trả về mảng rỗng `[]` — **empty state** |

## Luồng ngoại lệ

| ID | Điều kiện | Tại bước | Backend (HTTP · `detail`) | Thông báo cho người dùng |
|---|---|---|---|---|
| E1 | Workspace không tồn tại | 2 | 404 · `Workspace not found` | Không tìm thấy không gian làm việc. |
| E2 | Người dùng không phải thành viên Active của workspace | 3 | 400 · `User not belong in the Workspace` | Bạn không phải thành viên đang hoạt động của workspace này. |
| E3 | Chưa đăng nhập / phiên hết hạn | — | 401 | Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại. |

## Dữ liệu

**Đầu vào:** `workspaceId` (route).

**Đầu ra:** `{ data: [ { workflowId, workspaceId, workflowName, description, status, stepCount } ], message: "success" }`

- `status`: `0` (Draft) | `1` (Active) | `2` (Inactive).
- Không phân trang, không có tham số lọc từ backend.

## Quyết định đã chốt (Gate 0)

- Luồng thay thế `A1` (empty state `[]`): Hiển thị trạng thái trống hướng dẫn tạo quy trình đầu tiên cho workspace.
- **OBS-WF-06** (✅) — giữ nguyên BE; FE bảo đảm truyền `workspaceId` hợp lệ và lọc trạng thái (`Draft`/`Active`/`Inactive`) phía client.
