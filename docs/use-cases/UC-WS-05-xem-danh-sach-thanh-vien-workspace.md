# UC-WS-05 — Xem danh sách thành viên Workspace

> [!WARNING]
> **DRAFT — reverse-engineered from backend.** Chưa được human owner duyệt. Cột "Thông báo cho người dùng" để **TBD** — owner điền.

| Thuộc tính | Giá trị |
|---|---|
| ID | UC-WS-05 |
| Tên | Xem danh sách thành viên Workspace |
| Actor chính | Thành viên Active của workspace (mọi vai trò) |
| Mục tiêu | Xem danh sách các thành viên thuộc một workspace |
| Endpoint | `GET /api/v1/workspace/members` → `200 OK` |
| Business rules | BR-WS-01, BR-WS-07, BR-WS-11 — xem [BR-WS](../business-rules/BR-WS-workspace.md) |
| Dẫn chứng | [GetAllMember.cs](../../src/ApprovalWorkflow/Feature/Workspace/GetAllMember/GetAllMember.cs) |

## Tiền điều kiện

1. Người dùng đã đăng nhập.
2. Người dùng là thành viên Active của workspace đích.

## Trigger

Người dùng mở tab "Thành viên" của workspace (hoặc cần danh sách thành viên để chọn người phê duyệt khi tạo bước workflow).

## Luồng chính

1. Người dùng mở danh sách thành viên theo `workspaceId`.
2. Hệ thống kiểm tra người dùng là thành viên Active của workspace (BR-WS-07).
3. Hệ thống trả về toàn bộ danh sách thành viên của workspace gồm `{ userId, roles, status, joinedAt }` (BR-WS-11).

## Hậu điều kiện

Không thay đổi dữ liệu.

## Luồng thay thế

*Không có luồng lọc thực tế (tham số `roles` bị bỏ qua — xem OBS-WS-04). Danh sách luôn có ít nhất 1 thành viên (người tạo/người đang xem).*

## Luồng ngoại lệ

| ID | Điều kiện | Tại bước | Backend (HTTP · `detail`) | Thông báo cho người dùng |
|---|---|---|---|---|
| E1 | Người dùng không phải thành viên Active của workspace (hoặc workspace không tồn tại) | 2 | 404 · `User Not Found` (xem OBS-WS-05) | TBD |
| E2 | Chưa đăng nhập / phiên hết hạn | — | 401 | TBD |

## Dữ liệu

**Query params:** `workspaceId` (Guid, bắt buộc), `roles` (string?, bị bỏ qua ở backend).

**Đầu ra:** `{ data: [ { userId, roles, status, joinedAt } ], message: "Success" }`

- `roles`: `"O"` | `"A"` | `"M"`.
- `status`: `0` (Active) | `1` (Inactive).
- Không trả `displayName` / `email` (xem OBS-WS-03).

## Vấn đề mở

- **OBS-WS-02** (✅ đã xử lý) — đã bổ sung `ApiResponse<List<GetAllMemberResult>>` vào `[ProducesResponseType]`.
- **OBS-WS-03** — không có `displayName`/`email` trong response (tác động mạnh tới màn hình chọn Approver ở `UC-WF-02`).
- **OBS-WS-04** — query param `roles` không có tác dụng lọc.
- **OBS-WS-05** — trả 404 `User Not Found` thay vì 403 khi không thuộc workspace.
