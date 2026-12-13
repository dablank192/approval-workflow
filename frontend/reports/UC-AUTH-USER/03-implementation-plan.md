# 03 Implementation Plan — Auth & User (`UC-AUTH-USER`)

> **Gate 3 Artifact (Phase 8–9)** · Trạng thái: **APPROVED (Gate 3)** — Đã được Human Owner duyệt để triển khai Phase 10–14.
> Dựa trên:
> - [01-alignment-report.md](01-alignment-report.md) (**APPROVED Gate 1**)
> - [02-ui-design-report.md](02-ui-design-report.md) (**APPROVED Gate 2**)
> - [PRODUCT.md](../../PRODUCT.md) & [`AGENTS.md`](../../../AGENTS.md)

---

## 1. Scope

### 1.1 Included Scope
* **Use Cases**:
  * `UC-AUTH-01` — Đăng ký tài khoản (`POST /api/v1/auth/register`)
  * `UC-AUTH-02` — Đăng nhập (`POST /api/v1/auth/login`)
  * `UC-AUTH-03` — Đăng xuất (`POST /api/v1/auth/logout`)
  * `UC-USER-01` — Xem thông tin tài khoản hiện tại (`GET /api/v1/user/me`)
  * `UC-USER-02` — Tra cứu người dùng (`GET /api/v1/user/lookup`) — **chỉ tầng API Orval + TanStack Query hook + unit/integration tests** (theo quyết định Gate 1).
* **Approved Screens & Routes**:
  * `/login` (`LoginPage`)
  * `/register` (`RegisterPage`)
  * `/` (`HomePage` với `OnboardingHomeCard` bên trong `AppShell` + `AuthGuard`)
  * `/profile` (`ProfilePage` với `ProfileCard` + `LogoutButton` bên trong `AppShell` + `AuthGuard`)
* **Included Flows**:
  * Toàn bộ luồng chính, luồng thay thế (`UC-AUTH-03.A1`, `UC-USER-02.A1`) và luồng ngoại lệ (`UC-AUTH-01.E1..E3`, `UC-AUTH-02.E1..E2`, `UC-USER-01.E1..E2`, `UC-USER-02.E1..E4`) đã duyệt ở Gate 1.
  * Xử lý hết phiên `401` (`BR-AUTH-08`) và Vite HTTPS local (`https://localhost:5173`) + proxy `/api` → `https://localhost:7267`.

### 1.2 Explicitly Excluded Scope
* Mọi thay đổi trên mã nguồn backend (`src/ApprovalWorkflow/**`), DB, migrations hoặc tests backend.
* Màn hình UI cho `Workspace`, `Workflow`, `Request`, `Approval` (đang ở trạng thái `DRAFT` tại Gate 0).
* Màn hình UI độc lập cho `UC-USER-02` (`/user/lookup`) — sẽ gắn trực tiếp vào UI thêm thành viên ở `UC-WS-04`.
* Bất kỳ thư viện quản lý state toàn cục nào ngoài stack đã phê duyệt (không dùng Redux, Zustand, MobX).

---

## 2. File Plan

*(Lưu ý: Khi khởi tạo dự án Vite trong `/frontend`, giữ nguyên tuyệt đối `frontend/PRODUCT.md` và `frontend/reports/`.)*

