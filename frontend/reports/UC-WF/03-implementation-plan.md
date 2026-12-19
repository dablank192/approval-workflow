# 03 Implementation Plan — Workflow (`UC-WF-01` .. `UC-WF-06`)

> **Gate 3 Artifact (Phase 8–9)** · Trạng thái: **APPROVED (Gate 3)** — Đã được Human Owner duyệt để triển khai Phase 10–14.
> Dựa trên:
> - [01-alignment-report.md](01-alignment-report.md) (**APPROVED Gate 1 — 6/6 UCs ALIGNED**)
> - [02-ui-design-report.md](02-ui-design-report.md) (**APPROVED Gate 2 — Thiết kế Impeccable + Đồng bộ Workspace/Auth**)
> - [PRODUCT.md](../../PRODUCT.md), [DESIGN.md](../../DESIGN.md) & [`AGENTS.md`](../../../AGENTS.md)

---

## 1. Scope

### 1.1 Included Scope
* **Use Cases**:
  * `UC-WF-01` — Tạo Workflow (`POST /api/v1/workflow/new`)
  * `UC-WF-02` — Thêm bước phê duyệt (`POST /api/v1/workflow/step/new`)
  * `UC-WF-03` — Kích hoạt Workflow (`POST /api/v1/workflow/{workflowId}/activate`)
  * `UC-WF-04` — Vô hiệu hóa Workflow (`POST /api/v1/workflow/{workflowId}/deactive`)
  * `UC-WF-05` — Xem danh sách Workflow theo Workspace (`GET /api/v1/workflow/{workspaceId}`)
  * `UC-WF-06` — Xem chi tiết Workflow (`GET /api/v1/workflow/{workflowId}/detail`)
* **Approved Screens & Routes**:
  * `/workspaces/:workspaceId/workflows` (`WorkflowListPage`: danh sách quy trình, lọc trạng thái + tìm tên phía client, empty state nhúng form tạo, dialog tạo quy trình)
  * `/workspaces/:workspaceId/workflows/:workflowId` (`WorkflowDetailPage`: thông tin quy trình, danh sách bước tuần tự theo `stepOrder`, form thêm bước inline khi `Draft`, dialog xác nhận `Kích hoạt` / `Vô hiệu hóa` cho `Owner`/`Admin`)
* **Cross-Module Sync**:
  * `WorkspaceHeader.tsx` thêm tab `Quy trình`, `AppShell.tsx` thêm mục `Quy trình` trong `Trong workspace`, `router.tsx` thêm 2 route & tiêu đề Topbar động, `OnboardingHomeCard.tsx` đánh dấu hoàn thành bước `2. Workflow`, cập nhật `PRODUCT.md`.
* **Included Flows**: Toàn bộ main flow, alternative flows (`UC-WF-05.A1`, `UC-WF-06.A1`) và exception flows (`UC-WF-01.E1..E5`, `UC-WF-02.E1..E7`, `UC-WF-03.E1..E5`, `UC-WF-04.E1..E5`, `UC-WF-05.E1..E3`, `UC-WF-06.E1..E3`, `401` toàn cục).

### 1.2 Explicitly Excluded Scope
* Mọi thay đổi trên backend (`src/ApprovalWorkflow/**`), DB, migrations hoặc backend tests.
* Sửa/xóa quy trình, sửa/xóa/đổi thứ tự bước phê duyệt trong Draft, hoặc kích hoạt lại quy trình `Inactive` (`BR-WF-16`, `OBS-WF-08`).
* Gửi query filter `status` lên backend (`OBS-WF-06`).
* Các cụm `Request` (`UC-REQ-01..05`) và `Approval` (`UC-APR-01..03`).

---

## 2. File Plan

