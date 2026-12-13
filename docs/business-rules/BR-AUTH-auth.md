# BR-AUTH — Business Rules: Xác thực (Auth)

> [!NOTE]
> **Trạng thái: APPROVED (Gate 0 — nguồn sự thật nghiệp vụ cho Phase 1).**
> Đã được human owner duyệt theo hiện trạng backend (`main` commit `b1c99ab`, branch `docs/ba-reverse-engineering`). Mọi mục `OBS-AUTH-*` của cụm Auth đều đã được chốt hướng xử lý.

| Thuộc tính | Giá trị |
|---|---|
| Module | Auth (`src/ApprovalWorkflow/Feature/Auth`) + `JwtGenerator` / `PasswordHasher` / `Program.cs` |
| Use case liên quan | [UC-AUTH-01](../use-cases/UC-AUTH-01-dang-ky-tai-khoan.md), [UC-AUTH-02](../use-cases/UC-AUTH-02-dang-nhap.md), [UC-AUTH-03](../use-cases/UC-AUTH-03-dang-xuat.md) |
| Độ tin cậy dẫn chứng | Code handler & infra (cao) · Integration test chỉ cover happy path (xem OBS-AUTH-06) |

**Quy ước cột "Độ chắc chắn":**
- **Code** — đọc trực tiếp từ handler/entity/infra.
- **Suy luận** — suy ra từ framework hoặc từ việc *không* có code; cần xác minh runtime ở Phase 3.

---

## 1. Thuật ngữ

| Thuật ngữ | Định nghĩa |
|---|---|
| Người dùng (User) | Tài khoản trong hệ thống (`User`: `Id`, `Email`, `Password`, `DisplayName`). |
| Phiên đăng nhập | JWT Bearer token chứa claim `sub = User.Id`, được lưu trong cookie `access_token`. |

---

## 2. Quy tắc xác thực & phiên đăng nhập

