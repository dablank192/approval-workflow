# UC-WS-02 — Xem danh sách Workspace của tôi

> [!WARNING]
> **DRAFT — reverse-engineered from backend.** Chưa được human owner duyệt. Cột "Thông báo cho người dùng" để **TBD** — owner điền.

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
| E1 | Chưa đăng nhập / phiên hết hạn | — | 401 | TBD |

## Dữ liệu

**Đầu ra:** `{ data: [ { workspaceId, name, roleInWorkspace } ], message: "success" }`

- `roleInWorkspace`: `"O"` (Owner), `"A"` (Admin), hoặc `"M"` (Member).
- Không có phân trang, không có sắp xếp cố định.

## Vấn đề mở

*Không có vấn đề mở riêng.*
