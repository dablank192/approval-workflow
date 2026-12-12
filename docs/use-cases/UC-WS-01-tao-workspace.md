# UC-WS-01 — Tạo Workspace

> [!WARNING]
> **DRAFT — reverse-engineered from backend.** Chưa được human owner duyệt. Cột "Thông báo cho người dùng" để **TBD** — owner điền.

| Thuộc tính | Giá trị |
|---|---|
| ID | UC-WS-01 |
| Tên | Tạo Workspace |
| Actor chính | Người dùng đã đăng nhập |
| Mục tiêu | Khởi tạo một workspace mới và trở thành Owner của workspace đó |
| Endpoint | `POST /api/v1/workspace/new` → `201 Created` |
| Business rules | BR-WS-01, BR-WS-02, BR-WS-10 — xem [BR-WS](../business-rules/BR-WS-workspace.md) |
| Dẫn chứng | [WorkspaceCreate.cs](../../src/ApprovalWorkflow/Feature/Workspace/CreateWorkspace/WorkspaceCreate.cs) |

## Tiền điều kiện

Người dùng đã đăng nhập (cookie `access_token` hợp lệ).

## Trigger

Người dùng chọn hành động "Tạo Workspace mới".

## Luồng chính

1. Người dùng nhập **Tên workspace (`workspaceName`)**.
2. Người dùng xác nhận tạo.
3. Hệ thống mở transaction, tạo bản ghi workspace với `createdBy` là người dùng hiện tại.
4. Hệ thống tự động tạo bản ghi thành viên cho người tạo với vai trò **Owner (`O`)** và trạng thái **Active** (BR-WS-02).
5. Hệ thống commit transaction và trả về `workspaceId`.

## Hậu điều kiện (thành công)

- Workspace mới được tạo; người tạo là Owner Active duy nhất ban đầu.
- Workspace xuất hiện trong danh sách "Workspace của tôi" ([UC-WS-02](UC-WS-02-xem-danh-sach-workspace-cua-toi.md)).

## Luồng thay thế

*Không phát hiện luồng thay thế trong backend.*

## Luồng ngoại lệ

| ID | Điều kiện | Tại bước | Backend (HTTP · `detail`) | Thông báo cho người dùng |
|---|---|---|---|---|
| E1 | Thiếu `workspaceName` | 2 | 400 · ValidationProblemDetails *(Suy luận)* | TBD |
| E2 | `workspaceName` > 200 ký tự | 3 | 500 · `Unknown System Error` (xem OBS-WS-06) | TBD |
| E3 | Chưa đăng nhập / phiên hết hạn | — | 401 | TBD |

## Dữ liệu

**Đầu vào:** `workspaceName` (string, ≤ 200).

**Đầu ra:** `{ data: { workspaceId }, message: "Workspace created successfully" }`

## Vấn đề mở

- **OBS-WS-06** — không validate độ dài > 200 ký tự và cho phép tạo trùng tên workspace.