| File / Area | Action | Purpose |
|---|---|---|
| `frontend/src/components/ui/textarea.tsx` | Create | Primitive `Textarea` nhất quán style `Input` (`DESIGN.md`, `border-slate-300`, focus ring indigo, error border red) |
| `frontend/src/lib/api-error.ts` | Update | Bổ sung `WorkflowErrorContext` & `mapWorkflowError()` cho `workflowCreate`, `workflowStepAdd`, `workflowActivate`, `workflowDeactivate`, `workflowList`, `workflowDetail` |
| `frontend/src/features/workflows/constants/workflow-status.ts` | Create | Hằng số `WORKFLOW_STATUS` (`0` Draft, `1` Active, `2` Inactive), helper `getWorkflowStatusMeta()`, `normalizeStepNumber()` (`integer \| string \| null -> number`) |
| `frontend/src/features/workflows/schemas/workflow-schemas.ts` | Create | Zod schemas `createWorkflowSchema` (`name`, `description` bắt buộc) & `addWorkflowStepSchema` (`name`, `approvedUserId` bắt buộc), hằng số `WORKFLOW_NAME_MAX_LENGTH = 250` |
| `frontend/src/features/workflows/hooks/useWorkflows.ts` | Create | TanStack Query hooks bao bọc Orval: `useWorkspaceWorkflowsQuery`, `useWorkflowDetailQuery`, `useCreateWorkflowMutation`, `useAddWorkflowStepMutation`, `useActivateWorkflowMutation`, `useDeactivateWorkflowMutation` kèm invalidate cache |
| `frontend/src/features/workflows/components/WorkflowStatusBadge.tsx` | Create | Badge trạng thái `Nháp` (`warning`), `Hoạt động` (`success`), `Ngưng hoạt động` (`neutral`) |
| `frontend/src/features/workflows/components/WorkflowCreateForm.tsx` | Create | Form `name` (`x/250`) + `description` (bắt buộc) dùng chung cho `WorkflowEmptyState` và `CreateWorkflowDialog` |
| `frontend/src/features/workflows/components/CreateWorkflowDialog.tsx` | Create | Dialog bọc `WorkflowCreateForm`, tạo xong chuyển thẳng `/workspaces/:workspaceId/workflows/:workflowId` |
| `frontend/src/features/workflows/components/WorkflowEmptyState.tsx` | Create | Empty state `UC-WF-05.A1` nhúng trực tiếp `WorkflowCreateForm` (dùng `React.useId()`) |
| `frontend/src/features/workflows/components/WorkflowListTable.tsx` | Create | Bảng desktop + thẻ dọc mobile (`< 768px`), bộ lọc trạng thái (`Tất cả`/`Nháp`/`Hoạt động`/`Ngưng hoạt động`) & tìm kiếm theo tên/mô tả phía client |
| `frontend/src/features/workflows/components/AddWorkflowStepForm.tsx` | Create | Form inline thêm bước tuần tự (`UC-WF-02`): `name` (`x/250`) + `<select>` thành viên Active từ `UC-WS-05`, nút động `Thêm bước #<nextOrder>`, cảnh báo chưa có sửa/xóa (`OBS-WF-08`) |
| `frontend/src/features/workflows/components/WorkflowStepsCard.tsx` | Create | Danh sách bước theo `stepOrder` tăng dần (kèm `CopyButton`, `RoleBadge`, `(Bạn)` từ `UC-WS-05`), trạng thái rỗng `UC-WF-06.A1`, nhúng `AddWorkflowStepForm` khi `Draft` |
| `frontend/src/features/workflows/components/WorkflowActionDialogs.tsx` | Create | `ActivateWorkflowDialog` (`UC-WF-03`) và `DeactivateWorkflowDialog` (`UC-WF-04`) nêu rõ hậu quả không thể hoàn tác |
| `frontend/src/features/workflows/pages/WorkflowListPage.tsx` | Create | Trang `/workspaces/:workspaceId/workflows` (`UC-WF-05` + `UC-WF-01`) |
| `frontend/src/features/workflows/pages/WorkflowDetailPage.tsx` | Create | Trang `/workspaces/:workspaceId/workflows/:workflowId` (`UC-WF-06`, `02`, `03`, `04`) |
| `frontend/src/features/workspaces/components/WorkspaceHeader.tsx` | Update | Thêm tab `Quy trình` (`/workspaces/:workspaceId/workflows`) giữa `Tổng quan` và `Thành viên` |
| `frontend/src/layouts/AppShell.tsx` | Update | Thêm link `Quy trình` (`GitBranch`) trong nhóm `Trong workspace` |
| `frontend/src/app/router.tsx` | Update | Đăng ký routes `/workspaces/:workspaceId/workflows` và `/workspaces/:workspaceId/workflows/:workflowId`, cập nhật tiêu đề Topbar động |
| `frontend/src/features/user/components/OnboardingHomeCard.tsx` | Update | Cập nhật bước `2. Workflow` thành `ready: true` (tick xanh) |
| `frontend/PRODUCT.md` | Update | Cập nhật phạm vi hiện tại sang **Auth + User + Workspace + Workflow** |
| `frontend/src/lib/__tests__/api-error.test.ts` | Update | Bổ sung unit test cho toàn bộ các nhánh của `mapWorkflowError()` |
| `frontend/src/features/workflows/tests/{WorkflowListPage,WorkflowDetailPage}.test.tsx` | Create | Component tests phủ main, alternative và exception flows của `UC-WF-01..06` |
| `frontend/e2e/workflow.spec.ts` | Create | Playwright E2E thật chạy đối đầu ASP.NET Core + PostgreSQL + Vite HTTPS |

