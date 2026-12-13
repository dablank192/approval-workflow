# 03 Implementation Plan — Workspace (`UC-WS-01` .. `UC-WS-05`)

> **Gate 3 Artifact (Phase 8–9)** · Trạng thái: **APPROVED (Gate 3)** — Đã được Human Owner duyệt để triển khai Phase 10–14.
> Dựa trên:
> - [01-alignment-report.md](01-alignment-report.md) (**APPROVED Gate 1 — 5/5 UCs ALIGNED**)
> - [02-ui-design-report.md](02-ui-design-report.md) (**APPROVED Gate 2 — Thiết kế Impeccable + Đồng bộ Auth & User**)
> - [PRODUCT.md](../../PRODUCT.md), [DESIGN.md](../../DESIGN.md) & [`AGENTS.md`](../../../AGENTS.md)

---

## 1. Scope

### 1.1 Included Scope
* **Use Cases**:
  * `UC-WS-01` — Tạo Workspace (`POST /api/v1/workspace/new`)
  * `UC-WS-02` — Xem danh sách Workspace của tôi (`GET /api/v1/workspace`)
  * `UC-WS-03` — Xem chi tiết Workspace (`GET /api/v1/workspace/{workspaceId}`)
  * `UC-WS-04` — Thêm thành viên vào Workspace (`POST /api/v1/workspace/new-member`) tích hợp `UC-USER-02` (`GET /api/v1/user/lookup`)
  * `UC-WS-05` — Xem danh sách thành viên Workspace (`GET /api/v1/workspace/members`)
* **Approved Screens & Routes**:
  * `AppShell` Sidebar & Topbar (`WorkspaceSwitcher` + nhóm link `Trong workspace` + tiêu đề Topbar động)
  * `/` (`HomePage` nâng cấp thay banner placeholder bằng trạng thái Workspace thật & quick-start tạo mới nếu rỗng)
  * `/workspaces` (`WorkspaceListPage`: danh sách workspace, tìm lọc tên client-side, empty state nhúng form tạo inline, dialog tạo workspace)
  * `/workspaces/:workspaceId` (`WorkspaceDetailPage`: `WorkspaceHeader` tab `Tổng quan`/`Thành viên`, `WorkspaceInfoCard`)
  * `/workspaces/:workspaceId/members` (`WorkspaceMembersPage`: `MemberListTable`, lọc vai trò client-side, `AddMemberDialog` cho `Owner`/`Admin`)
* **Auth + User Sync Refactors (đã duyệt trong Gate 2 §5)**:
  * Chuẩn hóa helper `CopyButton` dùng chung (`ProfileCard` + `WorkspaceInfoCard` + `MemberListTable`) và helper `getInitials` (`AccountMenu` + `ProfileCard`).
  * Cập nhật tiến độ trong `frontend/PRODUCT.md`.
* **Included Flows**: Toàn bộ main flow, alternative flows (`UC-WS-02.A1`, `UC-WS-05.A1`, `UC-USER-02.A1`) và exception flows (`UC-WS-01.E1..E3`, `UC-WS-02.E1..E2`, `UC-WS-03.E1..E2`, `UC-WS-04.E1..E6`, `UC-WS-05.E1..E2`, `401` toàn cục).

### 1.2 Explicitly Excluded Scope
* Mọi thay đổi trên backend (`src/ApprovalWorkflow/**`), DB, migrations hoặc backend tests.
* Thao tác xóa, vô hiệu hóa, kích hoạt lại hoặc đổi vai trò thành viên (`OBS-WS-07`).
* Đổi tên hoặc xóa workspace (không có trong BA/OpenAPI).
* Truyền tham số lọc `roles` lên `GET /api/v1/workspace/members` (`OBS-WS-04`).
* Hiển thị cho phép chọn vai trò `Owner (O)` trong form thêm thành viên (`BR-WS-05`).
* Các cụm `Workflow`, `Request`, `Approval` (chờ đợt sau).

---

## 2. File Plan

