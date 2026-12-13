# Implementation & Test Report — Cụm Auth + User

## 1. Implementation Summary

Đã hoàn thành thiết kế, triển khai và kiểm thử toàn bộ cụm nghiệp vụ **Auth + User** (`UC-AUTH-01`, `UC-AUTH-02`, `UC-AUTH-03`, `UC-USER-01`, và lớp API/hook + kiểm thử cho `UC-USER-02`) dựa trên nguồn sự thật từ `docs/use-cases/`, `docs/business-rules/`, runtime OpenAPI (`https://localhost:7267/openapi/v1.json`) và các báo cáo đã được phê duyệt ở Gate 0–3:

- [Alignment Report](01-alignment-report.md)
- [UI Design Report](02-ui-design-report.md)
- [Implementation Plan](03-implementation-plan.md)
- [Product Specification](../../PRODUCT.md)
- [Design System](../../DESIGN.md)

### Các phần đã triển khai

1. **Hạ tầng Frontend & Orval OpenAPI Client**:
   - Khởi tạo ứng dụng React 19 + TypeScript + Vite 7 + Tailwind CSS v4 tại `frontend/` với HTTPS local (`@vitejs/plugin-basic-ssl` trên `https://localhost:5173`) và proxy `/api` -> `https://localhost:7267` (`secure: false`) để cookie `HttpOnly; Secure; SameSite=Lax` của ASP.NET Core hoạt động đồng bộ trong trình duyệt.
   - Cấu hình `orval.config.ts` sinh tự động TypeScript DTO và TanStack Query v5 hooks tại `frontend/src/api/generated/**` từ runtime OpenAPI của backend đang chạy, dùng custom mutator `src/api/http-client.ts` (`credentials: 'include'`).
   - Xây dựng `src/lib/api-error.ts` (`ApiError`, `parseApiErrorResponse`, `mapAuthUserError`) ánh xạ theo `(HTTP status, detail)` sang thông báo tiếng Việt chuẩn BA cho từng use case (`register`, `login`, `logout`, `userMe`, `userLookup`).
2. **Design System & Shared UI Primitives**:
   - Thiết lập design tokens trong `src/index.css` và tài liệu hóa thành `frontend/DESIGN.md` theo chuẩn Operate mode (tương phản cao, nền `canvas` `#f8fafc`, `surface` `#ffffff`, `rail` `#f1f5f9`, hệ màu ngữ nghĩa đầy đủ, `:focus-visible`, `prefers-reduced-motion`).
   - Hoàn thiện nhóm primitive tại `src/components/ui/`: `Button`, `Input`, `Label`, `Card` (kèm `CardTitle as="h1" | "h2" | "h3"`), `Alert`, `Skeleton`, `Separator`, `DropdownMenu`.
   - Xây dựng 2 layout: `AuthLayout` (1 cột căn giữa `max-w-[420px]`) và `AppShell` (sidebar cố định `240px` trên desktop, drawer responsive trên mobile hỗ trợ phím `Escape`, top header với `AccountMenu`).
3. **Auth & User Features**:
   - `UC-AUTH-01` (`/register`): `RegisterPage` + `RegisterForm` + Zod `registerSchema`, kiểm tra dữ liệu phía client, xử lý `201` (chuyển `/login` kèm banner thành công), `406` trùng email, `400`, `500`, giữ nguyên giá trị nhập khi lỗi, disable nút khi pending.
   - `UC-AUTH-02` (`/login`): `LoginPage` + `LoginForm` + Zod `loginSchema`, toggle hiện/ẩn mật khẩu, xử lý `200` (xóa cờ hết hạn phiên, invalidate `GET /api/v1/user/me`, điều hướng về trang đích hoặc `/`), xử lý `401` sai thông tin đăng nhập, giữ nguyên email đã nhập.
   - `UC-AUTH-03`: `LogoutButton` + `AccountMenu` gọi `POST /api/v1/auth/logout`, xóa toàn bộ cache phiên client và chuyển `/login`; xử lý `401` khi hết phiên ở tầng client an toàn.
   - `UC-USER-01` (`/`, `/profile`): `useAuthSession` (`AuthSessionProvider`, `useCurrentUserQuery`), `AuthGuard` (loading skeleton, silent redirect khi cold `401`, banner hết phiên khi đang đăng nhập rồi bị `401`, lỗi `404` / `5xx` kèm nút `Thử lại` và fallback về `/login`), `GuestGuard`, `HomePage` (`OnboardingHomeCard`), `ProfilePage` (`ProfileCard` hiển thị `displayName`, `email`, `userId` kèm nút sao chép `User ID`, fallback `—` cho trường nullable).
   - `UC-USER-02`: hook `useUserLookup` bọc Orval `useUserGet`, kiểm tra ràng buộc `WorkspaceId` hợp lệ và chỉ 1 tiêu chí (`userId` hoặc `userEmail`), xử lý `200` hit / `200` `data: null` (`notFound: true`), và ánh xạ `400` / `401` / `403` / `404` theo Gate 0 (UI tra cứu thành viên thuộc cụm Workspace sẽ tiêu thụ trực tiếp hook này).

