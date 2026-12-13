# UC-AUTH-02 — Đăng nhập

> [!NOTE]
> **Trạng thái: APPROVED (Gate 0).** Đã chốt thông báo người dùng, `OBS-AUTH-04` (chưa có refresh → về Login khi `401`) và `OBS-AUTH-05` (Vite HTTPS).

| Thuộc tính | Giá trị |
|---|---|
| ID | UC-AUTH-02 |
| Tên | Đăng nhập |
| Actor chính | Người dùng đã có tài khoản |
| Mục tiêu | Xác thực và khởi tạo phiên làm việc qua cookie `access_token` |
| Endpoint | `POST /api/v1/auth/login` → `200 OK` |
| Business rules | BR-AUTH-01, BR-AUTH-03, BR-AUTH-04, BR-AUTH-05, BR-AUTH-06 — xem [BR-AUTH](../business-rules/BR-AUTH-auth.md) |
| Dẫn chứng | [AuthLogin.cs](../../src/ApprovalWorkflow/Feature/Auth/Login/AuthLogin.cs) |

## Tiền điều kiện

Người dùng đã có tài khoản hợp lệ.

## Trigger

Người dùng mở trang Đăng nhập và gửi thông tin đăng nhập.

## Luồng chính

1. Người dùng nhập **Email (`email`)** và **Mật khẩu (`password`)**.
2. Người dùng xác nhận đăng nhập.
3. Hệ thống chuẩn hóa email (`Trim` + chữ thường) (BR-AUTH-01).
4. Hệ thống tìm người dùng theo email đã chuẩn hóa.
5. Hệ thống đối chiếu mật khẩu (BR-AUTH-03).
6. Hệ thống sinh JWT (`HmacSha256`, hạn 30 phút) và gán vào cookie `access_token` (`HttpOnly`, `Secure`, `SameSite=Lax`) (BR-AUTH-05).
7. Hệ thống trả về `userId`.

## Hậu điều kiện (thành công)

- Trình duyệt lưu cookie `access_token` cho các yêu cầu tiếp theo trong 30 phút.
- Frontend có thể gọi [UC-USER-01](UC-USER-01-xem-thong-tin-tai-khoan-hien-tai.md) để lấy thông tin hồ sơ người dùng.

## Luồng thay thế

*Không phát hiện luồng thay thế trong backend.*

## Luồng ngoại lệ

| ID | Điều kiện | Tại bước | Backend (HTTP · `detail`) | Thông báo cho người dùng |
|---|---|---|---|---|
| E1 | Email không tồn tại **hoặc** mật khẩu không khớp | 4–5 | 401 · `Invalid Username or Password` (BR-AUTH-04) | Email hoặc mật khẩu không chính xác. |
| E2 | Thiếu `email` hoặc `password` | 2 | 400 · ValidationProblemDetails *(Suy luận)* | Vui lòng nhập email và mật khẩu. |

## Dữ liệu

**Đầu vào:** `email` (string), `password` (string).

**Đầu ra:** `{ data: { userId }, message: "success" }` + Header `Set-Cookie: access_token=...`

## Quyết định đã chốt (Gate 0)

- **OBS-AUTH-04** (✅) — phiên cố định 30 phút, chưa có refresh API; gặp `401` thì chuyển về trang đăng nhập (`BR-AUTH-08`).
- **OBS-AUTH-05** (✅) — cấu hình Vite dev HTTPS `https://localhost:5173`.
