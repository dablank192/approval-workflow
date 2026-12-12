# UC-USER-02 — Tra cứu người dùng

> [!NOTE]
> **Trạng thái: APPROVED (Gate 0).** Đã chốt thông báo người dùng và `OBS-USER-01..04`.

| Thuộc tính | Giá trị |
|---|---|
| ID | UC-USER-02 |
| Tên | Tra cứu người dùng |
| Actor chính | Owner hoặc Admin đang Active của workspace |
| Mục tiêu | Tìm người dùng theo Email hoặc UserId để kiểm tra trạng thái thành viên trước khi thêm vào workspace |
| Endpoint | `GET /api/v1/user/lookup` → `200 OK` |
| Business rules | BR-USER-01, BR-USER-03, BR-USER-04, BR-USER-05, BR-USER-06, BR-USER-10, BR-USER-11, BR-USER-12 — xem [BR-USER](../business-rules/BR-USER-user.md) |
| Dẫn chứng | [UserGet.cs](../../src/ApprovalWorkflow/Feature/User/GetUser/UserGet.cs) |

## Tiền điều kiện

1. Người dùng đã đăng nhập.
2. Người dùng là thành viên Active với vai trò `Owner` hoặc `Admin` của workspace đích.

## Trigger

Owner/Admin nhập email (hoặc ID) của người dùng cần tìm trong màn hình thêm thành viên [UC-WS-04](UC-WS-04-them-thanh-vien-vao-workspace.md).

## Luồng chính

1. Người dùng nhập `userEmail` **hoặc** `userId` kèm `workspaceId`.
2. Hệ thống kiểm tra chỉ có một tiêu chí tìm kiếm hợp lệ (BR-USER-04, BR-USER-11).
3. Hệ thống chuẩn hóa `userEmail` nếu tìm theo email (BR-USER-05).
4. Hệ thống kiểm tra workspace tồn tại.
5. Hệ thống kiểm tra người thực hiện là thành viên Active có vai trò `Owner` hoặc `Admin` của workspace (BR-USER-03).
6. Hệ thống tìm tài khoản tương ứng.
7. Hệ thống kiểm tra tài khoản tìm được đã là thành viên trong workspace hay chưa (`isWorkspaceMember`) (BR-USER-06).
8. Hệ thống trả về `userId`, `displayName`, `email`, `isWorkspaceMember`.

## Hậu điều kiện

Không thay đổi dữ liệu.

## Luồng thay thế

| ID | Điều kiện | Kết quả |
|---|---|---|
| A1 | Không tìm thấy tài khoản khớp `userId`/`userEmail` | Trả `200 OK` với `data = null` (BR-USER-12) |

## Luồng ngoại lệ

| ID | Điều kiện | Tại bước | Backend (HTTP · `detail`) | Thông báo cho người dùng |
|---|---|---|---|---|
| E1 | `userId == Guid.Empty` hoặc truyền cả 2 / thiếu cả 2 tiêu chí | 2 | 403 · `Invalid User Lookup` (`OBS-USER-01`) | Vui lòng nhập đúng một thông tin tìm kiếm (Email hoặc User ID). |
| E2 | Workspace không tồn tại | 4 | 404 · `Workspace not found` | Không tìm thấy không gian làm việc. |
| E3 | Người dùng không thuộc workspace, Inactive, hoặc chỉ có vai trò `Member` | 5 | 400 · `User not belong in the Workspace` (`OBS-USER-02`) | Bạn không có quyền tra cứu thành viên trong không gian làm việc này. |
| E4 | Chưa đăng nhập / phiên hết hạn | — | 401 | Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại. |

## Dữ liệu

**Query params:** `workspaceId` (Guid, bắt buộc), `userId` (Guid?), `userEmail` (string?).

**Đầu ra:** `{ data: { userId, displayName, email, isWorkspaceMember } | null, message: "success" }`

## Quyết định đã chốt (Gate 0)

- **OBS-USER-01** (✅) — giữ nguyên trả `403` khi sai tham số tra cứu.
- **OBS-USER-02** (✅) — giữ nguyên `Member` gọi nhận `400`; UI chỉ mở cho `Owner`/`Admin`.
- **OBS-USER-03** (✅) — FE xử lý an toàn khi `data == null`.
- **OBS-USER-04** (✅) — giữ nguyên `isWorkspaceMember` không lọc `Active`.