| File / Area | Action | Purpose |
|---|---|---|
| `frontend/package.json` | Update | Cài `@radix-ui/react-dialog` cho `Dialog` primitive accessible (tương đồng `@radix-ui/react-dropdown-menu`) |
| `frontend/src/components/ui/dialog.tsx` | Create | shadcn/ui `Dialog` primitive (`DialogContent`, `DialogHeader`, `DialogTitle`, `DialogDescription`, `DialogFooter`) |
| `frontend/src/components/ui/badge.tsx` | Create | shadcn/ui `Badge` primitive với các biến thể `neutral`, `indigo`, `info`, `success`, `warning`, `danger` |
| `frontend/src/components/common/CopyButton.tsx` | Create | Nút sao chép UUID dùng chung kèm trạng thái `"Đã sao chép"` 2 giây (`Copy`/`Check`) |
| `frontend/src/lib/format.ts` | Create | Helper `getInitials()`, `formatDateTimeVi()`, `shortenUuid()` (tránh lặp logic giữa User & Workspace) |
| `frontend/src/lib/api-error.ts` | Update | Bổ sung `WorkspaceErrorContext` & `mapWorkspaceError()` cho `workspaceCreate`, `workspaceList`, `workspaceDetail`, `workspaceMembers`, `memberAdd` |
| `frontend/src/features/workspaces/constants/workspace-roles.ts` | Create | Mapping hằng số `MemberRoles` (`O`/`A`/`M`) & `MemberStatus` (`0`/`1`) sang nhãn tiếng Việt & variant `Badge` |
| `frontend/src/features/workspaces/schemas/workspace-schemas.ts` | Create | Zod schemas cho `createWorkspaceSchema` (`workspaceName` bắt buộc, gợi ý ≤ 200 ký tự) & `addMemberSchema` (`newMemberId` UUID, `roles` enum `'A' \| 'M'`) |
| `frontend/src/features/workspaces/hooks/useWorkspaces.ts` | Create | TanStack Query hooks bao bọc Orval: `useMyWorkspacesQuery`, `useWorkspaceDetailQuery`, `useWorkspaceMembersQuery`, `useCreateWorkspaceMutation`, `useAddWorkspaceMemberMutation` kèm invalidate cache |
| `frontend/src/features/workspaces/components/RoleBadge.tsx` | Create | Hiển thị badge vai trò `O` / `A` / `M` & `MemberStatusBadge` (`0`/`1`) |
| `frontend/src/features/workspaces/components/WorkspaceCreateForm.tsx` | Create | Form 1 trường `workspaceName` + đếm ký tự `x/200` + map lỗi `400`/`500` (tái sử dụng cho cả empty state lẫn dialog) |
| `frontend/src/features/workspaces/components/CreateWorkspaceDialog.tsx` | Create | Dialog bọc `WorkspaceCreateForm` dùng từ `/workspaces` header & `WorkspaceSwitcher` |
| `frontend/src/features/workspaces/components/WorkspaceEmptyState.tsx` | Create | Trạng thái rỗng (`UC-WS-02.A1`) nhúng trực tiếp `WorkspaceCreateForm` theo `onboard.md` |
| `frontend/src/features/workspaces/components/WorkspaceSwitcher.tsx` | Create | Bộ chọn workspace trên Sidebar `AppShell` kèm link tạo mới & xem tất cả |
| `frontend/src/features/workspaces/components/WorkspaceHeader.tsx` | Create | Header dùng chung cho Chi tiết & Thành viên: breadcrumb quay lại, tên workspace (`<h1>`), badge vai trò, tab navigation, slot hành động |
| `frontend/src/features/workspaces/components/WorkspaceInfoCard.tsx` | Create | Thẻ thông tin `UC-WS-03` (`name`, `workspaceId`, `createdBy`, `createdAt`, `updatedAt`) |
| `frontend/src/features/workspaces/components/MemberListTable.tsx` | Create | Bảng thành viên trên desktop + card list trên `< 640px`, bộ lọc vai trò client-side (`Tất cả`, `O`, `A`, `M`), nhãn `(Bạn)` & `CopyButton` |
| `frontend/src/features/workspaces/components/AddMemberDialog.tsx` | Create | Hộp thoại `UC-WS-04` + `UC-USER-02`: tra cứu Email/User ID, preview `displayName`/`email`/`isWorkspaceMember`, chọn vai trò `M`/`A`, map đủ lỗi `403`/`404`/`400` |
| `frontend/src/features/workspaces/pages/WorkspaceListPage.tsx` | Create | Trang `/workspaces` (`UC-WS-02` + `UC-WS-01`) |
| `frontend/src/features/workspaces/pages/WorkspaceDetailPage.tsx` | Create | Trang `/workspaces/:workspaceId` (`UC-WS-03`) |
| `frontend/src/features/workspaces/pages/WorkspaceMembersPage.tsx` | Create | Trang `/workspaces/:workspaceId/members` (`UC-WS-05` + `UC-WS-04`) |
| `frontend/src/layouts/AppShell.tsx` | Update | Gắn `WorkspaceSwitcher`, thêm link `/workspaces` và nhóm điều hướng ngữ cảnh `Trong workspace` |
| `frontend/src/app/router.tsx` | Update | Đăng ký routes `/workspaces`, `/workspaces/:workspaceId`, `/workspaces/:workspaceId/members` và tiêu đề Topbar động |
| `frontend/src/features/user/components/OnboardingHomeCard.tsx` | Update | Đồng bộ `/` dùng dữ liệu `useMyWorkspacesQuery` + quick-start tạo workspace nếu rỗng (bỏ banner placeholder cũ) |
| `frontend/src/features/user/components/ProfileCard.tsx`, `AccountMenu.tsx` | Update | Dùng `CopyButton` và `getInitials` dùng chung (không thay đổi behavior/DOM accessibility) |
| `frontend/PRODUCT.md` | Update | Cập nhật phạm vi hiện tại sang **Auth + User + Workspace** |
| `frontend/src/features/workspaces/tests/*.test.tsx`, `api-error.test.ts` | Create / Update | Unit & component tests cho toàn bộ Workspace hooks, error mapping, pages và dialogs |
| `frontend/e2e/workspace.spec.ts` | Create | E2E Playwright chạy thật với backend + PostgreSQL |