---

## 2. Files Changed

### Frontend (Agent Write Scope — `frontend/`)

| Nhóm tệp | Đường dẫn | Vai trò |
| :--- | :--- | :--- |
| Config & Build | `frontend/package.json`, `frontend/package-lock.json`, `frontend/tsconfig.json`, `frontend/tsconfig.app.json`, `frontend/tsconfig.node.json`, `frontend/vite.config.ts`, `frontend/vitest.config.ts`, `frontend/playwright.config.ts`, `frontend/orval.config.ts`, `frontend/index.html` | Cấu hình Vite HTTPS, Vitest, Playwright, Orval, TypeScript |
| Styling & Docs | `frontend/src/index.css`, `frontend/PRODUCT.md`, `frontend/DESIGN.md`, `frontend/reports/UC-AUTH-USER/01-alignment-report.md`, `frontend/reports/UC-AUTH-USER/02-ui-design-report.md`, `frontend/reports/UC-AUTH-USER/03-implementation-plan.md`, `frontend/reports/UC-AUTH-USER/04-implementation-test-report.md` | Design tokens, tài liệu Impeccable, các báo cáo Gate 1–4 |
| API & Error Layer | `frontend/src/api/http-client.ts`, `frontend/src/api/generated/**` | Custom fetch mutator và client/DTO sinh tự động bởi Orval từ OpenAPI |
| Lib & Test Setup | `frontend/src/lib/utils.ts`, `frontend/src/lib/api-error.ts`, `frontend/src/lib/__tests__/api-error.test.ts`, `frontend/src/test/setup.ts`, `frontend/src/test/test-utils.tsx` | Utility, bộ ánh xạ lỗi BA, harness Vitest |
| UI Primitives & Layouts | `frontend/src/components/ui/{alert,button,card,dropdown-menu,input,label,separator,skeleton}.tsx`, `frontend/src/layouts/{AuthLayout,AppShell}.tsx` | Thành phần UI dùng chung và 2 shell bố cục |
| Auth Feature | `frontend/src/features/auth/schemas/auth-schemas.ts`, `frontend/src/features/auth/hooks/useAuthSession.ts`, `frontend/src/features/auth/components/{AuthGuard,GuestGuard,LoginForm,LogoutButton,RegisterForm}.tsx`, `frontend/src/features/auth/pages/{LoginPage,RegisterPage}.tsx`, `frontend/src/features/auth/tests/{AuthGuard,LoginForm,RegisterForm}.test.tsx` | Đăng ký, đăng nhập, đăng xuất, bảo vệ route và kiểm thử |
| User Feature | `frontend/src/features/user/hooks/useUserLookup.ts`, `frontend/src/features/user/components/{AccountMenu,OnboardingHomeCard,ProfileCard}.tsx`, `frontend/src/features/user/pages/{HomePage,ProfilePage}.tsx`, `frontend/src/features/user/tests/{ProfilePage,useUserLookup}.test.tsx` | Trang chủ onboarding, hồ sơ cá nhân, tra cứu người dùng và kiểm thử |
| App Entry & E2E | `frontend/src/app/{providers,router}.tsx`, `frontend/src/main.tsx`, `frontend/e2e/auth-user.spec.ts` | Providers, Router và kịch bản Playwright E2E với backend thật |

### Backend & Docs ngoài `frontend/`

