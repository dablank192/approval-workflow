# UC-WS-02 — Xem danh sách Workspace của tôi

> [!NOTE]
> **Trạng thái: APPROVED (Gate 0).** Đã chốt thông báo người dùng và luồng empty state.

| Thuộc tính | Giá trị |
|---|---|
| ID | UC-WS-02 |
| Tên | Xem danh sách Workspace của tôi |
| Actor chính | Người dùng đã đăng nhập |
| Mục tiêu | Xem tất cả workspace mà người dùng đang là thành viên Active kèm vai trò trong từng workspace |
| Endpoint | `GET /api/v1/workspace` → `200 OK` |
| Business rules | BR-WS-01, BR-WS-03 — xem [BR-WS](../business-rules/BR-WS-workspace.md) |
| Dẫn chứng | [MyWorkspaceGet.cs](../../src/ApprovalWorkflow/Feature/Workspace/GetMyWorkspace/MyWorkspaceGet.cs) |

## Tiền điều kiện

Người dùng đã đăng nhập.

## Trigger

Người dùng mở trang chọn Workspace hoặc bộ chuyển workspace trên thanh điều hướng.

## Luồng chính

1. Người dùng truy cập danh sách workspace của mình.
2. Hệ thống lọc các bản ghi thành viên của người dùng có trạng thái **Active** (BR-WS-03).
3. Hệ thống trả về danh sách `{ workspaceId, name, roleInWorkspace }`.

## Hậu điều kiện

Không thay đổi dữ liệu.

## Luồng thay thế

| ID | Điều kiện | Kết quả |
|---|---|---|
| A1 | Người dùng chưa tham gia workspace Active nào | Trả về mảng rỗng `[]` — **empty state** |

## Luồng ngoại lệ

| ID | Điều kiện | Tại bước | Backend (HTTP · `detail`) | Thông báo cho người dùng |
|---|---|---|---|---|
| E1 | Chưa đăng nhập / phiên hết hạn | — | 401 | Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại. |
| E2 | Lỗi hệ thống / mạng khi tải danh sách | — | 500 / Network error | Không thể tải danh sách workspace. Vui lòng thử lại. |

## Dữ liệu

**Đầu ra:** `{ data: [ { workspaceId, name, roleInWorkspace } ], message: "success" }`

- `roleInWorkspace`: `"O"` (Owner), `"A"` (Admin), hoặc `"M"` (Member).
- Không có phân trang, không có sắp xếp cố định.

## Quyết định đã chốt (Gate 0)

- Luồng thay thế `A1` (empty state `[]`): Hiển thị trạng thái trống kèm nút/hướng dẫn tạo workspace đầu tiên (hoặc chờ được mời vào workspace).
