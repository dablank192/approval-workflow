# Implementation & Test Report — Cụm Workflow (`UC-WF-01` .. `UC-WF-06`)

## 1. Implementation Summary

Đã hoàn thành thiết kế, triển khai, đồng bộ chéo với **Auth + User + Workspace** và kiểm thử toàn bộ cụm nghiệp vụ **Workflow** (`UC-WF-01`..`UC-WF-06`) trên nhánh `feat/workflow`, dựa trên nguồn sự thật đã chốt tại Gate 0–3:

- [Alignment Report](01-alignment-report.md)
- [UI Design Report](02-ui-design-report.md)
- [Implementation Plan](03-implementation-plan.md)
- [Product Specification](../../PRODUCT.md)
- [Design System](../../DESIGN.md)

### Các phần đã triển khai

1. **Primitive & Error Mapping (`frontend/src/components/ui/` & `frontend/src/lib/`)**:
   - Tạo `Textarea` ([textarea.tsx](../../src/components/ui/textarea.tsx)) đồng bộ style với `Input` (`DESIGN.md`).
   - Mở rộng [api-error.ts](../../src/lib/api-error.ts) thêm `WorkflowErrorContext` và `mapWorkflowError()` ánh xạ chuẩn theo `(HTTP status, detail)` cho đủ 6 context (`workflowCreate`, `workflowStepAdd`, `workflowActivate`, `workflowDeactivate`, `workflowList`, `workflowDetail`) và `401` toàn cục.
2. **Feature Workflow (`frontend/src/features/workflows/`)**:
   - `hooks/useWorkflows.ts`: bọc trực tiếp 6 Orval hooks hiện có (`usePostApiV1WorkflowNew`, `usePostApiV1WorkflowStepNew`, `usePostApiV1WorkflowWorkflowIdActivate`, `usePostApiV1WorkflowWorkflowIdDeactive`, `useGetApiV1WorkflowWorkspaceId`, `useGetApiV1WorkflowWorkflowIdDetail`) kèm cache invalidation giữa danh sách và chi tiết.
   - `UC-WF-05` & `UC-WF-01` (`/workspaces/:workspaceId/workflows`): `WorkflowListPage`, `WorkflowEmptyState` (nhúng trực tiếp `WorkflowCreateForm` khi `[]`), `CreateWorkflowDialog`, `WorkflowListTable` (lọc trạng thái `Tất cả`/`Nháp`/`Hoạt động`/`Ngưng hoạt động` & tìm kiếm theo tên/mô tả phía client theo `OBS-WF-06`, chuẩn hóa `stepCount` kiểu `integer | string`, bảng desktop + thẻ dọc mobile).
   - `UC-WF-06`, `UC-WF-02`, `UC-WF-03`, `UC-WF-04` (`/workspaces/:workspaceId/workflows/:workflowId`): `WorkflowDetailPage`, `WorkflowStepsCard` (sắp xếp theo `stepOrder` tăng dần, gắn `RoleBadge` & `(Bạn)` từ danh sách thành viên workspace `UC-WS-05`), `AddWorkflowStepForm` inline khi `Draft` (chọn từ thành viên Active, nút động `Thêm bước #<nextOrder>`, cảnh báo chưa có sửa/xóa bước theo `OBS-WF-08`), `ActivateWorkflowDialog` (`Draft → Active`, khóa khi 0 bước kèm hướng dẫn) và `DeactivateWorkflowDialog` (`Active → Inactive`, cảnh báo không thể kích hoạt lại theo `BR-WF-16`) chỉ hiển thị với `Owner`/`Admin` (`BR-WF-03`).
3. **Đồng bộ chéo & Hạ tầng E2E**:
   - Cập nhật [WorkspaceHeader.tsx](../../src/features/workspaces/components/WorkspaceHeader.tsx) (tab `Quy trình`), [AppShell.tsx](../../src/layouts/AppShell.tsx) (mục `Quy trình` trong `Trong workspace`), [router.tsx](../../src/app/router.tsx) (2 route mới + tiêu đề Topbar động), [OnboardingHomeCard.tsx](../../src/features/user/components/OnboardingHomeCard.tsx) (tick xanh hoàn thành bước `2. Workflow`) và [PRODUCT.md](../../PRODUCT.md).
   - Cấu hình thêm `preview.proxy` & `server.watch.ignored` trong [vite.config.ts](../../vite.config.ts) và `--disable-gpu` trong [playwright.config.ts](../../playwright.config.ts) để Playwright E2E chạy ổn định tuyệt đối trên Windows HTTPS.