| File / Area | Action | Purpose |
|---|---|---|
| `frontend/package.json`, `tsconfig*.json`, `index.html` | Create | Khởi tạo dự án React + TypeScript + Vite và scripts (`dev`, `build`, `test`, `test:e2e`, `api:gen`) |
| `frontend/vite.config.ts` | Create | Cấu hình HTTPS local qua `@vitejs/plugin-basic-ssl` (cổng `5173`), Tailwind CSS và proxy `/api` → `https://localhost:7267` (`secure: false`) |
| `frontend/orval.config.ts` | Create | Cấu hình Orval đọc runtime OpenAPI từ backend để sinh Fetch client + TanStack Query hooks vào `src/api/generated/` |
| `frontend/vitest.config.ts`, `frontend/playwright.config.ts` | Create | Cấu hình Vitest + React Testing Library (`jsdom`) và Playwright E2E (`ignoreHTTPSErrors: true` cho dev cert) |
| `frontend/src/index.css`, `frontend/components.json` | Create | Tokens Tailwind CSS & cấu hình shadcn/ui chuẩn `Operate` mode (lưới 4/8px, palette slate trung tính) |
| `frontend/src/api/http-client.ts` | Create | Custom Fetch mutator cho Orval: luôn gửi `credentials: 'include'`, xử lý `204`, parse `ProblemDetails` thành `ApiError` |
| `frontend/src/api/generated/**` | Generate | TypeScript DTOs & TanStack Query hooks sinh từ runtime OpenAPI (`https://localhost:7267/openapi/v1.json`) |
| `frontend/src/lib/utils.ts`, `frontend/src/lib/api-error.ts` | Create | Tiện ích `cn()` và helper map lỗi `(HTTP status, detail)` theo bảng Gate 1 |
| `frontend/src/app/providers.tsx`, `frontend/src/app/router.tsx`, `frontend/src/main.tsx` | Create | `QueryClientProvider` (cấu hình retry thông minh, xử lý `401` toàn cục), React Router & entry point |
| `frontend/src/components/ui/**` | Create | Primitives shadcn/ui cần thiết (`button`, `card`, `input`, `label`, `alert`, `dropdown-menu`, `skeleton`, `separator`) |
| `frontend/src/layouts/AuthLayout.tsx`, `frontend/src/layouts/AppShell.tsx` | Create | Bố cục thẻ căn giữa cho Auth và khung Enterprise Sidebar + Topbar cho các route đã đăng nhập |
| `frontend/src/features/auth/schemas/auth-schemas.ts` | Create | Zod schemas cho Đăng nhập & Đăng ký (validate trường bắt buộc phía client) |
| `frontend/src/features/auth/hooks/useAuthSession.ts` | Create | Hook quản lý phiên đăng nhập/đăng ký/đăng xuất và điều hướng hết phiên `401` |
| `frontend/src/features/auth/components/*` | Create | `LoginForm.tsx`, `RegisterForm.tsx`, `LogoutButton.tsx`, `AuthGuard.tsx`, `GuestGuard.tsx` |
| `frontend/src/features/auth/pages/*` | Create | `LoginPage.tsx`, `RegisterPage.tsx` |
| `frontend/src/features/user/components/*` | Create | `AccountMenu.tsx`, `OnboardingHomeCard.tsx`, `ProfileCard.tsx` |
| `frontend/src/features/user/hooks/useUserLookup.ts` | Create | Hook bao bọc Orval `UC-USER-02` (kiểm tra `WorkspaceId` + đúng 1 tiêu chí tìm kiếm, xử lý `data === null`) |
| `frontend/src/features/user/pages/*` | Create | `HomePage.tsx`, `ProfilePage.tsx` |
| `frontend/src/features/**/tests/*.test.tsx` | Create | Unit & component tests bằng Vitest + React Testing Library |
| `frontend/e2e/auth-user.spec.ts` | Create | E2E Playwright chạy trực tiếp với ASP.NET Core backend thật |

---

## 3. Component Plan

* **Page Components**:
  * `LoginPage`: Bao `AuthLayout` + `LoginForm`, nhận router state (thông báo vừa đăng ký thành công hoặc hết phiên `401`).
  * `RegisterPage`: Bao `AuthLayout` + `RegisterForm`.
  * `HomePage`: Hiển thị `OnboardingHomeCard` từ dữ liệu người dùng hiện tại.
  * `ProfilePage`: Hiển thị `ProfileCard` (kèm sao chép UUID) và thẻ Phiên đăng nhập với `LogoutButton`.
* **Layout & Guard Components**:
  * `AuthLayout`: Canvas trung tính `#F8FAFC`, logo/wordmark `Approval Workflow`, thẻ `max-w-[420px]`.
  * `AppShell`: Sidebar trái (`240px` desktop, Drawer `< 768px`) chứa khung Workspace placeholder + điều hướng (`Tổng quan`, `Hồ sơ cá nhân`), Topbar (`56px`) chứa tiêu đề trang + `AccountMenu`.
  * `AuthGuard` & `GuestGuard`: Kiểm tra phiên qua `GET /api/v1/user/me`; render AppShell Skeleton khi bootstrap, redirect `/login` khi `401`, hiển thị thẻ lỗi có `Thử lại` khi `404`/`500`.