- **Agent modification to backend**: **0 tệp**. Agent không sửa bất kỳ tệp nào trong `src/`, `tests/`, `.csproj`, `.slnx`, hay `Migrations/`.
- *(Lưu ý: `src/ApprovalWorkflow/Feature/Workspace/GetAllMember/GetAllMember.cs` và `src/ApprovalWorkflow/Feature/Workspace/GetWorkspace/WorkspaceGet.cs` là các thay đổi từ human owner ở Gate 0 cho `OBS-WS-02`; toàn bộ `docs/` thuộc phạm vi Gate 0 đã phê duyệt trước đó.)*

---

## 3. Build and Automated Test Results

Tất cả lệnh bên dưới đều được chạy lại **sau lần chỉnh sửa code/test cuối cùng** tại `frontend/`:

| Hạng mục | Lệnh thực thi | Kết quả quan sát |
| :--- | :--- | :--- |
| TypeScript + Vite Build | `npm run build` (`tsc -b && vite build`) | **PASS** — 0 lỗi TypeScript, build 1806 modules trong 11.89s (`dist/assets/index-DAVvz9yh.js` 550.08 kB) |
| Unit & Component Tests | `npm test` (`vitest run`) | **PASS** — **6/6 test files passed, 23/23 tests passed** trong 10.79s (`api-error.test.ts` 5, `useUserLookup.test.tsx` 3, `ProfilePage.test.tsx` 2, `LoginForm.test.tsx` 4, `AuthGuard.test.tsx` 5, `RegisterForm.test.tsx` 4) |

---

## 4. Integration / E2E Results

- **Môi trường kiểm thử thật**:
  - Backend: ASP.NET Core `ApprovalWorkflow` chạy trên `https://localhost:7267` kết nối PostgreSQL thật.
  - Frontend: Vite HTTPS dev server (`https://localhost:5173`) proxy `/api` tới backend.
  - Browser: Playwright Chromium `v1259`.
- **Lệnh thực thi**: `npx playwright test` (tệp `frontend/e2e/auth-user.spec.ts`).
- **Kết quả**: **PASS (1/1 passed, 0 failed)** — thời gian chạy `7903ms`.
- **Chi tiết chuỗi tích hợp đã kiểm chứng với backend thật**:
  1. Đăng ký tài khoản mới (`POST /api/v1/auth/register` -> `201`) -> điều hướng `/login` kèm banner thành công.
  2. Đăng ký lại cùng email viết hoa (`POST /api/v1/auth/register` -> `406`) -> hiển thị đúng thông báo trùng email của BA.
  3. Đăng nhập sai mật khẩu (`POST /api/v1/auth/login` -> `401`) -> hiển thị thông báo sai email/mật khẩu và ở lại `/login`.
  4. Đăng nhập đúng (`POST /api/v1/auth/login` -> `200`, Set-Cookie `HttpOnly; Secure; SameSite=Lax`) -> vào `/`, tải `GET /api/v1/user/me` (`200`), giữ phiên sau `F5` reload.
  5. Điều hướng `/profile`, kiểm tra thông tin người dùng, kiểm tra responsive viewport `390x844` (không tràn ngang `scrollWidth <= clientWidth`, mở/đóng drawer mobile).
  6. Kiểm chứng `GET /api/v1/user/lookup` trên session cookie thật sau khi tạo workspace (`POST /api/v1/workspace/new` -> `201`): trả về `200` khi tìm thấy, `200` `data: null` khi không tồn tại, `403` khi thiếu tiêu chí tìm kiếm, `404` khi workspace không tồn tại.
  7. Đăng xuất qua `AccountMenu` (`POST /api/v1/auth/logout` -> `204`) -> chuyển `/login` và hiển thị form đăng nhập; truy cập lại `/profile` bị `AuthGuard` chặn và chuyển về `/login`.

---

## 5. Impeccable Quality & Craft Audit Results

1. **Automated Static Scan (`impeccable detect --json src/layouts src/features src/components src/index.css`)**:
   - Kết quả chạy cuối (sau khi đồng bộ `selection-bg` và `focus-ring` vào `frontend/DESIGN.md`): **`[]` (`0` cảnh báo, `0` vi phạm)**.