---

## 3. Component Plan

* **Page Components**:
  * `WorkflowListPage` (`/workspaces/:workspaceId/workflows`): Gọi `useWorkspaceWorkflowsQuery(workspaceId)` và `useWorkspaceMembership(workspaceId)`, giữ khung `mx-auto max-w-5xl space-y-6` + `WorkspaceHeader`, mở `CreateWorkflowDialog` cho mọi thành viên Active (`BR-WF-02`).
  * `WorkflowDetailPage` (`/workspaces/:workspaceId/workflows/:workflowId`): Gọi `useWorkflowDetailQuery(workflowId)`, `useWorkspaceMembership(workspaceId)`, `useWorkspaceMembersQuery(workspaceId)` và `useCurrentUserQuery()`; kiểm tra `canToggleStatus = canManageMembers(membership?.roleInWorkspace)` (`O`/`A`) để quyết định hiển thị nút `Kích hoạt quy trình` (`Draft`) hay `Vô hiệu hóa quy trình` (`Active`).
* **Feature & Dialog Components**:
  * `WorkflowCreateForm` (tái sử dụng ở cả `WorkflowEmptyState` và `CreateWorkflowDialog`).
  * `WorkflowListTable`: giữ nhất quán pattern của `MemberListTable` (`hidden md:block` table + `md:hidden` responsive cards).
  * `WorkflowStepsCard` + `AddWorkflowStepForm`: sắp xếp ổn định theo `Number(stepOrder)`, chọn người duyệt chỉ từ danh sách thành viên có `status === 0` (Active).
  * `ActivateWorkflowDialog` & `DeactivateWorkflowDialog`: xử lý mutation + hiển thị lỗi API ngay trong dialog nếu có (`400`/`403`/`404`/`406`).

---

## 4. API Integration Plan

| Flow | Endpoint | Generated Hook (Orval) | Feature Hook & Cache Invalidation |
|---|---|---|---|
| `UC-WF-01` Tạo WF | `POST /api/v1/workflow/new` | `usePostApiV1WorkflowNew()` | `useCreateWorkflowMutation(workspaceId)` → invalidate `getGetApiV1WorkflowWorkspaceIdQueryKey(workspaceId)` |
| `UC-WF-02` Thêm bước | `POST /api/v1/workflow/step/new` | `usePostApiV1WorkflowStepNew()` | `useAddWorkflowStepMutation(workflowId, workspaceId)` → invalidate detail & list |
| `UC-WF-03` Kích hoạt | `POST /api/v1/workflow/{workflowId}/activate` | `usePostApiV1WorkflowWorkflowIdActivate()` | `useActivateWorkflowMutation(workflowId, workspaceId)` → invalidate detail & list |
| `UC-WF-04` Vô hiệu hóa | `POST /api/v1/workflow/{workflowId}/deactive` | `usePostApiV1WorkflowWorkflowIdDeactive()` | `useDeactivateWorkflowMutation(workflowId, workspaceId)` → invalidate detail & list |
| `UC-WF-05` DS WF | `GET /api/v1/workflow/{workspaceId}` | `useGetApiV1WorkflowWorkspaceId(workspaceId)` | `useWorkspaceWorkflowsQuery(workspaceId)` |
| `UC-WF-06` Chi tiết WF | `GET /api/v1/workflow/{workflowId}/detail` | `useGetApiV1WorkflowWorkflowIdDetail(workflowId)` | `useWorkflowDetailQuery(workflowId)` |
| Chọn Approver | `GET /api/v1/workspace/members` | `useGetApiV1WorkspaceMembers({ WorkspaceId })` | Tái sử dụng `useWorkspaceMembersQuery(workspaceId)` |