---

## 3. Component Plan

* **Page Components**:
  * `WorkspaceListPage` (`/workspaces`): Quản lý trạng thái tìm nhanh tên workspace (local state), dialog tạo workspace (local state), gọi `useMyWorkspacesQuery` (`Loading` / `Empty` / `Error` / `Loaded`).
  * `WorkspaceDetailPage` (`/workspaces/:workspaceId`): Gọi song song `useWorkspaceDetailQuery(workspaceId)` và `useMyWorkspacesQuery()` (lấy `roleInWorkspace`), render `WorkspaceHeader` + `WorkspaceInfoCard` hoặc trạng thái `404` / lỗi kỹ thuật.
  * `WorkspaceMembersPage` (`/workspaces/:workspaceId/members`): Gọi `useWorkspaceMembersQuery(workspaceId)` + `useMyWorkspacesQuery()` (xác định quyền `canAddMember = role === 'O' || role === 'A'`) + `useCurrentUserQuery()` (gắn nhãn `(Bạn)`), điều khiển `AddMemberDialog`.
* **Feature & Dialog Components**:
  * `WorkspaceSwitcher`: Đọc `workspaceId` từ URL (`useParams` / `useMatch('/workspaces/:workspaceId/*')`), đồng bộ hiển thị workspace hiện tại, dropdown portal tránh bị `overflow` cắt (`operate.md`).
  * `WorkspaceCreateForm` & `CreateWorkspaceDialog`: Tách logic form vào `WorkspaceCreateForm` để không trùng lặp giữa `WorkspaceEmptyState` và `CreateWorkspaceDialog`.
  * `AddMemberDialog`: Gồm 2 bước trực quan trong 1 dialog — Bước 1 tra cứu bằng `useUserLookup` (hỗ trợ tab chuyển `Email` / `User ID`, nhấn Enter hoặc bấm `Tìm kiếm`); Bước 2 chọn vai trò `M` (mặc định) hoặc `A` (`BR-WS-05`). Nếu `foundUser.isWorkspaceMember === true` thì hiển thị badge `"Đã là thành viên"` và khóa bước 2 + nút gửi.
* **Reusable Primitives & Common Components**:
  * `Dialog`, `Badge`, `CopyButton`, `RoleBadge`, `MemberStatusBadge`.

---

## 4. API Integration Plan