| ID | Quy tắc | Áp dụng cho | Độ chắc chắn | Dẫn chứng |
|---|---|---|---|---|
| BR-AUTH-01 | Email khi đăng ký và đăng nhập được **chuẩn hóa** bằng cách cắt khoảng trắng hai đầu và chuyển về chữ thường (`Trim().ToLowerInvariant()`). | UC-AUTH-01, UC-AUTH-02 | Code | [AuthRegister.cs#L51](../../src/ApprovalWorkflow/Feature/Auth/Register/AuthRegister.cs#L51), [AuthLogin.cs#L61](../../src/ApprovalWorkflow/Feature/Auth/Login/AuthLogin.cs#L61) |
| BR-AUTH-02 | Email là **duy nhất** trong toàn hệ thống (sau khi chuẩn hóa); không thể đăng ký hai tài khoản trùng email. | UC-AUTH-01 | Code | [AuthRegister.cs#L53-L60](../../src/ApprovalWorkflow/Feature/Auth/Register/AuthRegister.cs#L53-L60), [UserConfig.cs#L22](../../src/ApprovalWorkflow/Infrastructure/Persistence/Configuration/UserConfig.cs#L22) |
| BR-AUTH-03 | Mật khẩu được băm bằng `PasswordHasher` của ASP.NET Core Identity trước khi lưu và được đối chiếu khi đăng nhập. | UC-AUTH-01, UC-AUTH-02 | Code | [PasswordHasher.cs#L8-L29](../../src/ApprovalWorkflow/Infrastructure/Authentication/PasswordHasher.cs#L8-L29) |
| BR-AUTH-04 | Khi đăng nhập sai email hoặc sai mật khẩu, backend trả cùng một loại lỗi (không tiết lộ email có tồn tại hay không). | UC-AUTH-02 | Code | [AuthLogin.cs#L67-L74](../../src/ApprovalWorkflow/Feature/Auth/Login/AuthLogin.cs#L67-L74) |
| BR-AUTH-05 | Đăng nhập thành công cấp JWT (thuật toán `HmacSha256`, claim `sub = UserId`, thời hạn **30 phút**) và ghi vào cookie `access_token` (`HttpOnly`, `Secure`, `SameSite=Lax`, `Expires = +30 phút`). | UC-AUTH-02 | Code | [JwtGenerator.cs#L20-L39](../../src/ApprovalWorkflow/Infrastructure/Authentication/JwtGenerator.cs#L20-L39), [AuthLogin.cs#L32-L44](../../src/ApprovalWorkflow/Feature/Auth/Login/AuthLogin.cs#L32-L44) |
| BR-AUTH-06 | Tất cả endpoint nghiệp vụ (ngoài `Auth`) xác thực người dùng bằng cách đọc JWT từ **cookie `access_token`** (không đọc `Authorization: Bearer` header). | Toàn hệ thống | Code | [Program.cs#L64-L72](../../src/ApprovalWorkflow/Program.cs#L64-L72) |
| BR-AUTH-07 | Đăng xuất xóa cookie `access_token` (`HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/`). Endpoint không yêu cầu đang đăng nhập. | UC-AUTH-03 | Code | [AuthLogout.cs#L14-L30](../../src/ApprovalWorkflow/Feature/Auth/Logout/AuthLogout.cs#L14-L30) |
| BR-AUTH-08 | Không có cơ chế refresh token; khi phiên hết hạn sau 30 phút hoặc API trả `401`, frontend xóa trạng thái phiên và điều hướng về trang đăng nhập. | Toàn hệ thống | Chốt Gate 0 (`OBS-AUTH-04`) | — |

---

## 3. Quy tắc dữ liệu

| ID | Quy tắc | Độ chắc chắn | Dẫn chứng |
|---|---|---|---|
| BR-AUTH-10 | **DisplayName** (khi đăng ký): bắt buộc, tối đa **200 ký tự**. | Bắt buộc: Suy luận · 200: Code (DB) | [AuthRegister.cs#L14](../../src/ApprovalWorkflow/Feature/Auth/Register/AuthRegister.cs#L14), [UserConfig.cs#L19-L20](../../src/ApprovalWorkflow/Infrastructure/Persistence/Configuration/UserConfig.cs#L19-L20) |
| BR-AUTH-11 | **Email**: bắt buộc, tối đa **255 ký tự**. Không kiểm tra định dạng email ở handler/model. | Bắt buộc: Suy luận · 255: Code (DB) | [AuthRegister.cs#L15](../../src/ApprovalWorkflow/Feature/Auth/Register/AuthRegister.cs#L15), [UserConfig.cs#L15-L16](../../src/ApprovalWorkflow/Infrastructure/Persistence/Configuration/UserConfig.cs#L15-L16) |
| BR-AUTH-12 | **Password**: bắt buộc, không kiểm tra độ dài tối thiểu hay độ phức tạp ở backend. | Bắt buộc: Suy luận · Không check rule: Code | [AuthRegister.cs#L16](../../src/ApprovalWorkflow/Feature/Auth/Register/AuthRegister.cs#L16), [AuthLogin.cs#L15](../../src/ApprovalWorkflow/Feature/Auth/Login/AuthLogin.cs#L15) |

---

## 4. Hạ tầng tích hợp (CORS)

| Thành phần | Giá trị hiện tại | Ghi chú | Dẫn chứng |
|---|---|---|---|
| CORS Policy `"Frontend_CORS"` | Origin: `https://localhost:5173`, `AllowAnyHeader()`, `AllowAnyMethod()`, `AllowCredentials()` | Bắt buộc dùng `credentials: 'include'` ở Fetch và cấu hình Vite dev server chạy HTTPS (`https://localhost:5173`) — đã chốt theo `OBS-AUTH-05`. | [Program.cs#L82-L96](../../src/ApprovalWorkflow/Program.cs#L82-L96) |

---

## 5. Backend Observations (Đã chốt ở Gate 0)

> [!NOTE]
> Toàn bộ `OBS-AUTH-*` của cụm Auth đã được owner chốt phương án xử lý ở Gate 0.

| ID | Trạng thái | Quan sát | Ảnh hưởng tới Frontend | Quyết định của Owner |
|---|---|---|---|---|
| OBS-AUTH-01 | ✅ Đã chốt | Không có `errorCode` ổn định; riêng cụm Auth + User mỗi lỗi có cặp `(HTTP status, detail)` tách biệt. | FE ánh xạ trực tiếp theo `(HTTP status, detail)`. | **Chấp nhận** map theo `(HTTP status, detail)` cho cụm Auth + User. |
| OBS-AUTH-02 | ✅ Đã chốt | Backend chưa validate định dạng Email, độ dài tối thiểu Password, hay `maxLength` (`DisplayName > 200` / `Email > 255` gây `500`). | Giữ nguyên hành vi BE (FE không tự thêm validation nghiệp vụ độc lập nếu BE chưa enforce — `AGENTS.md §13`). | **Giữ nguyên hiện trạng** backend. |
| OBS-AUTH-03 | ✅ Đã chốt | Trùng email khi đăng ký trả `406 NotAcceptable` (`DuplicateEmailException`) thay vì `409`. | FE map `406` sang thông báo trùng email. | **Giữ nguyên hiện trạng** (`406`). |
| OBS-AUTH-04 | ✅ Đã chốt | Không có refresh token / endpoint refresh trong BE; JWT và cookie hết hạn cứng sau **30 phút**. | Hết hạn gặp `401` → xóa trạng thái phiên và điều hướng về trang Đăng nhập (`BR-AUTH-08`). | **Giữ hiện trạng chưa có refresh API** (chọn phương án 1). |
| OBS-AUTH-05 | ✅ Đã chốt | Cookie đặt `Secure = true` và CORS mở `https://localhost:5173`. | Cấu hình Vite dev server chạy **HTTPS** tại `https://localhost:5173`. | **Chốt cấu hình Vite HTTPS (`https://localhost:5173`)**. |
| OBS-AUTH-06 | ℹ️ Thông tin | Integration tests (`RegisterAuthTest`, `LoginAuthTest`, `LogoutAuthTest`) chỉ có **1 happy path** mỗi endpoint. | Cần xác minh luồng ngoại lệ ở Phase 3. | — |

---

## 6. Bảng tra cứu lỗi backend (module Auth)

| Exception | HTTP | `detail` | Phát sinh tại |
|---|---|---|---|
| `DuplicateEmailException` | 406 | `Email is invalid or duplicate` | Đăng ký |
| `InvalidUsernameOrPasswordException` | 401 | `Invalid Username or Password` | Đăng nhập |
| Lỗi validate model (framework) | 400 | ValidationProblemDetails (`errors` theo trường) | Đăng ký, Đăng nhập (Suy luận) |
| Bất kỳ lỗi không xác định | 500 | `Unknown System Error` | Mọi endpoint |

Dẫn chứng: [GlobalExceptionHandling.cs](../../src/ApprovalWorkflow/Infrastructure/ErrorHandling/GlobalExceptionHandling.cs)