2. **Polish & Accessibility Fixes Applied**:
   - Sửa thứ bậc heading (`<h1>` -> `<h2>`) trên `/profile` bằng cách bổ sung prop `as?: 'h1' | 'h2' | 'h3'` cho `CardTitle` và dùng `as="h2"` trong `ProfileCard`, bảo đảm mỗi trang chỉ có duy nhất một thẻ `<h1>`.
   - Bổ sung đóng drawer điều hướng mobile bằng phím `Escape` trong `AppShell`.
   - Đồng bộ toàn bộ design tokens vào `frontend/DESIGN.md` làm chuẩn tham chiếu cho các phân hệ tiếp theo (`Workspace`, `Workflow`, `Request`, `Approval`).
3. **Visual Inspection (Screenshots trong thư mục `scratch/`)**:
   - Đã kiểm tra ảnh chụp thực tế của `01-register.png`, `02-home-desktop.png`, `03-profile-desktop.png`, `04-profile-mobile.png` (`390x844`) và `05-login.png` sau khi sửa timing wait: bố cục cân đối, tương phản rõ, không tràn ngang, trạng thái focus rõ ràng.

---

## 6. Executed Test Case Matrix

| TC ID | UC Flow | Test Type | Preconditions | Steps / Action | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| TC-API-01 | `UC-AUTH-01..03`, `UC-USER-01..02` | Unit | Có `Response` ProblemDetails JSON và rỗng/non-JSON | Gọi `parseApiErrorResponse` trong `api-error.test.ts` | Parse được `status`, `detail` khi có JSON; fallback `detail: null` khi body rỗng | Pass đúng `status` và `detail` cho cả 2 trường hợp | **PASS** |
| TC-API-02 | `UC-AUTH-01.A1/E1/E2` | Unit | Không cần mạng | Gọi `mapAuthUserError('register', ...)` với `406`, `400`, `500` | Trả về đúng chuỗi thông báo tiếng Việt đã duyệt ở Gate 0 | Khớp 100% thông báo BA cho 406/400/500 | **PASS** |
| TC-API-03 | `UC-AUTH-02.A1/E1` | Unit | Không cần mạng | Gọi `mapAuthUserError('login', ...)` với `401`, `400` | Trả về thông báo sai thông tin (`401`) và thiếu dữ liệu (`400`) | Khớp 100% thông báo BA | **PASS** |
| TC-API-04 | `UC-USER-01.E1`, `UC-USER-02.E1..E4` | Unit | Không cần mạng | Gọi `mapAuthUserError` cho `userMe` (`404`) và `userLookup` (`403`, `404`, `400`, `401`) | Trả về đúng thông báo BA tương ứng từng lỗi | Khớp 100% thông báo BA | **PASS** |
| TC-REG-01 | `UC-AUTH-01.A1` | Component | Render `RegisterPage`, form trống | Nhấn nút `Đăng ký` | Hiện lỗi validation tiếng Việt cho 3 trường bắt buộc | Hiển thị cả 3 thông báo lỗi tại field | **PASS** |
| TC-REG-02 | `UC-AUTH-01` Main | Component | Mock `POST /api/v1/auth/register` trả `201` | Nhập đủ thông tin và nhấn `Đăng ký` | Gọi endpoint với `credentials: 'include'` và chuyển `/login` kèm banner thành công | Chuyển `/login`, hiện banner `Tạo tài khoản thành công...` | **PASS** |
| TC-REG-03 | `UC-AUTH-01.E1` | Component | Mock `406 Email is invalid or duplicate` | Nhập dữ liệu đăng ký và nhấn `Đăng ký` | Hiển thị lỗi trùng email, giữ nguyên tên hiển thị và email đã nhập | Hiển thị đúng thông báo 406 và giữ nguyên input | **PASS** |
| TC-REG-04 | `UC-AUTH-01.E2` | Component | Mock `500 Unknown System Error` | Nhập dữ liệu đăng ký và nhấn `Đăng ký` | Hiển thị lỗi hệ thống an toàn, không crash | Hiển thị thông báo lỗi 500 đúng quy định | **PASS** |
| TC-LOG-01 | `UC-AUTH-02` Redirect State | Component | Route state `{ sessionExpired: true }` | Mở `/login` với state hết phiên | Hiện alert cảnh báo phiên đăng nhập đã hết hạn | Alert xuất hiện trên form đăng nhập | **PASS** |
| TC-LOG-02 | `UC-AUTH-02.A1` | Component | Render `LoginPage` | Toggle nút `Hiện mật khẩu`, sau đó submit khi trống | Đổi `type="password"` <-> `text`; hiện lỗi bắt buộc nhập email & mật khẩu | Toggle hoạt động và hiện đủ 2 lỗi validation | **PASS** |
| TC-LOG-03 | `UC-AUTH-02.E1` | Component | Mock `401 Invalid Username or Password` | Nhập email/mật khẩu và nhấn `Đăng nhập` | Hiện `"Email hoặc mật khẩu không chính xác."`, giữ lại email đã nhập | Hiển thị đúng lỗi và email vẫn còn | **PASS** |
| TC-LOG-04 | `UC-AUTH-02` Main (Pending & 200) | Component | Mock Promise pending rồi resolve `200` | Submit form đăng nhập | Nút đổi sang `Đang đăng nhập...` và bị `disabled`; khi `200` chuyển về `/` | Nút disabled khi pending, điều hướng về `/` sau `200` | **PASS** |
| TC-GRD-01 | `UC-USER-01` Cold Unauthenticated | Component | Mock `GET /api/v1/user/me` trả `401` | Truy cập route bảo vệ `/profile` | Hiện skeleton kiểm tra phiên, sau đó chuyển `/login` **không** hiện banner hết hạn phiên | Chuyển `/login` sạch sẽ, không hiện banner hết hạn | **PASS** |
| TC-GRD-02 | `UC-USER-01.E1` | Component | Mock `GET /api/v1/user/me` trả `404 User Not Found` | Truy cập `/profile` | Hiện thẻ lỗi tài khoản không tồn tại và nút `Quay lại đăng nhập` | Hiển thị đúng thông báo 404 và nút fallback | **PASS** |
| TC-GRD-03 | `UC-USER-01.E2` Retry | Component | Mock `GET /api/v1/user/me` lỗi `500` lần 1, `200` lần 2 | Truy cập `/`, sau đó nhấn `Thử lại` | Hiện lỗi hệ thống kèm nút `Thử lại`; sau khi nhấn tải thành công màn hình chào | Gọi fetch 2 lần và hiển thị `Xin chào, Trần Thị B` | **PASS** |
| TC-OUT-01 | `UC-AUTH-03` Main | Component | Phiên đang đăng nhập trên `/profile`, mock `logout` `204` | Nhấn nút `Đăng xuất khỏi thiết bị này` | Xóa phiên client và chuyển về `/login` | Chuyển về `/login` với heading `Đăng nhập` | **PASS** |
| TC-OUT-02 | `UC-AUTH-03.A1` | Component | Phiên đang hoạt động, `logout` gặp `401` | Nhấn nút `Đăng xuất khỏi thiết bị này` | Làm sạch phiên client và chuyển `/login` kèm banner hết hạn | Chuyển `/login` và hiện banner phiên hết hạn | **PASS** |
| TC-PRF-01 | `UC-USER-01` Profile & Copy | Component | User đầy đủ `id`, `email`, `displayName`; mock clipboard | Render `ProfileCard`, nhấn `Sao chép ID` | Hiển thị đủ thông tin, copy đúng UUID và hiện `Đã sao chép` | Clipboard ghi đúng ID, UI chuyển trạng thái `Đã sao chép` | **PASS** |
| TC-PRF-02 | `UC-USER-01` Nullable Safety | Component | User có các trường `null` theo OpenAPI | Render `ProfileCard` | Fallback `—` an toàn và ẩn nút `Sao chép ID` | Hiển thị `—`, không render nút copy, không crash | **PASS** |
| TC-LKP-01 | `UC-USER-02.E1` Hook Guard | Hook | Không có hoặc có đồng thời cả 2 tiêu chí | Gọi `useUserLookup` với `workspaceId` rỗng hoặc cả `userId` & `userEmail` | `isValidParams = false` và không gọi API | Không phát sinh request fetch | **PASS** |
| TC-LKP-02 | `UC-USER-02` Main & `A1` | Hook | Mock `GET /api/v1/user/lookup` `200` có data và `data: null` | Gọi `useUserLookup` với 2 email | Trả về `foundUser` khi có kết quả, `notFound = true` khi `data: null` | Đúng dữ liệu và cờ `notFound` | **PASS** |
| TC-LKP-03 | `UC-USER-02.E1..E4` | Hook | Mock `403`, `404`, `400` theo `ApiError` | Gọi `useUserLookup` ứng với 3 lỗi | `errorMessage` map đúng từng thông báo BA | Khớp 100% thông báo BA cho 403/404/400 | **PASS** |
| TC-E2E-01 | `UC-AUTH-01`, `02`, `03`, `UC-USER-01`, `02` | E2E (Real Backend) | Backend ASP.NET Core + PostgreSQL + Vite HTTPS đang chạy | Chạy `frontend/e2e/auth-user.spec.ts` trên Chromium | Toàn bộ luồng Register (201/406) -> Login (401/200) -> F5 reload -> `/profile` -> mobile `390x844` drawer -> Lookup API (`200`/`null`/`403`/`404`) -> Logout (`204`) -> Guard redirect đều PASS | **PASS** (1/1, 7903ms) và đã duyệt 5 ảnh chụp màn hình desktop/mobile | **PASS** |