*(Không cần cài thêm package npm mới hay regen Orval vì toàn bộ 6 client Workflow đã khớp 100% runtime OpenAPI `3.1.1`.)*

---

## 5. State Plan

```text
TanStack Query    → server state (workspaceWorkflows, workflowDetail, workspaceMembers, create/addStep/activate/deactivate mutations)
React Hook Form   → form state (WorkflowCreateForm, AddWorkflowStepForm)
React local state → local UI state (status filter chip, search keyword, dialog open states, success/error banners)
React Router      → navigation & URL state (:workspaceId, :workflowId, route state `justCreated`)
```

---

## 6. Validation and Error Mapping Plan

### 6.1 Client Structural Validation (React Hook Form + Zod)
* `WorkflowCreateForm`: `name` (`trim().min(1, 'Vui lòng nhập tên quy trình.')`), `description` (`trim().min(1, 'Vui lòng nhập mô tả quy trình.')`); bộ đếm UX `x/250` cho `name`.
* `AddWorkflowStepForm`: `name` (`trim().min(1, 'Vui lòng nhập tên bước phê duyệt.')`), `approvedUserId` (`trim().min(1, 'Vui lòng chọn người phê duyệt.')`); bộ đếm UX `x/250` cho `name`.

### 6.2 Backend Error Mapping (`mapWorkflowError` trong `src/lib/api-error.ts`)
Ánh xạ đầy đủ bảng mục 4 của [01-alignment-report.md](01-alignment-report.md#4-error-mapping-theo-quy-tắc-chung-http-status-detail--ngữ-cảnh) theo cặp `(HTTP status, detail)` cho cả 6 context (`workflowCreate`, `workflowStepAdd`, `workflowActivate`, `workflowDeactivate`, `workflowList`, `workflowDetail`) và `401` toàn cục.

---

## 7. Test Plan

### 7.1 Unit & Component Tests (Vitest + React Testing Library)
1. **`api-error.test.ts` (mở rộng)**: Kiểm chứng toàn bộ mã lỗi `mapWorkflowError` (`400 Invalid Workflow Creation`, `400 Invalid Workflow`, `400 User not belong in the Workspace`, `400 Invalid Workflow status`, `403 Invalid Workflow Deactivation`, `404 Workflow not found`, `404 Workspace not found`, `406 Invalid Workflow Activation`, `400 Validation`, `500`, `401`).
2. **`WorkflowListPage.test.tsx` (`UC-WF-05`, `UC-WF-01`)**:
   * *Empty & Create (`A1` + `UC-WF-01`)*: kiểm tra empty state nhúng form, validation trống, submit `201` chuyển hướng `/workspaces/:wsId/workflows/:wfId`, lỗi trùng tên `400 Invalid Workflow Creation`.
   * *Loaded & Filter*: render danh sách quy trình với badge `Nháp`/`Hoạt động`/`Ngưng hoạt động`, chuẩn hóa `stepCount` kiểu string/number, lọc trạng thái & tìm tên trên client.
   * *Errors*: `404 Workspace not found` và `400 User not belong in the Workspace`.
3. **`WorkflowDetailPage.test.tsx` (`UC-WF-06`, `UC-WF-02`, `UC-WF-03`, `UC-WF-04`)**:
   * *Draft + Empty Steps (`A1`) + 0-step Activate guard*: hiện trạng thái chưa có bước, nút `Kích hoạt quy trình` bị disable kèm giải thích cho `Owner`/`Admin`, thêm bước `UC-WF-02` thành công cập nhật bước `#1` và mở khóa kích hoạt.
   * *Activate (`UC-WF-03`) & Deactivate (`UC-WF-04`)*: xác nhận dialog kích hoạt `200` ẩn form thêm bước và đổi sang nút `Vô hiệu hóa quy trình`; xác nhận vô hiệu hóa `200` gọi `/deactive` và chuyển sang `Ngưng hoạt động`.
   * *Role permission (`BR-WF-02`, `BR-WF-03`)*: `Member` vẫn thấy form thêm bước khi `Draft` nhưng **không** thấy nút `Kích hoạt` hay `Vô hiệu hóa`.
   * *Exceptions*: `404 Workflow not found`, `400 Invalid Workflow` (`UC-WF-06.E2`), `400 Invalid Workflow Creation` khi thêm bước (`UC-WF-02.E3/E4`), `406 Invalid Workflow Activation` (`UC-WF-03.E4`).
4. **Regression**: Chạy lại toàn bộ 35 tests hiện có của Auth + User + Workspace.

### 7.2 Real Backend Integration & E2E Tests (`frontend/e2e/workflow.spec.ts` — Playwright)
Chạy đối đầu backend ASP.NET Core + PostgreSQL + Vite HTTPS thật:
1. Đăng ký & đăng nhập Owner + Member, tạo workspace và thêm Member vào workspace.
2. Vào tab `Quy trình` -> xác nhận empty state (`UC-WF-05.A1`) -> tạo quy trình đầu tiên (`UC-WF-01`) -> tự chuyển sang chi tiết (`UC-WF-06`) với 0 bước & nút `Kích hoạt` bị khóa -> xác nhận lỗi trùng tên khi tạo quy trình thứ hai cùng tên (`UC-WF-01.E1`).
3. Thêm Bước #1 (chọn Owner) và Bước #2 (chọn Member) bằng form inline (`UC-WF-02`) -> xác nhận thứ tự `1`, `2` hiển thị đúng -> chụp ảnh desktop & mobile (`390x844`, `scrollWidth <= clientWidth`).
4. Kích hoạt quy trình qua dialog xác nhận (`UC-WF-03`) -> xác nhận badge `Hoạt động` và form thêm bước đã ẩn.
5. Vô hiệu hóa quy trình qua dialog xác nhận (`UC-WF-04`) -> xác nhận badge `Ngưng hoạt động` và không còn nút kích hoạt/vô hiệu hóa.
6. Đăng nhập bằng tài khoản `Member` -> tạo quy trình Nháp mới & thêm bước thành công (`BR-WF-02`) nhưng **không** thấy nút `Kích hoạt quy trình` (`BR-WF-03`).
7. Truy cập workflow ID không tồn tại -> xác nhận lỗi `404` chuẩn BA (`UC-WF-06.E1`).

---

## 8. Implementation Sequence

1. Tạo `textarea.tsx`, mở rộng `api-error.ts` (`mapWorkflowError`), tạo `workflow-status.ts`, `workflow-schemas.ts`, `useWorkflows.ts`.
2. Xây dựng các components theo `craft-floor.md` + `/impeccable harden` + `/impeccable animate`: `WorkflowStatusBadge`, `WorkflowCreateForm`, `CreateWorkflowDialog`, `WorkflowEmptyState`, `WorkflowListTable`, `AddWorkflowStepForm`, `WorkflowStepsCard`, `WorkflowActionDialogs`.
3. Xây dựng `WorkflowListPage`, `WorkflowDetailPage` và đồng bộ `WorkspaceHeader.tsx`, `AppShell.tsx`, `router.tsx`, `OnboardingHomeCard.tsx`, `PRODUCT.md`.
4. **Phase 12**: Viết đầy đủ unit/component tests, chạy `npm run build` (`tsc -b && vite build`) và `npm test` (toàn bộ Workflow + regression Auth/User/Workspace).
5. **Phase 13**: Chạy backend + PostgreSQL + Vite HTTPS thật, chạy toàn bộ `npx playwright test` (`auth-user.spec.ts`, `workspace.spec.ts`, `workflow.spec.ts`), chạy `impeccable detect --json`, kiểm tra ảnh chụp desktop & mobile và polish nếu cần.
6. **Phase 14**: Xuất báo cáo `frontend/reports/UC-WF/04-implementation-test-report.md` kèm kiểm tra link & phạm vi git.

---

**🛑 Trạng thái Gate 3**: Chờ bạn duyệt kế hoạch thực thi này để bắt đầu viết code frontend (**Phase 10–14**).