*(Không có sai lệch ngoài phạm vi so với [03-implementation-plan.md](03-implementation-plan.md).)*

---

## 2. Files Changed

### Frontend (Agent Write Scope — `frontend/`)

| Nhóm tệp | Đường dẫn | Vai trò |
| :--- | :--- | :--- |
| Config & Docs | `frontend/vite.config.ts`, `frontend/playwright.config.ts`, `frontend/PRODUCT.md`, `frontend/reports/UC-WF/{01-alignment-report,02-ui-design-report,03-implementation-plan,04-implementation-test-report}.md` | Cấu hình preview proxy/Playwright ổn định, cập nhật `PRODUCT.md`, báo cáo Gate 1–4 |
| UI Primitive & Error | `frontend/src/components/ui/textarea.tsx`, `frontend/src/lib/api-error.ts` | Primitive `Textarea` và `mapWorkflowError()` |
| Workflow Feature | `frontend/src/features/workflows/constants/workflow-status.ts`, `schemas/workflow-schemas.ts`, `hooks/useWorkflows.ts`, `components/{WorkflowStatusBadge,WorkflowCreateForm,CreateWorkflowDialog,WorkflowEmptyState,WorkflowListTable,AddWorkflowStepForm,WorkflowStepsCard,WorkflowActionDialogs}.tsx`, `pages/{WorkflowListPage,WorkflowDetailPage}.tsx` | Triển khai đầy đủ `UC-WF-01..06` |
| Cross-Module Sync | `frontend/src/features/workspaces/components/WorkspaceHeader.tsx`, `frontend/src/layouts/AppShell.tsx`, `frontend/src/app/router.tsx`, `frontend/src/features/user/components/OnboardingHomeCard.tsx` | Đồng bộ điều hướng tab/sidebar, router động, tiến độ trang chủ |
| Tests & E2E | `frontend/src/lib/__tests__/api-error.test.ts`, `frontend/src/features/workflows/tests/{WorkflowListPage,WorkflowDetailPage}.test.tsx`, `frontend/e2e/workflow.spec.ts`, `frontend/e2e/auth-user.spec.ts` | Unit/component tests Workflow, ổn định chờ heading ở `auth-user.spec.ts`, và E2E thật `workflow.spec.ts` |

### Backend & Docs ngoài `frontend/`

- **Agent modification to backend**: **0 tệp** (`git status -s -- src/ tests/` rỗng hoàn toàn).
- *(Tài liệu BA tại `docs/business-rules/BR-WF-workflow.md` và `docs/use-cases/UC-WF-01..06*.md` đã được chốt `APPROVED` tại Gate 0).*

---

## 3. Build and Automated Test Results

Tất cả lệnh bên dưới đều được chạy lại **sau lần chỉnh sửa cuối cùng** tại `frontend/`:

| Hạng mục | Lệnh thực thi | Kết quả quan sát |
| :--- | :--- | :--- |
| TypeScript + Vite Build | `npm run build` (`tsc -b && vite build`) | **PASS** — `0` lỗi TypeScript, build 1853 modules trong 3.24s (`dist/assets/index-DMkQ4-R3.js` 635.27 kB, `dist/assets/index-BT0oluad.css` 32.07 kB) |
| Unit & Component Tests | `npm test` (`vitest run`) | **PASS** — **11/11 test files passed, 43/43 tests passed** trong 9.08s (`api-error.test.ts` 10, `WorkflowListPage.test.tsx` 3, `WorkflowDetailPage.test.tsx` 3, cùng toàn bộ 27 tests regression của Auth, User và Workspace) |

---

## 4. Integration / E2E Results

- **Môi trường kiểm thử thật**:
  - Database: Docker container `approval-workflow-postgres-1` (`healthy` trên cổng `5432`).
  - Backend: ASP.NET Core `ApprovalWorkflow` chạy trên `https://localhost:7267`.
  - Frontend: `vite preview` HTTPS (`https://localhost:5173`, bản build `dist/`) proxy `/api` tới backend.
  - Browser: Playwright Chromium (`--disable-gpu`).