---

## 7. Use Case Coverage

| Use Case | Tài liệu nguồn | Mức độ bao phủ | Ghi chú |
| :--- | :--- | :--- | :--- |
| `UC-AUTH-01` Đăng ký tài khoản | [UC-AUTH-01](../../../docs/use-cases/UC-AUTH-01-dang-ky-tai-khoan.md) | **Đầy đủ (100%)** | Main flow, `A1` validation, `E1` 406 trùng email, `E2` 500 hệ thống, giữ form data, loading/disabled |
| `UC-AUTH-02` Đăng nhập | [UC-AUTH-02](../../../docs/use-cases/UC-AUTH-02-dang-nhap.md) | **Đầy đủ (100%)** | Main flow cookie + điều hướng, toggle mật khẩu, `A1` validation, `E1` 401 giữ email, banner đăng ký mới & hết phiên |
| `UC-AUTH-03` Đăng xuất | [UC-AUTH-03](../../../docs/use-cases/UC-AUTH-03-dang-xuat.md) | **Đầy đủ (100%)** | Đăng xuất từ `AccountMenu` và `ProfileCard`, xóa toàn bộ TanStack Query cache, `A1` khi đã `401`, chặn back vào route bảo vệ |
| `UC-USER-01` Xem thông tin tài khoản hiện tại | [UC-USER-01](../../../docs/use-cases/UC-USER-01-xem-thong-tin-tai-khoan-hien-tai.md) | **Đầy đủ (100%)** | Bootstrap phiên qua `/api/v1/user/me`, màn hình `/` onboarding + `/profile`, copy `User ID`, `E1` 404, `E2` 5xx retry, nullable safe fallback |
| `UC-USER-02` Tra cứu người dùng | [UC-USER-02](../../../docs/use-cases/UC-USER-02-tra-cuu-nguoi-dung.md) | **Scoped per Gate 1 (API/Hook + Tests)** | Đã cài đặt Orval API client + `useUserLookup` hook + unit test + real-backend Playwright API test; màn hình người dùng cuối thuộc phân hệ Workspace (`UC-WS-04` / `UC-WF-02`) như đã duyệt ở Gate 1 |

