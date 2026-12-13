# 01 Alignment Report — Auth & User (`UC-AUTH-USER`)

> **Gate 1 Artifact (Phase 1–5)** · Trạng thái: **APPROVED (Gate 1)** — Đã duyệt phạm vi (`UC-USER-02` chuẩn bị API/hook Orval + test, chưa dựng UI riêng) và Vite HTTPS local (`@vitejs/plugin-basic-ssl`).
> Nguồn đối chiếu:
> - **BA (Approved Gate 0)**: [BR-AUTH-auth.md](../../../docs/business-rules/BR-AUTH-auth.md), [BR-USER-user.md](../../../docs/business-rules/BR-USER-user.md), [UC-AUTH-01](../../../docs/use-cases/UC-AUTH-01-dang-ky-tai-khoan.md), [UC-AUTH-02](../../../docs/use-cases/UC-AUTH-02-dang-nhap.md), [UC-AUTH-03](../../../docs/use-cases/UC-AUTH-03-dang-xuat.md), [UC-USER-01](../../../docs/use-cases/UC-USER-01-xem-thong-tin-tai-khoan-hien-tai.md), [UC-USER-02](../../../docs/use-cases/UC-USER-02-tra-cuu-nguoi-dung.md)
> - **Runtime OpenAPI**: OpenAPI `3.1.1` lấy trực tiếp từ backend đang chạy tại `https://localhost:7267/openapi/v1.json`
> - **Backend (Read-Only)**: `src/ApprovalWorkflow/Feature/Auth/*`, `src/ApprovalWorkflow/Feature/User/*`, `Program.cs`, `JwtGenerator.cs`, `PasswordHasher.cs`, `GlobalExceptionHandling.cs`

---

## 1. Scope

| Hạng mục | Chi tiết |
|---|---|
| **Use Cases** | • `UC-AUTH-01`: Đăng ký tài khoản<br>• `UC-AUTH-02`: Đăng nhập<br>• `UC-AUTH-03`: Đăng xuất<br>• `UC-USER-01`: Xem thông tin tài khoản hiện tại<br>• `UC-USER-02`: Tra cứu người dùng (theo `WorkspaceId` + `UserEmail` / `UserId`) |
| **Business Rules** | [BR-AUTH-auth.md](../../../docs/business-rules/BR-AUTH-auth.md) (`BR-AUTH-01..08, 10..12`), [BR-USER-user.md](../../../docs/business-rules/BR-USER-user.md) (`BR-USER-01..06, 10..12`) |
| **Backend Modules** | `Feature/Auth`, `Feature/User`, `Infrastructure/Authentication`, `Infrastructure/ErrorHandling` |
| **Backend Endpoints** | • `POST /api/v1/auth/register` (`AuthRegister`)<br>• `POST /api/v1/auth/login` (`AuthLogin`)<br>• `POST /api/v1/auth/logout`<br>• `GET /api/v1/user/me`<br>• `GET /api/v1/user/lookup` |

---

## 2. Derived Frontend Requirements (Phase 2)