- **Lệnh thực thi**: `npx playwright test` (chạy đồng thời `e2e/auth-user.spec.ts`, `e2e/workspace.spec.ts`, và `e2e/workflow.spec.ts`).
- **Kết quả**: **PASS (3/3 specs passed, 0 failed)** — tổng thời gian `7791ms`.
- **Chi tiết chuỗi tích hợp thật đã kiểm chứng cho Workflow (`e2e/workflow.spec.ts`)**:
  1. Empty state `UC-WF-05.A1` tại `/workspaces/:wsId/workflows` -> tạo quy trình đầu tiên ngay từ form nhúng (`POST /api/v1/workflow/new` -> `201`) -> tự chuyển sang chi tiết (`GET /api/v1/workflow/:id/detail` -> `200`) với 0 bước và nút `Kích hoạt quy trình` ở trạng thái disable.
  2. Thêm Bước `#1` (Owner) và Bước `#2` (Member) liên tiếp bằng form inline (`POST /api/v1/workflow/step/new` -> `201`) -> danh sách hiển thị đúng thứ tự `1`, `2`, nút `Kích hoạt quy trình` được mở khóa.
  3. Kiểm tra responsive mobile `390x844` trên trang chi tiết: không tràn ngang (`scrollWidth <= clientWidth`).
  4. Kích hoạt quy trình qua hộp thoại xác nhận (`POST /api/v1/workflow/:id/activate` -> `200`) -> chuyển `Hoạt động`, ẩn form thêm bước, hiện nút `Vô hiệu hóa quy trình`.
  5. Quay lại danh sách (`GET /api/v1/workflow/:wsId` -> `200`), thử tạo quy trình trùng tên -> kiểm chứng lỗi `400 · Invalid Workflow Creation` hiển thị đúng thông báo Gate 0.
  6. Vô hiệu hóa quy trình qua hộp thoại xác nhận (`POST /api/v1/workflow/:id/deactive` -> `200`) -> chuyển `Ngưng hoạt động`, hiện cảnh báo không thể kích hoạt lại.
  7. Truy cập workflow ID không tồn tại -> hiện lỗi `404` chuẩn BA (`"Không tìm thấy quy trình phê duyệt."`).
  8. Đăng xuất Owner -> đăng nhập bằng `Member` -> tạo quy trình Draft mới và thêm bước thành công (`BR-WF-02`), đồng thời xác nhận ẩn nút `Kích hoạt quy trình` và hiển thị thông báo phân quyền (`BR-WF-03`).

---

## 5. Impeccable Quality & Craft Audit Results

1. **Automated Static Scan (`impeccable detect --json src/layouts src/features src/components src/index.css`)**:
   - Kết quả chạy cuối: **`[]` (`0` cảnh báo, `0` vi phạm)**.
2. **Visual Critique & Responsive Verification**:
   - Đã rà soát trực quan 5 ảnh chụp thật của Workflow (`wf-01-list-empty.png`, `wf-02-detail-steps-desktop.png`, `wf-03-detail-mobile.png`, `wf-04-active-desktop.png`, `wf-05-list-populated.png`):
     - Khung `max-w-5xl` + `WorkspaceHeader` `sm:min-h-10` khớp hoàn toàn khi chuyển giữa 3 tab `Tổng quan` ↔ `Quy trình` ↔ `Thành viên` (không giật/lệch ngang hay dọc).
     - Thứ tự bước tuần tự dùng số tròn `tabular-nums`, mã người duyệt `font-mono` kèm `RoleBadge`, `(Bạn)` và `CopyButton`, đọc hiểu ngay cả khi API không trả `displayName` (`OBS-WF-03`).
     - Trên mobile `390x844`, danh sách quy trình và các bước phê duyệt xếp dọc rõ ràng, không tràn ngang.
3. **Hardening & Integration Polish**:
   - Phát hiện và xử lý dứt điểm nguyên nhân gián đoạn khi chạy E2E trên Vite dev server HTTPS Windows bằng cách bổ sung `preview.proxy` trong `vite.config.ts` (giúp chạy E2E trên bản build production chỉ trong `7.79s`) và chờ heading `/login` trong `auth-user.spec.ts`.

---

## 6. Executed Test Case Matrix