---

## 8. Remaining Alignment Issues

- **Không có blocker nào** đối với cụm **Auth + User** (`0` BLOCKED flows).
- Các ghi nhận giữ nguyên theo quyết định Gate 0 của human owner (không ảnh hưởng việc nghiệm thu cụm hiện tại):
  - Map lỗi backend theo cặp `(HTTP status, detail)` đối với Auth + User (`OBS-AUTH-01`).
  - `OBS-AUTH-02`, `OBS-AUTH-03`, `OBS-USER-01`, `OBS-USER-02`, `OBS-USER-04`, `OBS-USER-05` giữ nguyên hiện trạng phía backend theo chỉ đạo.
  - Thiếu refresh token flow (`OBS-AUTH-04`): frontend đã xử lý hết phiên `401` an toàn bằng cách làm sạch cache và điều hướng về `/login`.
  - Khi sang các cụm tiếp theo (`Workspace`, `Workflow`, `Request`, `Approval`), cần thực hiện lại Gate 0 cho từng phân hệ để nâng cấp các tài liệu `DRAFT` trong `docs/`.

---

## 9. Completion Status

`COMPLETE` — Cụm **Auth + User** đã hoàn thành toàn bộ thiết kế, cài đặt, audit chất lượng Impeccable (`0` vi phạm), build sạch (`0` lỗi TS), **23/23** Vitest unit/component tests PASS, và **1/1** Playwright E2E PASS trên backend thật.