| Use Case | Màn hình / Vùng giao diện | Route đề xuất | Thành phần & Trường chính | Trạng thái UI bắt buộc |
|---|---|---|---|---|
| **UC-AUTH-01** | Trang Đăng ký | `/register` | Form: `displayName`, `email`, `password` · Nút Submit · Link sang `/login` | Initial, Client validation (required), Submitting (disabled button + spinner), Success (thông báo & chuyển `/login`), Business error (`406`), Technical error (`400`/`500`) |
| **UC-AUTH-02** | Trang Đăng nhập | `/login` | Form: `email`, `password` · Nút Submit · Link sang `/register` | Initial, Client validation (required), Submitting (disabled button + spinner), Success (invalidate/fetch `/user/me` & vào app), Business error (`401`), Technical error (`400`/`500`) |
| **UC-AUTH-03** | Hành động Đăng xuất (trên App Shell / Header / Account Menu) | Mọi route cần đăng nhập | Nút/Menu item "Đăng xuất" | Idle, Submitting (disabled), Success (xóa query cache & chuyển `/login`), Technical error (`500`) |
| **UC-USER-01** | Session bootstrap (`AuthGuard`) & Trang/Panel Hồ sơ cá nhân | `/profile` + App Shell | Hiển thị `displayName`, `email`, `id` từ `GET /api/v1/user/me` | Loading (skeleton khi kiểm tra phiên), Loaded, `401` (về `/login`), Error (`404`/`500` + retry/về `/login`) |
| **UC-USER-02** | Hook/API + Component tra cứu thành viên (phục vụ màn Thêm thành viên khi vào `UC-WS-04`) | *(Phạm vi workspace — xem Open Questions #1)* | Input `workspaceId` (context), chọn tiêu chí `userEmail` hoặc `userId` | Initial, Searching/Loading, Found (`isWorkspaceMember` badge), Not Found (`data === null`), Business/Permission error (`403`/`404`/`400`/`401`), Technical error (`500`) |

---

## 3. Three-Way Mapping Matrix (`BA ↔ OpenAPI ↔ Backend`)

### 3.1 UC-AUTH-01 — Đăng ký tài khoản

| Flow ID | BA Expectation | OpenAPI / Endpoint | Backend Implementation | Error Identifier | Expected FE Behavior | Alignment Status | Notes |
|---|---|---|---|---|---|---|---|
| `UC-AUTH-01.Main` | Nhập `displayName`, `email`, `password` → chuẩn hóa email, kiểm tra trùng, băm mật khẩu, trả `userId` (`201`). Không tự đăng nhập. | `POST /api/v1/auth/register` (`operationId: AuthRegister`) · Body: `AuthRegisterCommand` (`displayName`, `email`, `password` required) · `201`: `ApiResponseOfAuthRegisterResult` | [`AuthRegister.cs#L26-L75`](../../../src/ApprovalWorkflow/Feature/Auth/Register/AuthRegister.cs#L26-L75) · Chuẩn hóa email, check duplicate, hash password, trả `201 ApiResponse<AuthRegisterResult>` | — | Disable nút khi gửi; nhận `201` → báo tạo tài khoản thành công và điều hướng sang `/login`. | **ALIGNED** | Test chỉ cover happy path (`RegisterAuthTest`). |
| `UC-AUTH-01.E1` | Email sau chuẩn hóa đã tồn tại → lỗi. | Không khai báo `406` trong OpenAPI. | [`AuthRegister.cs#L58-L60`](../../../src/ApprovalWorkflow/Feature/Auth/Register/AuthRegister.cs#L58-L60) ném `DuplicateEmailException` → [`GlobalExceptionHandling.cs#L136-L139`](../../../src/ApprovalWorkflow/Infrastructure/ErrorHandling/GlobalExceptionHandling.cs#L136-L139) | `(406, "Email is invalid or duplicate")` | Giữ dữ liệu form; hiển thị: *"Email này đã được sử dụng. Vui lòng dùng email khác."* | **ALIGNED** *(Gate 0 chốt map 406)* | OpenAPI thiếu response `406` (xem Gap #1). |
| `UC-AUTH-01.E2` | Thiếu `displayName`, `email` hoặc `password`. | `required: ["displayName", "email", "password"]` trong `AuthRegisterCommand` (không có `minLength`). | ASP.NET Core model binding / validation tự động trả `400 ValidationProblemDetails` *(Suy luận)*. | `(400, ValidationProblemDetails)` | Validate required ở client (Zod); nếu server trả `400` thì hiển thị: *"Vui lòng nhập đầy đủ tên hiển thị, email và mật khẩu."* | **ALIGNED** *(Suy luận — xác minh thêm runtime)* | Chưa kiểm chứng runtime body `400` cho empty string vs null. |
| `UC-AUTH-01.E3` | `displayName` > 200 hoặc `email` > 255 ký tự. | OpenAPI không khai báo `maxLength`. | DB [`UserConfig.cs#L15-L20`](../../../src/ApprovalWorkflow/Infrastructure/Persistence/Configuration/UserConfig.cs#L15-L20) giới hạn 255/200 → văng DbUpdateException → `500`. | `(500, "Unknown System Error")` | Không tự thêm rule nghiệp vụ ẩn (Gate 0 chốt giữ nguyên BE); nếu gặp `500` hiển thị: *"Không thể đăng ký tài khoản lúc này. Vui lòng thử lại sau."* | **ALIGNED** *(Gate 0 chốt `OBS-AUTH-02`)* | — |

### 3.2 UC-AUTH-02 — Đăng nhập

| Flow ID | BA Expectation | OpenAPI / Endpoint | Backend Implementation | Error Identifier | Expected FE Behavior | Alignment Status | Notes |
|---|---|---|---|---|---|---|---|
| `UC-AUTH-02.Main` | Nhập `email`, `password` → cấp JWT 30 phút qua cookie `access_token` (`HttpOnly`, `Secure`, `SameSite=Lax`), trả `userId`. | `POST /api/v1/auth/login` (`operationId: AuthLogin`) · Body: `AuthLoginCommand` (`email`, `password` required) · `200`: `ApiResponseOfAuthLoginResult` | [`AuthLogin.cs#L26-L77`](../../../src/ApprovalWorkflow/Feature/Auth/Login/AuthLogin.cs#L26-L77) · Chuẩn hóa email, verify hash, append cookie `access_token`, trả `200`. | — | Gửi request kèm `credentials: 'include'` trên HTTPS (`https://localhost:5173`); thành công → fetch `/user/me` và chuyển vào app. | **ALIGNED** | `Set-Cookie` không hiện trong OpenAPI (xem Gap #2). |
| `UC-AUTH-02.E1` | Sai email hoặc sai mật khẩu → cùng 1 lỗi chung. | Không khai báo `401` trong OpenAPI. | [`AuthLogin.cs#L67,L74`](../../../src/ApprovalWorkflow/Feature/Auth/Login/AuthLogin.cs#L67-L74) ném `InvalidUsernameOrPasswordException` → `401`. | `(401, "Invalid Username or Password")` | Giữ email, xóa hoặc giữ password tùy UX an toàn; hiển thị: *"Email hoặc mật khẩu không chính xác."* (chú ý phân biệt `401` tại `/login` với `401` hết phiên ở API khác). | **ALIGNED** | — |
| `UC-AUTH-02.E2` | Thiếu `email` hoặc `password`. | `required: ["email", "password"]` trong `AuthLoginCommand`. | ASP.NET Core validation → `400 ValidationProblemDetails` *(Suy luận)*. | `(400, ValidationProblemDetails)` | Validate required ở client (Zod); fallback `400`: *"Vui lòng nhập email và mật khẩu."* | **ALIGNED** | — |

### 3.3 UC-AUTH-03 — Đăng xuất

| Flow ID | BA Expectation | OpenAPI / Endpoint | Backend Implementation | Error Identifier | Expected FE Behavior | Alignment Status | Notes |
|---|---|---|---|---|---|---|---|
| `UC-AUTH-03.Main` | Xóa cookie `access_token` (`Path=/`, `HttpOnly`, `Secure`, `SameSite=Lax`), trả `204`. | `POST /api/v1/auth/logout` (không có `operationId`) · Không body · `204 No Content`. | [`AuthLogout.cs#L14-L30`](../../../src/ApprovalWorkflow/Feature/Auth/Logout/AuthLogout.cs#L14-L30) · `Response.Cookies.Delete("access_token", ...)`, trả `204`. | — | Gửi kèm `credentials: 'include'`; thành công → xóa cache TanStack Query và điều hướng về `/login`. | **ALIGNED** | Thiếu `operationId` trong OpenAPI (Gap #3). |
| `UC-AUTH-03.A1` | Gọi khi chưa đăng nhập / hết hạn → vẫn `204`. | `AuthLogout` không có `[Authorize]`. | Không có `[Authorize]` trên [`AuthApi.cs`](../../../src/ApprovalWorkflow/Feature/Auth/AuthApi.cs). | — | Vẫn xóa sạch cache local và chuyển về `/login`. | **ALIGNED** | Xác minh trong `LogoutAuthTest`. |

### 3.4 UC-USER-01 — Xem thông tin tài khoản hiện tại

| Flow ID | BA Expectation | OpenAPI / Endpoint | Backend Implementation | Error Identifier | Expected FE Behavior | Alignment Status | Notes |
|---|---|---|---|---|---|---|---|
| `UC-USER-01.Main` | Lấy `id`, `email`, `displayName` của user hiện tại từ claim `sub` trong cookie. | `GET /api/v1/user/me` (không có `operationId`) · `200`: `ApiResponseOfCurrentUserGetResult` | [`CurrentUserGet.cs#L28-L68`](../../../src/ApprovalWorkflow/Feature/User/GetCurrentUser/CurrentUserGet.cs#L28-L68) · `[Authorize]` qua `UserApi`, đọc `User.GetCurrentUserId()`. | — | Fetch khi khởi động app / mở trang hồ sơ; hiển thị thông tin user (guard optional chaining vì OpenAPI đánh dấu field nullable — Gap #5). | **ALIGNED** | `CurrentUserGetResult` khai báo nullable trong OpenAPI dù DB non-null. |
| `UC-USER-01.E1` | Không tìm thấy user ứng với `userId` trong token. | Không khai báo `404` trong OpenAPI. | [`CurrentUserGet.cs#L57-L59`](../../../src/ApprovalWorkflow/Feature/User/GetCurrentUser/CurrentUserGet.cs#L57-L59) ném `UserNotFoundException` → `404`. | `(404, "User Not Found")` | Hiển thị: *"Không tìm thấy thông tin tài khoản. Vui lòng đăng nhập lại."* và cung cấp thao tác đăng xuất / về `/login`. | **ALIGNED** | — |
| `UC-USER-01.E2` | Chưa đăng nhập / hết phiên 30 phút (`BR-AUTH-08`). | Không khai báo `401` / `securitySchemes` trong OpenAPI. | Middleware JWT / `ClaimsPrincipalExtension` (`UnauthorizedAccessException`) → `401`. | `(401, *)` | Xóa cache phiên, thông báo (khi đang trong phiên): *"Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."* và chuyển `/login`. | **ALIGNED** | — |

### 3.5 UC-USER-02 — Tra cứu người dùng

| Flow ID | BA Expectation | OpenAPI / Endpoint | Backend Implementation | Error Identifier | Expected FE Behavior | Alignment Status | Notes |
|---|---|---|---|---|---|---|---|
| `UC-USER-02.Main` | `Owner`/`Admin` Active nhập `workspaceId` + đúng 1 tiêu chí (`userEmail` hoặc `userId`) → trả `userId`, `displayName`, `email`, `isWorkspaceMember`. | `GET /api/v1/user/lookup` (không có `operationId`) · Query: `WorkspaceId`, `UserId`, `UserEmail` · `200`: `ApiResponseOfUserGetResult` | [`UserGet.cs#L40-L119`](../../../src/ApprovalWorkflow/Feature/User/GetUser/UserGet.cs#L40-L119) · Kiểm tra 1 tiêu chí, kiểm tra workspace, kiểm tra `Owner`/`Admin` Active, tìm user & `isWorkspaceMember`. | — | Luôn truyền `WorkspaceId` và đúng 1 trong 2 (`UserEmail` hoặc `UserId`); hiển thị kết quả và badge `isWorkspaceMember`. | **ALIGNED** | `WorkspaceId` không có `required: true` trong OpenAPI (Gap #4). |
| `UC-USER-02.A1` | Không tìm thấy tài khoản → trả `200` với `data = null`. | `ApiResponseOfUserGetResult.data` là `oneOf: [null, UserGetResult]`. | [`UserGet.cs#L103`](../../../src/ApprovalWorkflow/Feature/User/GetUser/UserGet.cs#L103) `if (validUser is null) return null;`. | — | Xử lý `response.data === null`: hiển thị trạng thái rỗng *"Không tìm thấy người dùng phù hợp"*. | **ALIGNED** | **Runtime OpenAPI đã emit đúng `null` union** (`OBS-USER-03` được xác nhận an toàn tự nhiên). |
| `UC-USER-02.E1` | `userId == Guid.Empty` hoặc nhập cả 2 / thiếu cả 2 tiêu chí. | Không khai báo `403` trong OpenAPI. | [`UserGet.cs#L71-L77`](../../../src/ApprovalWorkflow/Feature/User/GetUser/UserGet.cs#L71-L77) ném `InvalidUserLookupException` → `403`. | `(403, "Invalid User Lookup")` | Validate ở client bắt buộc chọn 1 tiêu chí; nếu nhận `403` hiển thị: *"Vui lòng nhập đúng một thông tin tìm kiếm (Email hoặc User ID)."* | **ALIGNED** *(Gate 0 chốt `OBS-USER-01`)* | — |
| `UC-USER-02.E2` | Workspace không tồn tại. | Không khai báo `404` trong OpenAPI. | [`UserGet.cs#L83-L85`](../../../src/ApprovalWorkflow/Feature/User/GetUser/UserGet.cs#L83-L85) ném `WorkspaceNotFoundException` → `404`. | `(404, "Workspace not found")` | Hiển thị: *"Không tìm thấy không gian làm việc."* | **ALIGNED** | — |
| `UC-USER-02.E3` | Không phải thành viên Active, hoặc chỉ có role `Member`. | Không khai báo `400` trong OpenAPI. | [`UserGet.cs#L94-L96`](../../../src/ApprovalWorkflow/Feature/User/GetUser/UserGet.cs#L94-L96) ném `UserNotInWorkspaceException` → `400`. | `(400, "User not belong in the Workspace")` | UI chỉ cho `Owner`/`Admin` mở tra cứu; nếu API trả `400` hiển thị: *"Bạn không có quyền tra cứu thành viên trong không gian làm việc này."* | **ALIGNED** *(Gate 0 chốt `OBS-USER-02`)* | — |
| `UC-USER-02.E4` | Chưa đăng nhập / hết phiên. | Không khai báo `401` trong OpenAPI. | Middleware JWT / `ClaimsPrincipalExtension` → `401`. | `(401, *)` | Xóa phiên, hiển thị *"Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."* và chuyển `/login`. | **ALIGNED** | — |

---

## 4. Error Mapping (Theo quyết định Gate 0: `(HTTP status, detail)`)

> Theo quyết định tại Gate 0 (`OBS-AUTH-01`), cụm **Auth + User** ánh xạ theo cặp `(HTTP status, ProblemDetails.detail)` thông qua helper parser chuẩn dùng chung (không rẽ nhánh tùy tiện theo string nội bộ exception).

| Endpoint | HTTP | `ProblemDetails.detail` | BA Condition | Expected FE Message / Behavior |
|---|---|---|---|---|
| `POST /api/v1/auth/register` | `406` | `"Email is invalid or duplicate"` | Email đã tồn tại (`UC-AUTH-01.E1`) | *"Email này đã được sử dụng. Vui lòng dùng email khác."* |
| `POST /api/v1/auth/register` | `400` | `ValidationProblemDetails` (`errors`) | Thiếu trường bắt buộc (`UC-AUTH-01.E2`) | *"Vui lòng nhập đầy đủ tên hiển thị, email và mật khẩu."* |
| `POST /api/v1/auth/register` | `500` | `"Unknown System Error"` | Quá độ dài DB 200/255 hoặc lỗi hệ thống (`UC-AUTH-01.E3`) | *"Không thể đăng ký tài khoản lúc này. Vui lòng thử lại sau."* |
| `POST /api/v1/auth/login` | `401` | `"Invalid Username or Password"` | Sai email hoặc mật khẩu (`UC-AUTH-02.E1`) | *"Email hoặc mật khẩu không chính xác."* (ở tại `/login`, không redirect) |
| `POST /api/v1/auth/login` | `400` | `ValidationProblemDetails` (`errors`) | Thiếu email hoặc mật khẩu (`UC-AUTH-02.E2`) | *"Vui lòng nhập email và mật khẩu."* |
| `GET /api/v1/user/me` | `404` | `"User Not Found"` | Không tìm thấy user theo `sub` (`UC-USER-01.E1`) | *"Không tìm thấy thông tin tài khoản. Vui lòng đăng nhập lại."* |
| `GET /api/v1/user/lookup` | `403` | `"Invalid User Lookup"` | Sai điều kiện tìm kiếm (`UC-USER-02.E1`) | *"Vui lòng nhập đúng một thông tin tìm kiếm (Email hoặc User ID)."* |
| `GET /api/v1/user/lookup` | `404` | `"Workspace not found"` | Workspace không tồn tại (`UC-USER-02.E2`) | *"Không tìm thấy không gian làm việc."* |
| `GET /api/v1/user/lookup` | `400` | `"User not belong in the Workspace"` | Không phải Owner/Admin Active (`UC-USER-02.E3`) | *"Bạn không có quyền tra cứu thành viên trong không gian làm việc này."* |
| Mọi endpoint cần auth (`/user/*`, ...) | `401` | `"User's Unauthorized"` hoặc empty body từ JWT middleware | Chưa đăng nhập / hết phiên 30 phút (`BR-AUTH-08`) | Xóa cache phiên; hiển thị *"Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."* và chuyển `/login`. |
| Mọi endpoint | `500` / Network | `"Unknown System Error"` hoặc lỗi mạng | Lỗi kỹ thuật ngoài dự kiến | Thông báo lỗi kỹ thuật chung + cho phép thử lại. |

---

## 5. Contract Gaps (Quan sát từ Runtime OpenAPI `3.1.1`)

| # | Loại Gap | Chi tiết quan sát được trong Runtime OpenAPI | Ảnh hưởng & Cách xử lý phía Frontend | Có Block không? |
|---|---|---|---|---|
| **G1** | Missing Error Responses & `ProblemDetails` Schema | OpenAPI chỉ khai báo `200`/`201`/`204`, không khai báo `400`, `401`, `403`, `404`, `406`, `500` hay schema `ProblemDetails`. | Dùng custom mutator cho Orval để chuẩn hóa lỗi HTTP sang kiểu `ApiError { status, detail, errors? }` và map theo bảng mục 4. | **Không** (đã chốt ở Gate 0 `OBS-AUTH-01`). |
| **G2** | Missing Cookie `securitySchemes` | `UserApi` yêu cầu cookie `access_token` và `Program.cs` bật CORS `AllowCredentials` cho `https://localhost:5173`, nhưng OpenAPI không khai báo `securitySchemes`. | Custom `fetch` mutator luôn đặt `credentials: 'include'`; Vite dev server chạy HTTPS `https://localhost:5173`. | **Không** (đã chốt ở Gate 0 `OBS-AUTH-05`). |
| **G3** | Missing `operationId` | `POST /api/v1/auth/logout`, `GET /api/v1/user/me`, `GET /api/v1/user/lookup` không có `operationId` (chỉ `AuthLogin` và `AuthRegister` có). | Orval sẽ tự sinh tên hàm theo HTTP method + path (vd `postApiV1AuthLogout`, `getApiV1UserMe`, `getApiV1UserLookup`); vẫn dùng bình thường. | **Không**. |
| **G4** | Query Param `WorkspaceId` thiếu `required: true` & tên PascalCase | `GET /api/v1/user/lookup` khai báo `WorkspaceId`, `UserId`, `UserEmail` (PascalCase) và `WorkspaceId` không có `required: true` (nếu thiếu ASP.NET bind `Guid.Empty` → `404`). | Hook/form frontend luôn kiểm tra và truyền `WorkspaceId` hợp lệ trước khi gọi `/api/v1/user/lookup`. | **Không**. |
| **G5** | Nullability trong `CurrentUserGetResult` | OpenAPI khai báo `id`, `email`, `displayName` của `CurrentUserGetResult` có kiểu `["null", "string"]` (dù handler lấy từ `User` non-null). | Frontend dùng fallback an toàn (`?? ""` hoặc `?? "Người dùng"`) khi render hồ sơ. | **Không**. |
| **G6** | `AuthRegisterCommand` thiếu `maxLength` | OpenAPI chỉ ghi `type: "string"` cho `displayName`, `email`, `password` (DB giới hạn 200/255). | Xử lý theo `OBS-AUTH-02` đã chốt (không tự bịa rule; lỗi 500 map thông báo `E3`). | **Không**. |

*(Ghi chú tích cực: `ApiResponseOfUserGetResult.data` được runtime OpenAPI phát ra đúng dạng `oneOf: [{ type: "null" }, { $ref: "#/components/schemas/UserGetResult" }]`, khớp 100% với hành vi `return null` của `UserGet.cs`.)*

---

## 6. Open Questions (Cần xác nhận ở Gate 1)

1. **Phạm vi màn hình cho `UC-USER-02` (`GET /api/v1/user/lookup`) trong đợt triển khai đầu**:
   - `UC-USER-02` bắt buộc truyền `workspaceId` của một workspace đang tồn tại và chỉ dành cho `Owner`/`Admin`, tức ngữ cảnh sử dụng thực tế nằm ở màn hình **Thêm thành viên vào Workspace (`UC-WS-04`)**.
   - **Đề xuất**: Ở cụm `Auth + User` đợt này, chúng ta thiết kế & triển khai UI hoàn chỉnh cho:
     - `/login` (`UC-AUTH-02`)
     - `/register` (`UC-AUTH-01`)
     - App Shell + Protected Route Guard + Menu tài khoản / Đăng xuất (`UC-USER-01` + `UC-AUTH-03`)
     - Trang Hồ sơ cá nhân `/profile` (`UC-USER-01`)
     - Còn `UC-USER-02` (`GET /api/v1/user/lookup`) được sinh client Orval, viết TanStack Query hook + unit/integration test sẵn sàng để gắn trực tiếp vào UI của `UC-WS-04` khi mở khóa module `Workspace`.
   - Bạn xác nhận đồng ý phương án phạm vi màn hình này (hay muốn dựng thêm một widget/playground tra cứu riêng)?

2. **Xác nhận chứng chỉ HTTPS local khi chạy Vite (`https://localhost:5173`)**:
   - Do backend bật `Secure = true` cho cookie `access_token` và CORS chỉ cho phép `https://localhost:5173`, Vite dev server cần bật HTTPS (ví dụ dùng `@vitejs/plugin-basic-ssl` hoặc cert local) và backend cần chạy profile `https` (`https://localhost:7267`).
   - Có ràng buộc gì đặc biệt về việc chọn `vite-plugin-basic-ssl` (self-signed dev cert) khi chạy E2E trên trình duyệt không?

---

## 7. Proposed Mapping & Readiness Conclusion

- **Tổng trạng thái alignment**: **ALIGNED (0 flow bị BLOCKED)** cho toàn bộ 5 use cases (`UC-AUTH-01`, `UC-AUTH-02`, `UC-AUTH-03`, `UC-USER-01`, `UC-USER-02`).
- **Kiến trúc tích hợp đề xuất cho Phase 8–10**:
  - Chạy backend lấy runtime OpenAPI từ `https://localhost:7267/openapi/v1.json` → cấu hình **Orval** sinh TypeScript types + TanStack Query hooks + Fetch client dùng custom mutator (`credentials: 'include'`).
  - Mọi response lỗi HTTP đi qua parser thống nhất trích xuất `(status, detail, errors)` → ánh xạ sang thông báo tiếng Việt đã được duyệt tại Bảng Mục 4.
  - Bất kỳ request cần xác thực nào nhận `401` (trừ `/api/v1/auth/login`) đều dọn cache phiên (`queryClient.clear()` / reset `me` query) và điều hướng về `/login` theo `BR-AUTH-08`.
- **Trạng thái Gate 1**: **Sẵn sàng chờ Human Owner phê duyệt** để chuyển sang **Phase 6–7 (UI Design với Impeccable)**.