| Flow | Endpoint | Generated Client / Hook (Orval) | Feature Hook & UI Consumer |
|---|---|---|---|
| `UC-WS-01` Tạo WS | `POST /api/v1/workspace/new` | `useCreateWorkspace()` | `useCreateWorkspaceMutation` → `WorkspaceCreateForm` (invalidate `getGetApiV1WorkspaceQueryKey()`) |
| `UC-WS-02` DS WS | `GET /api/v1/workspace` | `useGetApiV1Workspace()` | `useMyWorkspacesQuery` → `WorkspaceSwitcher`, `HomePage`, `WorkspaceListPage`, `WorkspaceHeader` |
| `UC-WS-03` Chi tiết WS | `GET /api/v1/workspace/{workspaceId}` | `useGetApiV1WorkspaceWorkspaceId(workspaceId)` | `useWorkspaceDetailQuery` → `WorkspaceDetailPage` (`WorkspaceInfoCard`) |
| `UC-WS-04` Thêm TV | `POST /api/v1/workspace/new-member` | `usePostApiV1WorkspaceNewMember()` | `useAddWorkspaceMemberMutation` → `AddMemberDialog` (invalidate `getGetApiV1WorkspaceMembersQueryKey({ WorkspaceId })`) |
| `UC-WS-05` DS Thành viên | `GET /api/v1/workspace/members` | `useGetApiV1WorkspaceMembers({ WorkspaceId })` | `useWorkspaceMembersQuery` → `WorkspaceMembersPage` (`MemberListTable`) |
| `UC-USER-02` Tra cứu user | `GET /api/v1/user/lookup` | `useGetApiV1UserLookup()` (qua `useUserLookup`) | `AddMemberDialog` (truyền `workspaceId` hiện tại + 1 tiêu chí Email/UserId) |

*(Tất cả đều đi qua `customFetch` với `credentials: 'include'` và đã được sinh từ runtime OpenAPI `3.1.1` sau bản sửa `WorkspaceGet.cs#L35`.)*

---

## 5. State Plan

```text
TanStack Query    → server state (myWorkspaces, workspaceDetail, workspaceMembers, userLookup, createWorkspace, addMember)
React Hook Form   → form state (WorkspaceCreateForm, AddMemberDialog step submit)
React local state → local UI state (search keyword, client-side role filter, dialog open, lookup input & tab Email/UserId, copy button timer)
React Router      → navigation & URL state (:workspaceId param, active tab route, redirect khi tạo workspace mới)
```

* Không sử dụng Redux, Zustand, MobX hay Context tự viết làm store dữ liệu server.
* Khi bất kỳ API Workspace nào trả `401`, cơ chế `MutationCache`/`QueryCache` toàn cục hiện có trong `providers.tsx` tiếp tục dọn cache phiên và đưa về `/login` với cờ hết phiên.

---

## 6. Validation and Error Mapping Plan

### 6.1 Client Structural Validation (React Hook Form + Zod)
* **`WorkspaceCreateForm` (`UC-WS-01`)**:
  * `workspaceName`: `z.string().trim().min(1, 'Vui lòng nhập tên workspace.')`. Hiển thị bộ đếm `x/200` và cảnh báo UX nhẹ nếu > 200 ký tự nhưng vẫn trung thực map lỗi `500` nếu server nhận payload dài (`OBS-WS-06`).
* **`AddMemberDialog` (`UC-WS-04` + `UC-USER-02`)**:
  * Khi bấm tìm kiếm: bắt buộc có chuỗi tìm kiếm khác rỗng ở tab hiện tại (`Email` hoặc `User ID`); chỉ truyền đúng 1 tiêu chí vào `useUserLookup`.
  * Khi bấm `"Thêm vào workspace"`: bắt buộc `foundUser?.id` tồn tại, `!foundUser.isWorkspaceMember`, và `roles` thuộc `['A', 'M']`.

### 6.2 Backend Error Mapping (`(HTTP status, detail)` → Thông báo Gate 0)

Mở rộng [api-error.ts](../../src/lib/api-error.ts) thêm `mapWorkspaceError(context, error)` (vẫn giữ nguyên 100% `mapAuthUserError` cho Auth + User):

