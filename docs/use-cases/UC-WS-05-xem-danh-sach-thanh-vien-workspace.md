# UC-WS-05 — Xem danh sách thành viên Workspace

> [!NOTE]
> **Trạng thái: APPROVED (Gate 0).** Đã chốt thông báo người dùng và giữ nguyên hiện trạng `OBS-WS-03`, `OBS-WS-04`, `OBS-WS-05`.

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
| E1 | Người dùng không phải thành viên Active của workspace (hoặc workspace không tồn tại) | 2 | 404 · `User Not Found` (xem OBS-WS-05) | Không tìm thấy workspace hoặc bạn không còn quyền xem danh sách thành viên. |
| E2 | Chưa đăng nhập / phiên hết hạn | — | 401 | Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại. |

## Dữ liệu

**Query params:** `workspaceId` (Guid, bắt buộc), `roles` (string?, bị bỏ qua ở backend).

**Đầu ra:** `{ data: [ { userId, roles, status, joinedAt } ], message: "Success" }`

- `roles`: `"O"` | `"A"` | `"M"`.
- `status`: `0` (Active) | `1` (Inactive).
- Không trả `displayName` / `email` (xem OBS-WS-03).

## Quyết định đã chốt (Gate 0)

- **OBS-WS-02** (✅ đã xử lý) — đã bổ sung `ApiResponse<List<GetAllMemberResult>>` vào `[ProducesResponseType]`.
- **OBS-WS-03** (✅) — giữ nguyên hiện trạng BE chỉ trả `userId`; FE hiển thị `userId` (có thể rút gọn/sao chép) đúng theo contract.
- **OBS-WS-04** (✅) — giữ nguyên hiện trạng BE bỏ qua query `roles`; FE không dùng filter server theo `roles` (có thể lọc client-side nếu cần).
- **OBS-WS-05** (✅) — giữ nguyên hiện trạng BE trả `404 · "User Not Found"`; FE map sang thông báo E1 đã chốt.
