# UC-AUTH-03 — Đăng xuất

> [!NOTE]
> **Trạng thái: APPROVED (Gate 0).** Đã chốt `OBS-AUTH-05` (Vite HTTPS + `credentials: 'include'`).

| Thuộc tính | Giá trị |
|---|---|
| ID | UC-AUTH-03 |
| Tên | Đăng xuất |
| Actor chính | Người dùng đang sử dụng hệ thống |
| Mục tiêu | Kết thúc phiên đăng nhập bằng cách xóa cookie `access_token` |
| Endpoint | `POST /api/v1/auth/logout` → `204 No Content` |
| Business rules | BR-AUTH-07 — xem [BR-AUTH](../business-rules/BR-AUTH-auth.md) |
| Dẫn chứng | [AuthLogout.cs](../../src/ApprovalWorkflow/Feature/Auth/Logout/AuthLogout.cs) |

## Tiền điều kiện

Không bắt buộc (endpoint không gắn `[Authorize]`).

## Trigger

Người dùng chọn hành động "Đăng xuất".

## Luồng chính

1. Người dùng chọn "Đăng xuất".
2. Hệ thống ra lệnh xóa cookie `access_token` (`Path=/`, `HttpOnly`, `Secure`, `SameSite=Lax`).
3. Hệ thống trả về `204 No Content` (không có body).

## Hậu điều kiện (thành công)

- Cookie `access_token` bị xóa khỏi trình duyệt.
- Các yêu cầu tới API có `[Authorize]` sau đó sẽ bị trả về `401 Unauthorized`.

## Luồng thay thế

| ID | Điều kiện | Kết quả |
|---|---|---|
| A1 | Người dùng gọi khi chưa đăng nhập / cookie đã hết hạn | Vẫn trả `204 No Content` |

## Luồng ngoại lệ

*Không phát hiện luồng ngoại lệ riêng trong backend (ngoài lỗi hệ thống 500).*

## Dữ liệu

**Đầu vào:** Không có body (cần gửi kèm credentials để trình duyệt nhận lệnh xóa cookie).

**Đầu ra:** `204 No Content` (rỗng).

## Quyết định đã chốt (Gate 0)

- **OBS-AUTH-05** (✅) — cấu hình Vite dev HTTPS `https://localhost:5173` và `credentials: 'include'`.