| Context | HTTP | `detail` | Thông báo Tiếng Việt |
|---|---|---|---|
| `workspaceCreate` | `400` | ValidationProblemDetails | `"Vui lòng nhập tên workspace."` |
| `workspaceCreate` | `500` / khác | `"Unknown System Error"` | `"Không thể tạo workspace lúc này. Vui lòng thử lại sau."` |
| `workspaceList` | `500` / network | Bất kỳ | `"Không thể tải danh sách workspace. Vui lòng thử lại."` |
| `workspaceDetail` | `404` | `"Workspace not found"` | `"Không tìm thấy workspace hoặc bạn không có quyền truy cập."` |
| `workspaceDetail` | `500` / khác | Bất kỳ | `"Không thể tải thông tin workspace. Vui lòng thử lại."` |
| `workspaceMembers` | `404` | `"User Not Found"` | `"Không tìm thấy workspace hoặc bạn không còn quyền xem danh sách thành viên."` |
| `workspaceMembers` | `500` / khác | Bất kỳ | `"Không thể tải danh sách thành viên. Vui lòng thử lại."` |
| `memberAdd` | `403` | `"Invalid Roles Assignment"` | `"Vai trò không hợp lệ. Chỉ có thể gán quyền Quản trị viên (Admin) hoặc Thành viên (Member)."` |
| `memberAdd` | `403` | `"Member already exised"` *(hoặc `"Member already existed"` phòng hờ)* | `"Người dùng này đã là thành viên của workspace."` |
| `memberAdd` | `404` | `"User Not Found"` | `"Không tìm thấy người dùng hoặc bạn không có quyền thêm thành viên vào workspace này."` |
| `memberAdd` | `400` | ValidationProblemDetails | `"Thông tin thành viên không hợp lệ. Vui lòng kiểm tra lại."` |
| `memberAdd` | `500` / khác | Bất kỳ | `"Không thể thêm thành viên lúc này. Vui lòng thử lại sau."` |
| Mọi context | `401` | Bất kỳ | `"Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."` (kèm redirect `/login`) |

---

## 7. Test Plan

### 7.1 Unit & Component Tests (Vitest + React Testing Library)
1. **`api-error.test.ts` (mở rộng)**: Verify toàn bộ 13 case của `mapWorkspaceError` (bao gồm `"Member already exised"`, `403 Invalid Roles Assignment`, `404 User Not Found`, `404 Workspace not found`, `500`, `400`, `401`).
2. **`WorkspaceListPage.test.tsx` (`UC-WS-02`, `UC-WS-01`)**:
   * *Loading*: render skeleton trước khi có dữ liệu.
   * *Main*: render danh sách workspace + role badges + lọc theo tên trên client.
   * *Alternative `A1`*: danh sách rỗng render `WorkspaceEmptyState` kèm form tạo inline; submit thành công gọi `POST /api/v1/workspace/new` và chuyển hướng sang `/workspaces/:id`.
   * *Exception `E1`/`E2`*: validation khi để trống tên; lỗi `500` hiển thị thông báo đã chốt; lỗi tải danh sách có nút `Tải lại`.
3. **`WorkspaceDetailPage.test.tsx` (`UC-WS-03`)**:
   * *Main*: render `name`, `workspaceId`, `createdBy`, `createdAt`, `updatedAt`, nút sao chép UUID.
   * *Exception `E1`*: API trả `404 · "Workspace not found"` → hiện đúng thông báo và nút quay về `/workspaces`.
4. **`WorkspaceMembersPage.test.tsx` (`UC-WS-05` + `UC-WS-04` + `UC-USER-02`)**:
   * *Main*: thành viên `Member` xem được danh sách thành viên nhưng **không** thấy nút `Thêm thành viên`; lọc vai trò client-side **không** gửi query param `roles` lên `/api/v1/workspace/members`; `Owner`/`Admin` thấy nút `Thêm thành viên`.
   * *Add Member Main (`UC-WS-04` + `UC-USER-02`)*: mở dialog → tìm user qua `/api/v1/user/lookup` → chọn role `A` hoặc `M` (không bao giờ có option `O`) → submit `POST /api/v1/workspace/new-member` → đóng dialog và invalidate danh sách.
   * *Alternative (`UC-USER-02.A1` & `isWorkspaceMember`)*: `data === null` báo không tìm thấy; `isWorkspaceMember: true` hiện badge đã là thành viên và khóa gửi.
   * *Exceptions (`UC-WS-05.E1`, `UC-WS-04.E1..E5`)*: `404 User Not Found` khi tải members; `403 Member already exised`, `403 Invalid Roles Assignment`, `404 User Not Found`, `400` khi thêm thành viên.