* **Feature & Form Components**:
  * `LoginForm`, `RegisterForm`: React Hook Form + Zod, nhãn cố định phía trên, nút hiện/ẩn mật khẩu accessible, banner `role="alert"`, nút submit chống double-submit.
  * `AccountMenu`: Dropdown thông tin người dùng hiện tại + link `/profile` + `LogoutButton`.
  * `LogoutButton`: Tái sử dụng ở cả `AccountMenu` và `ProfilePage`, quản lý mutation `POST /api/v1/auth/logout`.
  * `OnboardingHomeCard`, `ProfileCard`: Trình bày dữ liệu `CurrentUserGetResult` với fallback an toàn (`?? "—"`).
* **Reusable UI Primitives (`shadcn/ui`)**:
  * `Button`, `Card`, `Input`, `Label`, `Alert`, `DropdownMenu`, `Skeleton`, `Separator`.

---

## 4. API Integration Plan

| Flow | Endpoint | Generated Client / Hook (Orval) | UI Consumer |
|---|---|---|---|
| `UC-AUTH-01` Đăng ký | `POST /api/v1/auth/register` | `useAuthRegister()` (`authRegister`) | `RegisterForm` (trên `Login` redirect khi `201`) |
| `UC-AUTH-02` Đăng nhập | `POST /api/v1/auth/login` | `useAuthLogin()` (`authLogin`) | `LoginForm` (invalidate `user/me` khi `200`) |
| `UC-AUTH-03` Đăng xuất | `POST /api/v1/auth/logout` | `usePostApiV1AuthLogout()` (`postApiV1AuthLogout`) | `LogoutButton` (trong `AccountMenu` & `ProfilePage`) |
| `UC-USER-01` User hiện tại | `GET /api/v1/user/me` | `useGetApiV1UserMe()` (`getApiV1UserMe`) | `AuthGuard`, `GuestGuard`, `AppShell`, `AccountMenu`, `HomePage`, `ProfilePage` |
| `UC-USER-02` Tra cứu user | `GET /api/v1/user/lookup` | `useGetApiV1UserLookup()` wrapped by `useUserLookup` | Chuẩn bị sẵn cho `UC-WS-04` (kiểm chứng bằng unit/integration test đợt này) |

**Cơ chế Fetch & Runtime OpenAPI**:
* Orval lấy schema trực tiếp từ `https://localhost:7267/openapi/v1.json` (tệp JSON chỉ dùng lúc codegen từ backend đang chạy, không tự chép tay DTO).
* `src/api/http-client.ts` dùng đường dẫn tương đối `/api/...` (qua Vite dev proxy tới `https://localhost:7267`, có thể override qua `VITE_API_BASE_URL`) kèm `credentials: 'include'` để cookie `access_token` hoạt động đồng bộ.

---

## 5. State Plan

Tuân thủ tuyệt đối chính sách `AGENTS.md §7`:

```text
TanStack Query  → server state (user/me query, auth mutations, user/lookup query)
React Hook Form → form state (LoginForm, RegisterForm)
React local state → local UI state (show/hide password, mobile drawer open, copied badge timer)
React Router    → navigation state (routes, redirect `from` path, post-register / session-expired flags)
```

* **Không sử dụng** Redux, Zustand, MobX hay Context giả làm store server state.
* Khi gặp `401` ở bất kỳ truy vấn/mutation nào (trừ `POST /api/v1/auth/login`), `QueryCache` / `MutationCache` `onError` + `AuthGuard` dọn `queryClient.clear()` và điều hướng về `/login` kèm state `{ sessionExpired: true }` (chỉ bật cờ `sessionExpired` nếu trước đó phiên đã từng đăng nhập thành công hoặc người dùng đang thao tác trong app).

---

## 6. Validation and Error Mapping Plan

