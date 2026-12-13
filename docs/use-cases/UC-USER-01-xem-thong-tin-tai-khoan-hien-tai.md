# UC-USER-01 — Xem thông tin tài khoản hiện tại

> [!NOTE]
> **Trạng thái: APPROVED (Gate 0).** Đã chốt thông báo người dùng và toàn bộ `OBS-USER-*`.

| Thuộc tính | Giá trị |
|---|---|
| ID | UC-USER-01 |
| Tên | Xem thông tin tài khoản hiện tại |
| Actor chính | Người dùng đã đăng nhập |
| Mục tiêu | Lấy thông tin định danh (`id`, `email`, `displayName`) của phiên đăng nhập hiện tại |
| Endpoint | `GET /api/v1/user/me` → `200 OK` |
| Business rules | BR-USER-01, BR-USER-02 — xem [BR-USER](../business-rules/BR-USER-user.md) |
| Dẫn chứng | [CurrentUserGet.cs](../../src/ApprovalWorkflow/Feature/User/GetCurrentUser/CurrentUserGet.cs) |

## Tiền điều kiện

Người dùng đã đăng nhập (cookie `access_token` hợp lệ).

## Trigger

Ứng dụng khởi chạy / kiểm tra phiên đăng nhập hoặc người dùng mở trang Hồ sơ cá nhân.

## Luồng chính

1. Hệ thống xác định `userId` từ claim `sub` trong cookie `access_token`.
2. Hệ thống truy vấn người dùng theo `userId` (BR-USER-02).
3. Hệ thống trả về `id`, `email`, `displayName`.

## Hậu điều kiện

Không thay đổi dữ liệu.

## Luồng thay thế

*Không phát hiện luồng thay thế trong backend.*

## Luồng ngoại lệ

| ID | Điều kiện | Tại bước | Backend (HTTP · `detail`) | Thông báo cho người dùng |
|---|---|---|---|---|
| E1 | Không tìm thấy tài khoản ứng với `userId` trong token | 2 | 404 · `User Not Found` | Không tìm thấy thông tin tài khoản. Vui lòng đăng nhập lại. |
| E2 | Chưa đăng nhập / phiên hết hạn | — | 401 | Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại. |

## Dữ liệu

**Đầu ra:** `{ data: { id, email, displayName }, message: "success" }`

## Vấn đề mở

*Không có vấn đề riêng ngoài kiểm chứng test coverage (`OBS-USER-06`).*