5. **Regression Auth + User (`HomePage` + `AppShell` sync)**: chạy lại toàn bộ 23 tests hiện có của Auth + User (và bổ sung test cho `OnboardingHomeCard` mới + `WorkspaceSwitcher`).

### 7.2 Real Backend Integration & E2E Tests (`frontend/e2e/workspace.spec.ts` — Playwright)
Chạy đối đầu backend ASP.NET Core + PostgreSQL + Vite HTTPS thật (`https://localhost:5173`):
1. Đăng ký User A (Owner tương lai) và User B (Thành viên tương lai) -> đăng nhập User A.
2. Kiểm tra Empty state tại `/` & `/workspaces` (`UC-WS-02.A1`) → tạo workspace đầu tiên ngay từ onboarding (`UC-WS-01`) → verify chuyển hướng `/workspaces/:id` và thông tin `UC-WS-03` hiển thị đúng (`name`, `workspaceId`, `createdBy`, timestamps).
3. Chuyển sang tab `Thành viên` (`UC-WS-05`), mở `Thêm thành viên` (`UC-WS-04`), tra cứu User B theo email qua `UC-USER-02`, chọn vai trò `Member (M)`, bấm `Thêm vào workspace` → xác nhận danh sách thành viên tăng lên 2 dòng và có User B với vai trò `Thành viên` (`Hoạt động`).
4. Thử tra cứu/thêm lại User B hoặc kiểm tra badge `Đã là thành viên` -> kiểm tra đồng bộ `WorkspaceSwitcher` trên `AppShell`.
5. Đăng xuất User A, đăng nhập User B → thấy workspace vừa được thêm trong `/workspaces` với vai trò `Thành viên`, vào xem tab Thành viên được nhưng không thấy nút `+ Thêm thành viên`.
6. Kiểm tra truy cập workspace ID ngẫu nhiên → xác nhận `UC-WS-03.E1` (`404`) hiển thị thông báo tiếng Việt thân thiện, không crash.

---

## 8. Implementation Sequence

1. Cài đặt `@radix-ui/react-dialog` trong `/frontend`; tạo `Dialog`, `Badge`, `CopyButton`, `lib/format.ts`.
2. Mở rộng `lib/api-error.ts` với `mapWorkspaceError`; tạo `workspace-roles.ts`, `workspace-schemas.ts`, `hooks/useWorkspaces.ts`.
3. Triển khai các components theo tiêu chuẩn `craft-floor.md` + `/impeccable harden` + `/impeccable animate`: `RoleBadge`, `WorkspaceCreateForm`, `CreateWorkspaceDialog`, `WorkspaceEmptyState`, `WorkspaceHeader`, `WorkspaceInfoCard`, `MemberListTable`, `AddMemberDialog`, `WorkspaceSwitcher`.
4. Triển khai `WorkspaceListPage`, `WorkspaceDetailPage`, `WorkspaceMembersPage` và đồng bộ `AppShell.tsx`, `router.tsx`, `OnboardingHomeCard.tsx`, `ProfileCard.tsx`, `AccountMenu.tsx`, `PRODUCT.md`.
5. **Phase 12**: Chạy `npm run build` (`tsc -b && vite build`) và `npm test` (toàn bộ unit + component tests mới + Auth/User regression), sửa hết lỗi nếu có.
6. **Phase 13**: Khởi động backend + frontend HTTPS thật, chạy `npx playwright test` (`workspace.spec.ts` + `auth-user.spec.ts`), chạy `impeccable detect --json`, thực hiện pass `critique` + `audit` + `polish` trên desktop & mobile.
7. **Phase 14**: Lập báo cáo tổng kết `frontend/reports/UC-WS/04-implementation-test-report.md` kèm kết quả test thật và mục `Impeccable Audit`.

---

**🛑 Trạng thái Gate 3**: Chờ bạn duyệt kế hoạch thực thi này để bắt đầu viết code frontend (**Phase 10–14**).