### 6.1 Client Structural Validation (React Hook Form + Zod)
* Chỉ kiểm tra ràng buộc cấu trúc khớp hợp đồng OpenAPI / BA:
  * **Login**: `email` không rỗng (`trim().min(1)`), `password` không rỗng (`min(1)`). Nếu thiếu cả hai/một trường → thông báo hoặc lỗi inline trường tương ứng (*"Vui lòng nhập email."*, *"Vui lòng nhập mật khẩu."*).
  * **Register**: `displayName`, `email`, `password` không rỗng. *(Không tự ý bịa validation regex email hay min password length mà backend chưa enforce — tuân thủ `AGENTS.md §13` & Gate 0 `OBS-AUTH-02`.)*
  * **UserLookup hook**: Bắt buộc `workspaceId` hợp lệ (không `Guid.Empty`) và chỉ 1 trong 2 (`userId` hoặc `userEmail`) trước khi kích hoạt query.

### 6.2 Backend Error Mapping (`(HTTP status, detail)` → BA Message)
* Helper `mapAuthUserError(endpointKey, error: ApiError)` chuẩn hóa theo bảng đã duyệt ở Gate 1 (`01-alignment-report.md §4`):
  * `register`:
    * `406` (`Email is invalid or duplicate`) → *"Email này đã được sử dụng. Vui lòng dùng email khác."*
    * `400` (`ValidationProblemDetails`) → *"Vui lòng nhập đầy đủ tên hiển thị, email và mật khẩu."*
    * `500` / khác → *"Không thể đăng ký tài khoản lúc này. Vui lòng thử lại sau."*
  * `login`:
    * `401` (`Invalid Username or Password`) → *"Email hoặc mật khẩu không chính xác."*
    * `400` (`ValidationProblemDetails`) → *"Vui lòng nhập email và mật khẩu."*
    * `500` / khác → *"Đã xảy ra lỗi hệ thống. Vui lòng thử lại sau."*
  * `userMe`:
    * `404` (`User Not Found`) → *"Không tìm thấy thông tin tài khoản. Vui lòng đăng nhập lại."*
    * `401` → Chuyển `/login` (*"Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."* nếu đang trong phiên).
  * `userLookup`:
    * `403` (`Invalid User Lookup`) → *"Vui lòng nhập đúng một thông tin tìm kiếm (Email hoặc User ID)."*
    * `404` (`Workspace not found`) → *"Không tìm thấy không gian làm việc."*
    * `400` (`User not belong in the Workspace`) → *"Bạn không có quyền tra cứu thành viên trong không gian làm việc này."*
    * `401` → Phiên hết hạn (`401`).

---

## 7. Test Plan

### 7.1 Unit & Component Tests (Vitest + React Testing Library)
* **Unit tests (`api-error.test.ts`, `http-client.test.ts`, `useUserLookup.test.tsx`)**:
  * Parse `ProblemDetails` & `ValidationProblemDetails` từ response lỗi, xử lý `204 No Content`.
  * Map đúng toàn bộ error cases cho `register`, `login`, `userMe`, `userLookup`.
  * `useUserLookup`: gọi đúng params (`WorkspaceId`, `UserEmail` hoặc `UserId`), xử lý `data === null` (`UC-USER-02.A1`), không fire khi thiếu `WorkspaceId` hoặc có cả 2 tiêu chí, map đủ `403`/`404`/`400`/`401` (`UC-USER-02.E1..E4`).
* **Component tests (`RegisterForm.test.tsx`, `LoginForm.test.tsx`, `AuthGuard.test.tsx`, `ProfilePage.test.tsx`)**:
  * *Main flows*: điền form và submit hợp lệ, disable nút khi `isPending`, điều hướng đúng sau thành công (`/register` → `/login` có banner, `/login` → `/`).
  * *Alternative flows*: `LogoutButton` gọi `POST /api/v1/auth/logout`, dọn cache và về `/login`; `ProfilePage` xử lý fallback khi field nullable & nút sao chép ID.
  * *Exception flows*: client validation khi để trống trường; render chính xác câu thông báo Tiếng Việt cho `406` (Register), `401` (Login), `404`/`500` + `Thử lại` (AuthGuard), banner hết phiên `401`.

