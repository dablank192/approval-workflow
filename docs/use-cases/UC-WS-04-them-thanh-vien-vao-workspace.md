# UC-WS-04 — Thêm thành viên vào Workspace

> [!WARNING]
> **DRAFT — reverse-engineered from backend.** Chưa được human owner duyệt. Cột "Thông báo cho người dùng" để **TBD** — owner điền.

| Thuộc tính | Giá trị |
|---|---|
| ID | UC-WS-04 |
| Tên | Thêm thành viên vào Workspace |
| Actor chính | Owner hoặc Admin đang Active của workspace |
| Mục tiêu | Thêm một tài khoản đã tồn tại vào workspace với vai trò Admin hoặc Member |
| Endpoint | `POST /api/v1/workspace/new-member` → `201 Created` |
| Business rules | BR-WS-01, BR-WS-04, BR-WS-05, BR-WS-06 — xem [BR-WS](../business-rules/BR-WS-workspace.md) |
| Dẫn chứng | [MemberAdd.cs](../../src/ApprovalWorkflow/Feature/Workspace/AddMembers/MemberAdd.cs) |

## Tiền điều kiện

1. Người dùng đã đăng nhập và là thành viên Active có vai trò `Owner` (`O`) hoặc `Admin` (`A`) trong workspace.
2. Người được thêm đã có tài khoản trên hệ thống (thường được tra cứu trước qua [UC-USER-02](UC-USER-02-tra-cuu-nguoi-dung.md)).

## Trigger

Owner/Admin chọn "Thêm thành viên" trong workspace.

## Luồng chính

1. Người dùng tìm kiếm tài khoản bằng Email hoặc UserId thông qua [UC-USER-02](UC-USER-02-tra-cuu-nguoi-dung.md) *(nếu cần lấy `newMemberId`)*.
2. Người dùng chọn vai trò gán cho thành viên mới: **Admin (`A`)** hoặc **Member (`M`)**.
3. Người dùng xác nhận thêm.
4. Hệ thống kiểm tra vai trò hợp lệ là `A` hoặc `M` (BR-WS-05).
5. Hệ thống kiểm tra người thao tác là thành viên Active có vai trò `Owner` hoặc `Admin` trong workspace (BR-WS-04).
6. Hệ thống kiểm tra tài khoản `newMemberId` tồn tại.
7. Hệ thống kiểm tra tài khoản đó chưa từng là thành viên của workspace (BR-WS-06).
8. Hệ thống thêm bản ghi thành viên với trạng thái **Active** và trả về `userId`.

## Hậu điều kiện (thành công)

- Người dùng mới trở thành thành viên Active của workspace với vai trò đã chọn.
- Thành viên xuất hiện trong danh sách thành viên ([UC-WS-05](UC-WS-05-xem-danh-sach-thanh-vien-workspace.md)).

## Luồng thay thế

*Không phát hiện luồng thay thế trong backend.*

## Luồng ngoại lệ

| ID | Điều kiện | Tại bước | Backend (HTTP · `detail`) | Thông báo cho người dùng |
|---|---|---|---|---|
| E1 | Vai trò không phải `A` hoặc `M` (vd truyền `O` hoặc chuỗi khác) | 4 | 403 · `Invalid Roles Assignment` | TBD |
| E2 | Người thao tác không thuộc workspace, Inactive, hoặc chỉ có vai trò `Member` | 5 | 404 · `User Not Found` (xem OBS-WS-05) | TBD |
| E3 | `newMemberId` không tồn tại | 6 | 404 · `User Not Found` (trùng E2 — xem OBS-WS-05) | TBD |
| E4 | Người dùng đã thuộc workspace | 7 | 403 · `Member already exised` | TBD |
| E5 | Thiếu dữ liệu bắt buộc | 3 | 400 · ValidationProblemDetails *(Suy luận)* | TBD |
| E6 | Chưa đăng nhập / phiên hết hạn | — | 401 | TBD |

## Dữ liệu

**Đầu vào:** `workspaceId` (Guid), `newMemberId` (Guid), `roles` (`"A"` | `"M"`).

**Đầu ra:** `{ data: { userId }, message: "Member added successfully" }`

## Vấn đề mở

- **OBS-WS-05** — E2 (thiếu quyền) và E3 (user không tồn tại) trả cùng HTTP `404` và `detail`.
- **OBS-WS-07** — chưa có endpoint xóa / vô hiệu hóa / đổi vai trò thành viên sau khi thêm.
