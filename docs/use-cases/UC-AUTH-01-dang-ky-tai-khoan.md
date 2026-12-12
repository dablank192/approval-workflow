# UC-AUTH-01 — Đăng ký tài khoản

> [!NOTE]
> **Trạng thái: APPROVED (Gate 0).** Đã chốt thông báo người dùng và giữ nguyên hiện trạng `OBS-AUTH-02`, `OBS-AUTH-03`.

| Thuộc tính | Giá trị |
|---|---|
| ID | UC-AUTH-01 |
| Tên | Đăng ký tài khoản |
| Actor chính | Khách (chưa đăng nhập) |
| Mục tiêu | Tạo tài khoản người dùng mới để sử dụng hệ thống |
| Endpoint | `POST /api/v1/auth/register` → `201 Created` |
| Business rules | BR-AUTH-01, BR-AUTH-02, BR-AUTH-03, BR-AUTH-10, BR-AUTH-11, BR-AUTH-12 — xem [BR-AUTH](../business-rules/BR-AUTH-auth.md) |
| Dẫn chứng | [AuthRegister.cs](../../src/ApprovalWorkflow/Feature/Auth/Register/AuthRegister.cs) |

## Tiền điều kiện

Người dùng có email chưa từng đăng ký trên hệ thống.

## Trigger

Người dùng mở trang Đăng ký và gửi biểu mẫu tạo tài khoản.

## Luồng chính

1. Người dùng nhập **Tên hiển thị (`displayName`)**, **Email (`email`)** và **Mật khẩu (`password`)**.
2. Người dùng xác nhận đăng ký.
3. Hệ thống chuẩn hóa email (`Trim` + chữ thường) (BR-AUTH-01).
4. Hệ thống kiểm tra email chưa tồn tại (BR-AUTH-02).
5. Hệ thống băm mật khẩu (BR-AUTH-03) và tạo tài khoản mới.
6. Hệ thống trả về `userId` mới tạo.

## Hậu điều kiện (thành công)

- Tài khoản mới được lưu trong hệ thống.
- Hệ thống **không** tự động đăng nhập (không cấp cookie `access_token` khi đăng ký); người dùng cần đăng nhập ở UC-AUTH-02.

## Luồng thay thế

*Không phát hiện luồng thay thế trong backend.*

## Luồng ngoại lệ

| ID | Điều kiện | Tại bước | Backend (HTTP · `detail`) | Thông báo cho người dùng |
|---|---|---|---|---|
| E1 | Email (sau chuẩn hóa) đã tồn tại | 4 | 406 · `Email is invalid or duplicate` (`OBS-AUTH-03`) | Email này đã được sử dụng. Vui lòng dùng email khác. |
| E2 | Thiếu trường bắt buộc (`displayName`, `email` hoặc `password`) | 2 | 400 · ValidationProblemDetails *(Suy luận)* | Vui lòng nhập đầy đủ tên hiển thị, email và mật khẩu. |
| E3 | `displayName` > 200 ký tự hoặc `email` > 255 ký tự | 5 | 500 · `Unknown System Error` (`OBS-AUTH-02`) | Không thể đăng ký tài khoản lúc này. Vui lòng thử lại sau. |

## Dữ liệu

**Đầu vào:** `displayName` (string, ≤ 200), `email` (string, ≤ 255), `password` (string).

**Đầu ra:** `{ data: { userId }, message: "Account created successfully" }`

## Quyết định đã chốt (Gate 0)

- **OBS-AUTH-02** (✅) — giữ nguyên hiện trạng chưa validate thêm ở backend.
- **OBS-AUTH-03** (✅) — giữ nguyên mã trạng thái `406` khi trùng email.