### 7.2 Real Backend Integration & E2E Tests (Playwright)
* Chạy đối diện ASP.NET Core backend thật (`https://localhost:7267`) + PostgreSQL thật + Vite HTTPS (`https://localhost:5173`):
  * **E2E-01 (`UC-AUTH-01` Main + E1)**: Đăng ký tài khoản mới (email ngẫu nhiên theo timestamp) → điều hướng sang `/login` kèm banner thành công → đăng ký lại cùng email → thấy lỗi `406` Tiếng Việt.
  * **E2E-02 (`UC-AUTH-02` E1 + Main + `UC-USER-01` Main)**: Đăng nhập sai mật khẩu → thấy lỗi `401` Tiếng Việt tại `/login` → đăng nhập đúng → vào `/` thấy tên người dùng (`OnboardingHomeCard`) → mở `/profile` thấy đúng `displayName`, `email`, `id` từ backend thật (F5 reload vẫn giữ phiên qua cookie `HttpOnly`).
  * **E2E-03 (`UC-AUTH-03` Main + `AuthGuard` 401)**: Bấm `Đăng xuất` trên `AccountMenu` → quay về `/login` → truy cập trực tiếp `/profile` bị chặn chuyển về `/login`.
  * **E2E-04 (`UC-USER-02` API integration)**: Kiểm chứng thực tế gọi `/api/v1/user/lookup` với phiên đã đăng nhập (Owner workspace hoặc test API qua browser context/fetch) cho case `200` tìm thấy / `data: null` / `403` / `404` nếu thiết lập dữ liệu phù hợp, hoặc ghi rõ điều kiện precondition nếu cần dữ liệu workspace.

---

## 8. Implementation Sequence

1. **Khởi tạo nền tảng `/frontend`**: Tạo `package.json`, TypeScript config, Vite HTTPS (`@vitejs/plugin-basic-ssl` + proxy `/api`), Tailwind CSS và cấu trúc shadcn/ui (bảo toàn `PRODUCT.md` & `reports/`).
2. **Tạo API Client từ Runtime OpenAPI**: Khởi chạy backend lấy OpenAPI runtime → cấu hình `orval.config.ts` → viết `src/api/http-client.ts` → chạy Orval sinh `src/api/generated/`.
3. **Xây dựng lớp nền (Core Foundation)**: `src/lib/api-error.ts`, `src/app/providers.tsx` (QueryClient + global `401`), `src/components/ui/*`, `AuthLayout`, `AppShell`.
4. **Hiện thực cụm `Auth` & `User`**: `auth-schemas.ts`, `useAuthSession.ts`, `AuthGuard`, `GuestGuard`, `LoginForm`/`LoginPage`, `RegisterForm`/`RegisterPage`, `LogoutButton`, `AccountMenu`, `OnboardingHomeCard`/`HomePage`, `ProfileCard`/`ProfilePage`, `useUserLookup.ts`.
5. **Áp dụng Impeccable Craft Floor (`craft-floor.md`) & `/impeccable harden`, `/impeccable animate`**: Chuẩn hóa lưới 4/8px, contrast WCAG AA, truncation tên/email dài, disabled state chống double submit, chuyển động nhẹ dropdown/drawer (150–200ms, `prefers-reduced-motion`).
6. **Kiểm thử tự động (Phase 12)**: Chạy `tsc --noEmit`, `vite build`, và toàn bộ unit/component tests (Vitest + RTL).
7. **Kiểm thử tích hợp & Impeccable Quality Pass (Phase 13)**: Chạy backend thật + frontend thật, chạy Playwright E2E, kiểm tra trực tiếp trên trình duyệt (desktop & mobile), chạy `impeccable detect` + `/impeccable critique`, `audit`, `polish`.
8. **Xuất báo cáo nghiệm thu (Phase 14)**: Viết `/frontend/reports/UC-AUTH-USER/04-implementation-test-report.md` kèm ma trận test cases thực tế đã chạy.

---

> **Trạng thái Gate 3**: **DỪNG CHỜ DUYỆT**. Chưa khởi tạo code hay cài đặt package cho đến khi Human Owner xác nhận phê duyệt kế hoạch này.