| TC ID | UC Flow | Test Type | Preconditions | Steps / Action | Expected Result | Actual Result | Status |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| `TC-WF-ERR-01` | Error mapping `UC-WF-01..06` | Unit (Vitest) | `ApiError` instances | Kiểm tra `mapWorkflowError()` cho đủ 6 context (`400`, `401`, `403`, `404`, `406`, `500`) | Khớp 100% câu tiếng Việt đã chốt Gate 0 | Pass trong `api-error.test.ts` (10 tests) | **PASS** |
| `TC-WF-LIST-01` | `UC-WF-05.A1` & `UC-WF-01` | Component (RTL) | `GET /workflow/:wsId` trả `[]` | Kiểm tra empty state, validation trống, tạo workflow `201` | Điều hướng `/workspaces/:wsId/workflows/:wfId` | Pass trong `WorkflowListPage.test.tsx` | **PASS** |
| `TC-WF-LIST-02` | `UC-WF-05.Main`, `OBS-WF-06` | Component (RTL) | 3 workflow (`Draft`/`Active`/`Inactive`, `stepCount` string & number) | Lọc chip trạng thái và tìm kiếm theo mô tả ở client | Render đúng badge, số bước và lọc chính xác | Pass trong `WorkflowListPage.test.tsx` | **PASS** |
| `TC-WF-LIST-03` | `UC-WF-05.E1` | Component (RTL) | API trả `404 · Workspace not found` | Mở danh sách workflow | Hiện `"Không tìm thấy không gian làm việc."` | Pass trong `WorkflowListPage.test.tsx` | **PASS** |
| `TC-WF-DET-01` | `UC-WF-06`, `02`, `03`, `04` | Component (RTL) | Owner mở Draft 0 bước | Kiểm tra nút Activate disable -> thêm Bước #1 -> Activate (`200`) -> Deactivate (`200`) | Chuyển trạng thái tuần tự Draft → Active → Inactive, ẩn form thêm bước sau Activate | Pass trong `WorkflowDetailPage.test.tsx` | **PASS** |
| `TC-WF-DET-02` | `BR-WF-02` & `BR-WF-03` | Component (RTL) | Member mở Draft 1 bước | Kiểm tra giao diện hành động | Thấy form `Thêm bước #2`, ẩn nút `Kích hoạt` & hiện thông báo phân quyền | Pass trong `WorkflowDetailPage.test.tsx` | **PASS** |
| `TC-WF-DET-03` | `UC-WF-06.E1` | Component (RTL) | API trả `404 · Workflow not found` | Mở chi tiết workflow không tồn tại | Hiện `"Không tìm thấy quy trình phê duyệt."` | Pass trong `WorkflowDetailPage.test.tsx` | **PASS** |
| `TC-REG-ALL` | Auth + User + Workspace Regression | Unit/Comp (Vitest) | Toàn bộ test suites cũ | Chạy `npm test` sau khi cập nhật `AppShell`/`WorkspaceHeader`/`OnboardingHomeCard` | Không có regression | **43/43 tests PASS** | **PASS** |
| `TC-WF-E2E-01` | Toàn cụm Workflow + Auth + Workspace | E2E (Playwright) | Backend + PostgreSQL thật + `vite preview` | Chạy `npx playwright test` (`auth-user`, `workspace`, `workflow`) | Toàn bộ 3 kịch bản thật PASS không lỗi | **PASS (`3/3` trong 7.79s)** | **PASS** |

---

## 7. Use Case Coverage

| Use Case | Main Flow | Alternative Flows | Exception Flows | Trạng thái |
| :--- | :--- | :--- | :--- | :--- |
| `UC-WF-01` (Tạo Workflow) | Covered (RTL + E2E thật) | — *(không có)* | Covered (`E1/E2` E2E + unit, `E3` RTL, `E4/E5` unit) | **100% Covered** |
| `UC-WF-02` (Thêm bước duyệt) | Covered (RTL + E2E thật) | — *(không có)* | Covered (`E1..E7` unit map, validation RTL) | **100% Covered** |
| `UC-WF-03` (Kích hoạt Workflow) | Covered (RTL + E2E thật) | — *(không có)* | Covered (`E1..E5` unit map, guard 0 bước RTL + E2E) | **100% Covered** |
| `UC-WF-04` (Vô hiệu hóa Workflow) | Covered (RTL + E2E thật) | — *(không có)* | Covered (`E1..E5` unit map, confirm dialog E2E) | **100% Covered** |
| `UC-WF-05` (DS Workflow) | Covered (RTL + E2E thật) | Covered (`A1` empty inline create RTL + E2E) | Covered (`E1` RTL, `E2/E3` unit map) | **100% Covered** |
| `UC-WF-06` (Chi tiết Workflow) | Covered (RTL + E2E thật) | Covered (`A1` 0 bước RTL + E2E) | Covered (`E1` RTL + E2E, `E2/E3` unit map) | **100% Covered** |

---

## 8. Remaining Alignment Issues & Observations

- **0 flow bị `BLOCKED`**. Toàn bộ 6/6 Use Cases đã đối chiếu và kiểm chứng trên backend thật.
- Các quan sát backend `OBS-WF-01`..`OBS-WF-09` đều đã được human owner phê duyệt giữ nguyên ở Gate 0 và frontend xử lý nhất quán đúng hợp đồng.

---

## 9. Completion Status

```text
COMPLETE
```
