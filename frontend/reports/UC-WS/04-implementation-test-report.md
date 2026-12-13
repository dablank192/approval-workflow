# Implementation & Test Report — Cụm Workspace (`UC-WS-01` .. `UC-WS-05`)

## 1. Implementation Summary

Đã hoàn thành thiết kế, triển khai, đồng bộ với phân hệ Auth + User và kiểm thử toàn bộ cụm nghiệp vụ **Workspace** (`UC-WS-01`, `UC-WS-02`, `UC-WS-03`, `UC-WS-04` tích hợp `UC-USER-02`, và `UC-WS-05`) dựa trên nguồn sự thật đã chốt tại Gate 0–3:

- [Alignment Report](01-alignment-report.md)
- [UI Design Report](02-ui-design-report.md)
- [Implementation Plan](03-implementation-plan.md)
- [Product Specification](../../PRODUCT.md)
- [Design System](../../DESIGN.md)

### Các phần đã triển khai

1. **Orval Regen & Hạ tầng Shared UI (`frontend/src/components/` & `frontend/src/lib/`)**:
   - Sau khi human owner đổi [WorkspaceGet.cs#L35](../../../src/ApprovalWorkflow/Feature/Workspace/GetWorkspace/WorkspaceGet.cs#L35) sang `[FromRoute]`, đã fetch lại runtime OpenAPI `3.1.1` và chạy `npm run api:gen` (Orval `7.21.0`): sinh lại `workspace-get.ts` với `GET /api/v1/workspace/{workspaceId}` không có `requestBody` và loại bỏ `workspaceGetSubQuery.ts`.
   - Cài `@radix-ui/react-dialog`; bổ sung `Dialog` (`dialog.tsx`), `Badge` (`badge.tsx`), `CopyButton` dùng chung (`CopyButton.tsx`), tiện ích `src/lib/format.ts` (`getInitials`, `formatDateTimeVi`, `shortenUuid`).
   - Mở rộng `src/lib/api-error.ts` với `mapWorkspaceError()` ánh xạ chuẩn cặp `(HTTP status, detail)` sang toàn bộ câu thông báo tiếng Việt đã chốt tại Gate 0 (`400`, `401`, `403 Invalid Roles Assignment`, `403 Member already exised`, `404 User Not Found`, `404 Workspace not found`, `500`).
2. **Feature Workspace (`frontend/src/features/workspaces/`)**:
   - `UC-WS-01` (Tạo Workspace): `WorkspaceCreateForm` (dùng chung giữa empty state và `CreateWorkspaceDialog`), validate bắt buộc bằng Zod, hiển thị bộ đếm UX `x/200`, tự động invalidate `GET /api/v1/workspace` và điều hướng sang `/workspaces/:workspaceId` kèm thông báo `"Tạo workspace thành công."`.
   - `UC-WS-02` (Danh sách Workspace & Switcher): `WorkspaceListPage` (`/workspaces`) hiển thị grid thẻ workspace + badge vai trò (`O` Chủ sở hữu / `A` Quản trị viên / `M` Thành viên), tìm lọc tên ở client, `WorkspaceEmptyState` (`A1`) nhúng trực tiếp form tạo đầu tiên; `WorkspaceSwitcher` gắn vào Sidebar của `AppShell`.
   - `UC-WS-03` (Chi tiết Workspace): `WorkspaceDetailPage` (`/workspaces/:workspaceId`) + `WorkspaceInfoCard` hiển thị `name`, `workspaceId`, `createdBy` (kèm `CopyButton`), `createdAt`, `updatedAt` và xử lý `404 · "Workspace not found"`.
   - `UC-WS-05` (Danh sách Thành viên): `WorkspaceMembersPage` (`/workspaces/:workspaceId/members`) + `MemberListTable` hiển thị `userId` (kèm `(Bạn)` & `CopyButton`), vai trò, trạng thái (`0` Hoạt động / `1` Ngưng hoạt động), ngày tham gia; lọc vai trò thuần client-side không gửi `Roles` lên API (`OBS-WS-04`), responsive chuyển dạng card trên mobile (`< 768px`).
   - `UC-WS-04` + `UC-USER-02` (Thêm Thành viên): Nút `+ Thêm thành viên` chỉ hiển thị khi vai trò là `Owner` hoặc `Admin` (`BR-WS-04`); `AddMemberDialog` tích hợp `useUserLookup` (Email hoặc User ID), chặn gán thêm nếu `isWorkspaceMember === true`, chỉ cho chọn vai trò `Member (M)` hoặc `Admin (A)` (`BR-WS-05`).
3. **Đồng bộ Auth + User (`AppShell`, `router`, `OnboardingHomeCard`, `ProfileCard`, `AccountMenu`)**:
   - Thay khối placeholder nét đứt trong [AppShell.tsx](../../src/layouts/AppShell.tsx) bằng `WorkspaceSwitcher`, thêm link `Không gian làm việc` và nhóm link ngữ cảnh `Trong workspace` (`Thông tin chung`, `Thành viên`).
   - Cập nhật [router.tsx](../../src/app/router.tsx) đăng ký routes `/workspaces`, `/workspaces/:workspaceId`, `/workspaces/:workspaceId/members` và tiêu đề Topbar động.
   - Nâng cấp [OnboardingHomeCard.tsx](../../src/features/user/components/OnboardingHomeCard.tsx) trên `/` dùng dữ liệu Workspace thật (hiển thị danh sách nhanh hoặc form tạo đầu tiên nếu rỗng).
   - Đồng bộ [ProfileCard.tsx](../../src/features/user/components/ProfileCard.tsx) và [AccountMenu.tsx](../../src/features/user/components/AccountMenu.tsx) dùng chung `CopyButton` và `getInitials`, giữ nguyên hành vi và tương thích test Auth + User.

*(Không có sai lệch ngoài phạm vi so với [03-implementation-plan.md](03-implementation-plan.md).)*

---

## 2. Files Changed

### Frontend (Agent Write Scope — `frontend/`)

| Nhóm tệp | Đường dẫn | Vai trò |
| :--- | :--- | :--- |
| Dependencies & Config | `frontend/package.json`, `frontend/package-lock.json` | Bổ sung `@radix-ui/react-dialog` |
| API Generated | `frontend/src/api/generated/workspace-get/workspace-get.ts`, `frontend/src/api/generated/model/index.ts` *(xóa `workspaceGetSubQuery.ts`)* | Regen Orval sau khi backend sửa `[FromRoute]` cho `WorkspaceGet` |
| Docs & Reports | `frontend/PRODUCT.md`, `frontend/reports/UC-WS/{01-alignment-report,02-ui-design-report,03-implementation-plan,04-implementation-test-report}.md` | Cập nhật phạm vi `PRODUCT.md` và trọn bộ báo cáo Gate 1–4 cụm Workspace |
| Primitives & Shared | `frontend/src/components/ui/{dialog,badge}.tsx`, `frontend/src/components/common/CopyButton.tsx`, `frontend/src/lib/{format,api-error}.ts` | Primitives Dialog/Badge, `CopyButton`, formatter, `mapWorkspaceError()` |
| Workspace Feature | `frontend/src/features/workspaces/constants/workspace-roles.ts`, `schemas/workspace-schemas.ts`, `hooks/useWorkspaces.ts`, `components/{RoleBadge,WorkspaceCreateForm,CreateWorkspaceDialog,WorkspaceEmptyState,WorkspaceSwitcher,WorkspaceHeader,WorkspaceInfoCard,MemberListTable,AddMemberDialog}.tsx`, `pages/{WorkspaceListPage,WorkspaceDetailPage,WorkspaceMembersPage}.tsx` | Triển khai đầy đủ `UC-WS-01..05` |
| Layout, Router & Sync | `frontend/src/layouts/AppShell.tsx`, `frontend/src/app/router.tsx`, `frontend/src/features/user/components/{OnboardingHomeCard,ProfileCard,AccountMenu}.tsx` | Tích hợp điều hướng Workspace và đồng bộ giao diện Auth + User |
| Tests & E2E | `frontend/src/lib/__tests__/api-error.test.ts`, `frontend/src/features/auth/tests/AuthGuard.test.tsx`, `frontend/src/features/workspaces/tests/{WorkspaceListPage,WorkspaceDetailPage,WorkspaceMembersPage}.test.tsx`, `frontend/e2e/workspace.spec.ts` | Unit, component, regression và Playwright E2E thật cho cụm Workspace |

### Backend & Docs ngoài `frontend/`

- **Agent modification to backend**: **0 tệp**. Agent không sửa bất kỳ tệp nào trong `src/`, `tests/`, `.csproj`, `.slnx`, hay `Migrations/`.
- *(Thay đổi duy nhất ở backend là `src/ApprovalWorkflow/Feature/Workspace/GetWorkspace/WorkspaceGet.cs` do human owner cập nhật tại Gate 0 và Gate 1).*
- *(Bộ tài liệu BA tại `docs/business-rules/BR-WS-workspace.md` và `docs/use-cases/UC-WS-01..05*.md` đã được chốt `APPROVED` tại Gate 0).*

---

## 3. Build and Automated Test Results

Tất cả lệnh bên dưới đều được chạy lại **sau lần chỉnh sửa code/test cuối cùng** tại `frontend/`:

| Hạng mục | Lệnh thực thi | Kết quả quan sát |
| :--- | :--- | :--- |
| TypeScript + Vite Build | `npm run build` (`tsc -b && vite build`) | **PASS** — `0` lỗi TypeScript, build 1833 modules trong 13.15s (`dist/assets/index-C_XyZXQ8.js` 599.07 kB, `dist/assets/index--q0B6MQM.css` 31.09 kB) |
| Unit & Component Tests | `npm test` (`vitest run`) | **PASS** — **9/9 test files passed, 35/35 tests passed** trong 11.39s (`api-error.test.ts` 8, `useUserLookup.test.tsx` 3, `ProfilePage.test.tsx` 2, `LoginForm.test.tsx` 4, `AuthGuard.test.tsx` 5, `RegisterForm.test.tsx` 4, `WorkspaceListPage.test.tsx` 3, `WorkspaceDetailPage.test.tsx` 2, `WorkspaceMembersPage.test.tsx` 4) |

---

## 4. Integration / E2E Results

- **Môi trường kiểm thử thật**:
  - Database: Docker container `approval-workflow-postgres-1` (`healthy` trên cổng `5432`).
  - Backend: ASP.NET Core `ApprovalWorkflow` chạy trên `https://localhost:7267`.
  - Frontend: Vite HTTPS dev server (`https://localhost:5173`) proxy `/api` tới backend.
  - Browser: Playwright Chromium.
- **Lệnh thực thi**: `npx playwright test` (chạy đồng thời cả `e2e/auth-user.spec.ts` và `e2e/workspace.spec.ts`).
- **Kết quả**: **PASS (2/2 specs passed, 0 failed)** — thời gian chạy `14635ms`.
- **Chi tiết chuỗi tích hợp thật đã kiểm chứng cho Workspace (`e2e/workspace.spec.ts`) & Regression Auth+User (`e2e/auth-user.spec.ts`)**:
  1. Tài khoản mới đăng nhập vào `/` hiển thị `OnboardingHomeCard` kèm trạng thái trống `UC-WS-02.A1` nhúng form tạo nhanh.
  2. Vào `/workspaces`, tạo workspace đầu tiên (`POST /api/v1/workspace/new` -> `201`) -> điều hướng thẳng sang `/workspaces/:id`, hiện thông báo `"Tạo workspace thành công."` và tải chi tiết qua `GET /api/v1/workspace/:id` (`200`, không body).
  3. Mở `WorkspaceSwitcher` ở Sidebar, tạo workspace thứ hai và chuyển đổi qua lại giữa 2 workspace.
  4. Mở tab `Thành viên` (`GET /api/v1/workspace/members` -> `200`), hiện 1 dòng Owner kèm huy hiệu `Bạn` và `Hoạt động`.
  5. Mở dialog `Thêm thành viên` (`UC-WS-04`), kiểm tra tra cứu không khớp (`GET /api/v1/user/lookup` -> `200`, `data: null`), tra cứu email Member hợp lệ -> gán role `M` -> `POST /api/v1/workspace/new-member` (`201`) -> cập nhật danh sách lên 2 thành viên.
  6. Kiểm tra responsive mobile `390x844` trên trang thành viên: không tràn ngang (`scrollWidth <= clientWidth`), chuyển sang card list gọn.
  7. Mở lại dialog tra cứu thành viên vừa thêm -> hiện huy hiệu `"Đã là thành viên"` và khóa nút submit; kiểm tra lọc vai trò trên client; truy cập workspace ID không tồn tại -> hiện lỗi `404` chuẩn BA (`"Không tìm thấy workspace hoặc bạn không có quyền truy cập."`).
  8. Đăng xuất Owner -> đăng nhập bằng tài khoản Member -> thấy workspace trong `/workspaces`, vào `/workspaces/:id/members` xem được 2 thành viên và xác nhận **không** hiển thị nút `Thêm thành viên` (`BR-WS-04`).
  9. Đồng thời `auth-user.spec.ts` chạy lại toàn bộ luồng Auth + User cùng trang chủ `/` đã đồng bộ và PASS hoàn toàn.

---

## 5. Impeccable Quality & Craft Audit Results

1. **Automated Static Scan (`impeccable detect --json src/layouts src/features src/components src/index.css`)**:
   - Kết quả chạy sau lần sửa cuối: **`[]` (`0` cảnh báo, `0` vi phạm)**.
2. **UX Critique & Polish Passes Applied (`critique`, `audit`, `polish`)**:
   - Đã rà soát trực quan 5 ảnh chụp thật trên desktop (`1280x800`) và mobile (`390x844`) trong `scratch/`: `ws-01-home-empty.png`, `ws-02-detail-desktop.png`, `ws-03-add-member-dialog.png`, `ws-04-members-desktop.png`, `ws-05-members-mobile.png`.
   - **Các điểm đã tinh chỉnh trong pass polish**:
     - Rút nhãn mặc định trong `WorkspaceSwitcher` từ `"Chọn không gian làm việc"` thành `"Chọn workspace"` để tránh cắt chữ (`...`) trong sidebar `240px`.
     - Chuẩn hóa lại nhãn nút trên `OnboardingHomeCard` thành `"Xem hồ sơ cá nhân"` (động từ + tân ngữ rõ ràng theo `clarify.md` và đồng bộ test Auth+User).
     - Chuyển `id` input trong `WorkspaceEmptyState` sang `React.useId()` để tránh trùng ID khi chuyển nhanh giữa `/` và `/workspaces`.
     - Đồng nhất container `max-w-5xl` giữa `WorkspaceListPage`, `WorkspaceDetailPage` và `WorkspaceMembersPage` kèm `sm:min-h-10` ở `WorkspaceHeader` để loại bỏ hiện tượng lệch ngang/dọc khi chuyển tab `Tổng quan` ↔ `Thành viên`.
   - **A11y & Hardening**: Tuân thủ 1 thẻ `<h1>` mỗi trang, `Dialog` hỗ trợ focus trap và phím `Escape`, bảng thành viên tự chuyển sang card layout dưới `md`, tên workspace dài và UUID có `truncate`/`break-all` + `title` + `font-mono tabular-nums`, mọi nút async disable trong lúc chờ phản hồi.

---

## 6. Executed Test Case Matrix

| TC ID | UC Flow | Test Type | Preconditions | Steps / Action | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-WS-ERR-01` | Error mapping `UC-WS-01..05` | Unit (Vitest) | `ApiError` instances | Gọi `mapWorkspaceError()` với 10+ mã lỗi `400`, `401`, `403`, `404`, `500` | Trả đúng câu tiếng Việt Gate 0 (kể cả `"Member already exised"`) | Pass toàn bộ trong `api-error.test.ts` (8 tests) | **PASS** |
| `TC-WS-LIST-01` | `UC-WS-02.A1` & `UC-WS-01` | Component (RTL) | `GET /api/v1/workspace` trả `[]` | Kiểm tra empty state, submit trống (validation), nhập tên & submit `POST /new` | Hiện lỗi rỗng; `201` chuyển hướng `/workspaces/:id` & refetch list | Pass trong `WorkspaceListPage.test.tsx` | **PASS** |
| `TC-WS-LIST-02` | `UC-WS-02.Main` | Component (RTL) | Có 3 workspace (`O`, `A`, `M`) | Mở `/workspaces`, tìm kiếm theo tên trên client, xóa lọc | Render đúng nhãn `Chủ sở hữu`, `Quản trị viên`, `Thành viên` và lọc đúng | Pass trong `WorkspaceListPage.test.tsx` | **PASS** |
| `TC-WS-LIST-03` | `UC-WS-02.E2` | Component (RTL) | API trả `500` | Mở `/workspaces` | Hiện `"Không thể tải danh sách workspace. Vui lòng thử lại."` + `Tải lại` | Pass trong `WorkspaceListPage.test.tsx` | **PASS** |
| `TC-WS-DET-01` | `UC-WS-03.Main` | Component (RTL) | `GET /workspace/:id` trả `200` | Mở chi tiết workspace vừa tạo | Hiển thị đủ fields, `justCreated` banner, gọi `GET` không kèm body | Pass trong `WorkspaceDetailPage.test.tsx` | **PASS** |
| `TC-WS-DET-02` | `UC-WS-03.E1` | Component (RTL) | API trả `404 · Workspace not found` | Mở workspace không tồn tại | Hiện `"Không tìm thấy workspace hoặc bạn không có quyền truy cập."` | Pass trong `WorkspaceDetailPage.test.tsx` | **PASS** |
| `TC-WS-MEM-01` | `UC-WS-05.Main`, `A1`, `BR-WS-04` | Component (RTL) | User có vai trò `M` | Mở tab Thành viên, bấm lọc vai trò | Ẩn nút `Thêm thành viên`; lọc client-side không gửi `Roles=` lên API | Pass trong `WorkspaceMembersPage.test.tsx` | **PASS** |
| `TC-WS-MEM-02` | `UC-WS-04.Main` + `UC-USER-02` | Component (RTL) | User có vai trò `O` | Tìm user -> kiểm tra không có option `O` -> chọn `A` -> submit `201` | Thành viên mới xuất hiện và hiện `"Đã thêm thành viên vào workspace."` | Pass trong `WorkspaceMembersPage.test.tsx` | **PASS** |
| `TC-WS-MEM-03` | `BR-WS-06` (`isWorkspaceMember`) | Component (RTL) | Lookup trả `isWorkspaceMember: true` | Tìm tài khoản đã thuộc workspace | Hiện `"Đã là thành viên"` và disable nút `Thêm vào workspace` | Pass trong `WorkspaceMembersPage.test.tsx` | **PASS** |
| `TC-WS-MEM-04` | `UC-WS-05.E1` | Component (RTL) | API trả `404 · User Not Found` | Mở tab Thành viên | Hiện `"Không tìm thấy workspace hoặc bạn không còn quyền xem danh sách thành viên."` | Pass trong `WorkspaceMembersPage.test.tsx` | **PASS** |
| `TC-AUTH-REG-01` | Auth+User Regression (`UC-AUTH/USER`) | Unit/Comp (Vitest) | Môi trường RTL mock API | Chạy toàn bộ suite Auth + User sau khi đồng bộ `AppShell`/`HomePage`/`ProfileCard` | Toàn bộ 23 tests Auth+User trước đó không gãy | Pass 100% (`35/35` tổng tests) | **PASS** |
| `TC-WS-E2E-01` | Toàn cụm Workspace & Auth+User | E2E (Playwright) | Backend + PostgreSQL thật | Chạy `auth-user.spec.ts` + `workspace.spec.ts` trên Chromium (`1280x800` & `390x844`) | Toàn bộ luồng thật `200`/`201`/`404` & phân quyền `O` vs `M` hoạt động khớp BA | **PASS (`2/2` specs trong 14.64s)** | **PASS** |

---

## 7. Use Case Coverage

| Use Case | Main Flow | Alternative Flows | Exception Flows | Trạng thái |
| :--- | :--- | :--- | :--- | :--- |
| `UC-WS-01` (Tạo Workspace) | Covered (RTL + E2E thật) | — *(không có)* | Covered (`E1` validation, `E2` `500` map unit, `E3` `401`) | **100% Covered** |
| `UC-WS-02` (DS Workspace) | Covered (RTL + Switcher + E2E thật) | Covered (`A1` empty state inline create trong RTL + E2E) | Covered (`E1` `401`, `E2` `500` RTL) | **100% Covered** |
| `UC-WS-03` (Chi tiết Workspace) | Covered (RTL + E2E thật) | — *(không có)* | Covered (`E1` `404` RTL + E2E thật, `E2` `401`) | **100% Covered** |
| `UC-WS-04` (Thêm thành viên) | Covered (RTL + E2E thật + `UC-USER-02`) | — *(UI tra cứu hỗ trợ Email & User ID)* | Covered (`E1..E5` unit map, UI block khi đã là member, `E6` `401`) | **100% Covered** |
| `UC-WS-05` (DS Thành viên) | Covered (RTL + E2E thật) | Covered (`A1` client filter không gửi `Roles` RTL + E2E) | Covered (`E1` `404` RTL, `E2` `401`) | **100% Covered** |

---

## 8. Remaining Alignment Issues & Observations

- **Không còn flow nào `BLOCKED`** trong cụm Workspace (`OBS-WS-01` và `OBS-WS-02` đều đã được backend xử lý và kiểm chứng E2E thành công).
- Các điểm **đã chốt giữ nguyên hiện trạng backend ở Gate 0**:
  - `OBS-WS-01` (lưu ý phụ): `WorkspaceGet.cs` chưa lọc `Status == MemberStatus.Active` trong query (chưa phát sinh lỗi thực tế vì `OBS-WS-07` chưa có API đổi sang `Inactive`).
  - `OBS-WS-03` (cảnh báo cho cụm tiếp theo `UC-WF-02`): `GET /api/v1/workspace/members` chỉ trả `userId`, không có `displayName`/`email` — ở cụm Workspace hiện tại bảng thành viên hiển thị `User ID` kèm nút sao chép đúng như đã chốt.
  - `OBS-WS-04`, `OBS-WS-05`, `OBS-WS-06`, `OBS-WS-07`, `OBS-WS-08`: đã được xử lý an toàn ở frontend theo đúng thống nhất Gate 0.

---

## 9. Completion Status

```text
COMPLETE
```
