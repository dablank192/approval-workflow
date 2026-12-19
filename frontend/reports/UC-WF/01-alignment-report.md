# 01 Alignment Report — Workflow (`UC-WF-01` .. `UC-WF-06`)

> **Gate 1 Artifact (Phase 1–5)** · Trạng thái: **APPROVED (Gate 1 — 6/6 UCs ALIGNED)** — Human owner đã phê duyệt đối chiếu 3 lớp và cấu trúc điều hướng `/workspaces/:workspaceId/workflows` + `/workspaces/:workspaceId/workflows/:workflowId`.
>
> Nguồn đối chiếu:
> - **BA (Approved Gate 0)**: [BR-WF-workflow.md](../../../docs/business-rules/BR-WF-workflow.md), [UC-WF-01](../../../docs/use-cases/UC-WF-01-tao-workflow.md), [UC-WF-02](../../../docs/use-cases/UC-WF-02-them-buoc-phe-duyet.md), [UC-WF-03](../../../docs/use-cases/UC-WF-03-kich-hoat-workflow.md), [UC-WF-04](../../../docs/use-cases/UC-WF-04-vo-hieu-hoa-workflow.md), [UC-WF-05](../../../docs/use-cases/UC-WF-05-xem-danh-sach-workflow-theo-workspace.md), [UC-WF-06](../../../docs/use-cases/UC-WF-06-xem-chi-tiet-workflow.md)
> - **Runtime OpenAPI**: OpenAPI `3.1.1` lấy trực tiếp từ backend đang chạy tại `https://localhost:7267/openapi/v1.json` (và client Orval `7.21.0` trong `frontend/src/api/generated/workflow-*`)
> - **Backend (Read-Only)**: `src/ApprovalWorkflow/Feature/Workflow/**`, `WorkFlow.cs`, `WorkFlowConfig.cs`, `WorkFlowStepsConfig.cs`, `GlobalExceptionHandling.cs`

---

## 1. Scope

| Hạng mục | Chi tiết |
|---|---|
| **Use Cases** | • `UC-WF-01`: Tạo Workflow<br>• `UC-WF-02`: Thêm bước phê duyệt vào Workflow<br>• `UC-WF-03`: Kích hoạt Workflow<br>• `UC-WF-04`: Vô hiệu hóa Workflow<br>• `UC-WF-05`: Xem danh sách Workflow theo Workspace<br>• `UC-WF-06`: Xem chi tiết Workflow |
| **Business Rules** | [BR-WF-workflow.md](../../../docs/business-rules/BR-WF-workflow.md) (`BR-WF-01..05, 10..16, 20..24`) |
| **Backend Modules** | `Feature/Workflow` (`CreateWorkflow`, `AddWorkflowStep`, `ActivateWorkflow`, `DeactivateWorkflow`, `GetWorkflow`, `GetWorkflowDetail`, `Exceptions`), `Infrastructure/ErrorHandling` |
| **Backend Endpoints** | • `POST /api/v1/workflow/new` (`WorkflowCreate`)<br>• `POST /api/v1/workflow/step/new` (`WorkflowStepAdd`)<br>• `POST /api/v1/workflow/{workflowId}/activate` (`WorkflowActivate`)<br>• `POST /api/v1/workflow/{workflowId}/deactive` (`WorkflowDeactivate`)<br>• `GET /api/v1/workflow/{workspaceId}` (`WorkflowGet`)<br>• `GET /api/v1/workflow/{workflowId}/detail` (`WorkflowDetailGet`) |

---

## 2. Derived Frontend Requirements (Phase 2)

| Use Case | Màn hình / Vùng giao diện | Route đề xuất | Thành phần & Trường chính | Trạng thái UI bắt buộc |
|---|---|---|---|---|
| **UC-WF-05** | Tab / Trang Danh sách Workflow trong Workspace (`AppShell` sidebar `Trong workspace` + `WorkspaceHeader` tab `Quy trình`) | `/workspaces/:workspaceId/workflows` | Danh sách workflow sắp xếp mới nhất trước gồm `workflowName`, `description`, badge trạng thái (`Draft`/`Active`/`Inactive`), `stepCount`; lọc `status` & tìm tên ở client (`OBS-WF-06`); nút `+ Tạo quy trình` cho mọi thành viên Active (`BR-WF-02`) | Loading (skeleton), Loaded, Empty (`A1`: nhúng form hoặc CTA tạo quy trình đầu tiên), Filter Empty, Errors (`404 Workspace not found`, `400 User not belong`, `401`, `500`) |
| **UC-WF-01** | Dialog hoặc Form nhúng Tạo Workflow (mọi thành viên Active của workspace đều mở được theo `BR-WF-02`) | Dialog trên `/workspaces/:workspaceId/workflows` (và inline khi empty) | Input `name` (bắt buộc, bộ đếm UX `x/250`), Textarea `description` (bắt buộc ở API theo `BR-WF-21`), nút `Tạo quy trình` | Initial, Validation (required), Submitting (disabled + spinner), Success (`201`: thông báo + invalidate list + chuyển sang `/workspaces/:workspaceId/workflows/:workflowId`), Errors (`400 Invalid Workflow Creation`, `400 Validation`, `500`, `401`) |
| **UC-WF-06** | Trang Chi tiết Workflow | `/workspaces/:workspaceId/workflows/:workflowId` | Header tên workflow + badge trạng thái + nút hành động trạng thái (`Kích hoạt` / `Vô hiệu hóa` cho `O`/`A`); thông tin mô tả; danh sách bước tuần tự sắp theo `stepOrder` tăng dần (`stepOrder`, `stepName`, `approvalUserId` kèm sao chép & nhãn `(Bạn)` theo `OBS-WF-03`) | Loading (skeleton), Loaded, Empty steps (`A1`: hướng dẫn thêm bước đầu tiên nếu `Draft`), Errors (`404 Workflow not found`, `400 Invalid Workflow`, `401`, `500`) |
| **UC-WF-02** | Form / Dialog Thêm bước phê duyệt (chỉ hiện khi workflow đang ở trạng thái `Draft` theo `BR-WF-12`) | Trên `/workspaces/:workspaceId/workflows/:workflowId` | Input `name` (tên bước, bắt buộc, đếm UX `x/250`); Chọn `approvedUserId` từ danh sách thành viên Active của workspace (`UC-WS-05`: hiển thị `User ID`, vai trò, nhãn `(Bạn)`), hỗ trợ chọn lặp cùng người duyệt (`OBS-WF-08`) | Initial, Loading members, Validation, Submitting, Success (`201`: báo thành công + invalidate detail & list), Errors (`404`, `400 Invalid Workflow`, `400 Invalid Workflow Creation`, `400 Validation`, `500`, `401`) |
| **UC-WF-03** | Hành động Kích hoạt Workflow (chỉ hiện cho `Owner`/`Admin` khi workflow đang `Draft` theo `BR-WF-03`, `BR-WF-14`) | Trên trang Chi tiết Workflow | Nút `Kích hoạt quy trình` (có gợi ý rõ nếu `steps.length === 0`, hoặc xác nhận trước khi kích hoạt vì không thể thêm bước sau khi kích hoạt) | Idle, Disabled/Hint khi 0 bước (vẫn map lỗi `406` nếu gọi server), Confirm/Submitting, Success (`200`: `"Đã kích hoạt quy trình phê duyệt."` + invalidate detail & list), Errors (`404`, `400 User not belong`, `400 Invalid Workflow status`, `406 Invalid Workflow Activation`, `401`) |
| **UC-WF-04** | Hành động Vô hiệu hóa Workflow (chỉ hiện cho `Owner`/`Admin` khi workflow đang `Active` theo `BR-WF-03`, `BR-WF-15`) | Trên trang Chi tiết Workflow | Nút `Vô hiệu hóa quy trình` + Hộp thoại xác nhận nêu rõ hậu quả **không thể kích hoạt lại** (`BR-WF-16`) và các yêu cầu Draft sẽ không thể gửi duyệt | Idle, Confirm Dialog, Submitting, Success (`200`: `"Đã vô hiệu hóa quy trình phê duyệt."` + invalidate detail & list), Errors (`404`, `400 User not belong`, `403 Invalid Workflow Deactivation`, `400 Invalid Workflow status`, `401`) |

---

## 3. Three-Way Mapping Matrix (`BA ↔ OpenAPI ↔ Backend`)

### 3.1 `UC-WF-01` — Tạo Workflow

| Flow ID | BA Expectation | OpenAPI / Endpoint | Backend Implementation | Error Identifier | Expected FE Behavior | Alignment Status | Notes |
|---|---|---|---|---|---|---|---|
| `UC-WF-01.Main` | Nhập `name`, `description` trong workspace → tạo workflow trạng thái `Draft (0)`, trả `{ workflowId, workspaceId }` (`201`). | `POST /api/v1/workflow/new` · Body: `WorkflowCreateSubCommand { workspaceId: uuid, name: string, description: string }` (all required) · `201`: `ApiResponseOfWorkflowCreateResult`. | [`WorkflowCreate.cs#L36-L104`](../../../src/ApprovalWorkflow/Feature/Workflow/CreateWorkflow/WorkflowCreate.cs#L36-L104) · Check trùng tên, check thành viên Active, tạo `WorkFlow` (`Draft`). | — | Disable nút khi gửi; nhận `201` → báo `"Tạo quy trình phê duyệt thành công."`, invalidate danh sách và điều hướng sang chi tiết workflow vừa tạo. | **ALIGNED** | Orval: `usePostApiV1WorkflowNew`. |
| `UC-WF-01.E1` | Tên workflow trùng trong workspace. | Không khai báo `400`. | [`WorkflowCreate.cs#L72-L74`](../../../src/ApprovalWorkflow/Feature/Workflow/CreateWorkflow/WorkflowCreate.cs#L72-L74) `InvalidWorkflowCreationException` → `400`. | `(400, "Invalid Workflow Creation")` | Hiển thị: *"Tên workflow đã tồn tại trong workspace hoặc bạn không còn quyền thao tác tại workspace này."* | **ALIGNED** *(Gate 0 chốt `OBS-WF-01`)* | Trùng mã lỗi với `E2`. |
| `UC-WF-01.E2` | Không phải thành viên Active của workspace. | Không khai báo `400`. | [`WorkflowCreate.cs#L85-L87`](../../../src/ApprovalWorkflow/Feature/Workflow/CreateWorkflow/WorkflowCreate.cs#L85-L87) `InvalidWorkflowCreationException` → `400`. | `(400, "Invalid Workflow Creation")` | Map cùng thông báo gộp an toàn như `E1`. | **ALIGNED** *(Gate 0 chốt `OBS-WF-01`, `OBS-WF-02`)* | — |
| `UC-WF-01.E3` | Thiếu `name` hoặc `description`. | `required: ["workspaceId", "name", "description"]`. | Model validation ASP.NET Core → `400 ValidationProblemDetails`. | `(400, ValidationProblemDetails)` | Validate ở client (Zod); fallback `400`: *"Vui lòng nhập đầy đủ tên và mô tả quy trình."* | **ALIGNED** | — |
| `UC-WF-01.E4` | `name` > 250 ký tự. | OpenAPI không khai báo `maxLength`. | DB `HasMaxLength(250)` → DbUpdateException → `500`. | `(500, "Unknown System Error")` | Hỗ trợ đếm UX `x/250`, map `500`: *"Không thể tạo quy trình lúc này. Vui lòng thử lại sau."* | **ALIGNED** *(Gate 0 chốt `OBS-WF-07`)* | — |
| `UC-WF-01.E5` | Chưa đăng nhập / hết phiên. | Không khai báo `401`. | `[Authorize]` trên `WorkflowApi` → `401`. | `(401, *)` | Dọn cache phiên, chuyển `/login`. | **ALIGNED** | — |

### 3.2 `UC-WF-02` — Thêm bước phê duyệt vào Workflow

| Flow ID | BA Expectation | OpenAPI / Endpoint | Backend Implementation | Error Identifier | Expected FE Behavior | Alignment Status | Notes |
|---|---|---|---|---|---|---|---|
| `UC-WF-02.Main` | Nhập `name` và chọn `approvedUserId` (Active member cùng workspace) vào workflow `Draft` → tự tăng `stepOrder` từ `1`, trả `{ workflowId, workflowStepId, workflowStep }` (`201`). | `POST /api/v1/workflow/step/new` · Body: `WorkflowStepAddSubCommand { workflowId: uuid, approvedUserId: uuid, name: string }` (all required) · `201`: `ApiResponseOfWorkflowStepAddResult`. | [`WorkflowStepAdd.cs#L37-L129`](../../../src/ApprovalWorkflow/Feature/Workflow/AddWorkflowStep/WorkflowStepAdd.cs#L37-L129) · Check tồn tại, check `Draft`, check caller Active, check approver Active, `maxStepOrder + 1`. | — | Disable khi gửi; nhận `201` → báo `"Đã thêm bước phê duyệt vào quy trình."`, làm mới chi tiết & danh sách workflow. | **ALIGNED** | Orval: `usePostApiV1WorkflowStepNew`. |
| `UC-WF-02.E1` | Workflow không tồn tại. | Không khai báo `404`. | [`WorkflowStepAdd.cs#L70-L72`](../../../src/ApprovalWorkflow/Feature/Workflow/AddWorkflowStep/WorkflowStepAdd.cs#L70-L72) `WorkflowNotFoundException` → `404`. | `(404, "Workflow not found")` | Hiển thị: *"Không tìm thấy quy trình phê duyệt."* | **ALIGNED** | — |
| `UC-WF-02.E2` | Workflow không ở trạng thái Draft. | Không khai báo `400`. | [`WorkflowStepAdd.cs#L74-L76`](../../../src/ApprovalWorkflow/Feature/Workflow/AddWorkflowStep/WorkflowStepAdd.cs#L74-L76) `InvalidWorkflowException` → `400`. | `(400, "Invalid Workflow")` | UI chỉ hiện form khi `Draft`; nếu gặp lỗi hiển thị: *"Chỉ có thể thêm bước khi quy trình đang ở trạng thái Nháp (Draft)."* | **ALIGNED** | — |
| `UC-WF-02.E3/E4` | Caller hoặc approver không phải thành viên Active của workspace. | Không khai báo `400`. | [`WorkflowStepAdd.cs#L87-L102`](../../../src/ApprovalWorkflow/Feature/Workflow/AddWorkflowStep/WorkflowStepAdd.cs#L87-L102) `InvalidWorkflowCreationException` → `400`. | `(400, "Invalid Workflow Creation")` | Hiển thị: *"Bạn hoặc người phê duyệt được chọn không phải thành viên đang hoạt động của workspace."* | **ALIGNED** *(Gate 0 chốt `OBS-WF-01`)* | — |
| `UC-WF-02.E5` | Thiếu `name` hoặc `approvedUserId`. | `required: ["workflowId", "approvedUserId", "name"]`. | Model validation → `400 ValidationProblemDetails`. | `(400, ValidationProblemDetails)` | Validate ở client; fallback `400`: *"Vui lòng nhập tên bước và chọn người phê duyệt."* | **ALIGNED** | — |
| `UC-WF-02.E6` | `name` > 250 ký tự. | Không khai báo `maxLength`. | DB `HasMaxLength(250)` → `500`. | `(500, "Unknown System Error")` | Hỗ trợ đếm UX `x/250`, map `500`: *"Không thể thêm bước lúc này. Vui lòng thử lại sau."* | **ALIGNED** *(Gate 0 chốt `OBS-WF-07`)* | — |
| `UC-WF-02.E7` | Hết phiên. | Không khai báo `401`. | `[Authorize]` → `401`. | `(401, *)` | Dọn phiên, về `/login`. | **ALIGNED** | — |

### 3.3 `UC-WF-03` — Kích hoạt Workflow

| Flow ID | BA Expectation | OpenAPI / Endpoint | Backend Implementation | Error Identifier | Expected FE Behavior | Alignment Status | Notes |
|---|---|---|---|---|---|---|---|
| `UC-WF-03.Main` | `Owner`/`Admin` Active kích hoạt workflow đang `Draft` có ≥ 1 bước → chuyển sang `Active (1)` (`200`). | `POST /api/v1/workflow/{workflowId}/activate` · Path: `workflowId: uuid` (required) · Không body · `200`: `ApiResponseOfWorkflowActivateResult`. | [`WorkflowActivate.cs#L29-L94`](../../../src/ApprovalWorkflow/Feature/Workflow/ActivateWorkflow/WorkflowActivate.cs#L29-L94) · Check tồn tại, check `O`/`A` Active, check `Draft`, check `steps.Count > 0`, đặt `Active`. | — | Chỉ hiện nút với `O`/`A` khi `Draft`; nhận `200` → báo `"Đã kích hoạt quy trình phê duyệt."`, invalidate chi tiết & danh sách workflow. | **ALIGNED** | Orval: `usePostApiV1WorkflowWorkflowIdActivate`. |
| `UC-WF-03.E1` | Workflow không tồn tại. | Không khai báo `404`. | `WorkflowNotFoundException` → `404`. | `(404, "Workflow not found")` | *"Không tìm thấy quy trình phê duyệt."* | **ALIGNED** | — |
| `UC-WF-03.E2` | Không thuộc workspace, Inactive, hoặc vai trò `Member`. | Không khai báo `400`. | `UserNotInWorkspaceException` → `400`. | `(400, "User not belong in the Workspace")` | *"Bạn không có quyền kích hoạt quy trình trong workspace này."* | **ALIGNED** *(Gate 0 chốt `OBS-WF-05`)* | — |
| `UC-WF-03.E3` | Không ở trạng thái Draft. | Không khai báo `400`. | `InvalidWorkflowStatusException` → `400`. | `(400, "Invalid Workflow status")` | *"Chỉ có thể kích hoạt quy trình đang ở trạng thái Nháp (Draft)."* | **ALIGNED** | — |
| `UC-WF-03.E4` | Chưa có bước phê duyệt nào (`0` bước). | Không khai báo `406`. | `InvalidWorkflowActivationException` → `406`. | `(406, "Invalid Workflow Activation")` | *"Quy trình cần có ít nhất 1 bước phê duyệt trước khi kích hoạt."* | **ALIGNED** | — |
| `UC-WF-03.E5` | Hết phiên. | Không khai báo `401`. | `[Authorize]` → `401`. | `(401, *)` | Dọn phiên, về `/login`. | **ALIGNED** | — |

### 3.4 `UC-WF-04` — Vô hiệu hóa Workflow

| Flow ID | BA Expectation | OpenAPI / Endpoint | Backend Implementation | Error Identifier | Expected FE Behavior | Alignment Status | Notes |
|---|---|---|---|---|---|---|---|
| `UC-WF-04.Main` | `Owner`/`Admin` Active vô hiệu hóa workflow đang `Active` → chuyển sang `Inactive (2)` (`200`), không kích hoạt lại được. | `POST /api/v1/workflow/{workflowId}/deactive` · Path: `workflowId: uuid` (required) · Không body · `200`: `ApiResponseOfWorkflowDeactivateResult`. | [`WorkflowDeactivate.cs#L28-L102`](../../../src/ApprovalWorkflow/Feature/Workflow/DeactivateWorkflow/WorkflowDeactivate.cs#L28-L102) · Check tồn tại, check Active member, check `O`/`A`, check `Active`, đặt `Inactive`. | — | Chỉ hiện nút với `O`/`A` khi `Active`, có hộp thoại xác nhận nêu rõ không thể kích hoạt lại; nhận `200` → báo `"Đã vô hiệu hóa quy trình phê duyệt."`, invalidate detail & list. | **ALIGNED** | Orval: `usePostApiV1WorkflowWorkflowIdDeactive` (đúng đường dẫn `/deactive`). |
| `UC-WF-04.E1` | Workflow không tồn tại. | Không khai báo `404`. | `WorkflowNotFoundException` → `404`. | `(404, "Workflow not found")` | *"Không tìm thấy quy trình phê duyệt."* | **ALIGNED** | — |
| `UC-WF-04.E2` | Không phải thành viên Active của workspace. | Không khai báo `400`. | `UserNotInWorkspaceException` → `400`. | `(400, "User not belong in the Workspace")` | *"Bạn không có quyền thao tác trên workspace này."* | **ALIGNED** | — |
| `UC-WF-04.E3` | Thành viên Active nhưng vai trò `Member`. | Không khai báo `403`. | `InvalidWorkflowDeactivationException` → `403`. | `(403, "Invalid Workflow Deactivation")` | *"Chỉ Chủ sở hữu hoặc Quản trị viên mới có quyền vô hiệu hóa quy trình."* | **ALIGNED** *(Gate 0 chốt `OBS-WF-05`)* | — |
| `UC-WF-04.E4` | Không ở trạng thái Active. | Không khai báo `400`. | `InvalidWorkflowStatusException` → `400`. | `(400, "Invalid Workflow status")` | *"Chỉ có thể vô hiệu hóa quy trình đang ở trạng thái Hoạt động (Active)."* | **ALIGNED** | — |
| `UC-WF-04.E5` | Hết phiên. | Không khai báo `401`. | `[Authorize]` → `401`. | `(401, *)` | Dọn phiên, về `/login`. | **ALIGNED** | — |

### 3.5 `UC-WF-05` — Xem danh sách Workflow theo Workspace

| Flow ID | BA Expectation | OpenAPI / Endpoint | Backend Implementation | Error Identifier | Expected FE Behavior | Alignment Status | Notes |
|---|---|---|---|---|---|---|---|
| `UC-WF-05.Main` | Thành viên Active xem toàn bộ workflow của workspace (mới nhất trước) gồm `workflowId`, `workspaceId`, `workflowName`, `description`, `status`, `stepCount`. | `GET /api/v1/workflow/{workspaceId}` · Path: `workspaceId: uuid` (required) · `200`: `ApiResponseOfListOfWorkflowGetResult`. | [`WorkflowGet.cs#L32-L98`](../../../src/ApprovalWorkflow/Feature/Workflow/GetWorkflow/WorkflowGet.cs#L32-L98) · Check workspace tồn tại, check Active member, `OrderByDescending(CreatedAt)`. | — | Guard `data ?? []`; chuẩn hóa `Number(stepCount ?? 0)`; hiển thị danh sách kèm bộ lọc client-side theo `status` & tìm tên (`OBS-WF-06`). | **ALIGNED** | Orval: `useGetApiV1WorkflowWorkspaceId`. |
| `UC-WF-05.A1` | Workspace chưa có workflow nào → mảng rỗng `[]`. | `data: WorkflowGetResult[] \| null`. | Trả mảng rỗng `[]`. | — | Hiển thị empty state hướng dẫn tạo quy trình đầu tiên cho workspace. | **ALIGNED** | — |
| `UC-WF-05.E1` | Workspace không tồn tại. | Không khai báo `404`. | `WorkspaceNotFoundException` → `404`. | `(404, "Workspace not found")` | *"Không tìm thấy không gian làm việc."* + nút về `/workspaces`. | **ALIGNED** | — |
| `UC-WF-05.E2` | Không phải thành viên Active của workspace. | Không khai báo `400`. | `UserNotInWorkspaceException` → `400`. | `(400, "User not belong in the Workspace")` | *"Bạn không phải thành viên đang hoạt động của workspace này."* + nút về `/workspaces`. | **ALIGNED** | — |
| `UC-WF-05.E3` | Hết phiên. | Không khai báo `401`. | `[Authorize]` → `401`. | `(401, *)` | Dọn phiên, về `/login`. | **ALIGNED** | — |

### 3.6 `UC-WF-06` — Xem chi tiết Workflow

| Flow ID | BA Expectation | OpenAPI / Endpoint | Backend Implementation | Error Identifier | Expected FE Behavior | Alignment Status | Notes |
|---|---|---|---|---|---|---|---|
| `UC-WF-06.Main` | Thành viên Active xem chi tiết workflow và danh sách bước `steps` xếp theo `stepOrder` tăng dần. | `GET /api/v1/workflow/{workflowId}/detail` · Path: `workflowId: uuid` (required) · `200`: `ApiResponseOfWorkflowDetailGetResult`. | [`WorkflowDetailGet.cs#L41-L102`](../../../src/ApprovalWorkflow/Feature/Workflow/GetWorkflowDetail/WorkflowDetailGet.cs#L41-L102) · Check tồn tại, check Active member, `OrderBy(StepOrder)`. | — | Hiển thị `name`, `description`, badge `status`, và danh sách bước theo thứ tự (`approvalUserId` + sao chép + `(Bạn)` theo `OBS-WF-03`). | **ALIGNED** | Orval: `useGetApiV1WorkflowWorkflowIdDetail`. |
| `UC-WF-06.A1` | Workflow Draft chưa có bước nào → `steps: []`. | `steps: WorkflowStepDetailGetResult[]`. | Trả danh sách `steps` rỗng `[]`. | — | Hiển thị empty state ở vùng danh sách bước + gợi ý thêm bước đầu tiên nếu đang `Draft`. | **ALIGNED** | — |
| `UC-WF-06.E1` | Workflow không tồn tại. | Không khai báo `404`. | `WorkflowNotFoundException` → `404`. | `(404, "Workflow not found")` | *"Không tìm thấy quy trình phê duyệt."* + nút quay về danh sách quy trình. | **ALIGNED** | — |
| `UC-WF-06.E2` | Không phải thành viên Active của workspace. | Không khai báo `400`. | `InvalidWorkflowException` → `400`. | `(400, "Invalid Workflow")` | *"Bạn không có quyền xem quy trình phê duyệt này."* + nút quay về `/workspaces`. | **ALIGNED** | — |
| `UC-WF-06.E3` | Hết phiên. | Không khai báo `401`. | `[Authorize]` → `401`. | `(401, *)` | Dọn phiên, về `/login`. | **ALIGNED** | — |

---

## 4. Error Mapping (Theo quy tắc chung `(HTTP status, detail)` + ngữ cảnh)

| Endpoint / Context | HTTP | `ProblemDetails.detail` | BA Condition | Expected FE Message |
|---|---|---|---|---|
| `workflowCreate` (`POST /workflow/new`) | `400` | `"Invalid Workflow Creation"` | Trùng tên hoặc không thuộc workspace (`UC-WF-01.E1/E2`) | *"Tên workflow đã tồn tại trong workspace hoặc bạn không còn quyền thao tác tại workspace này."* |
| `workflowCreate` | `400` | ValidationProblemDetails | Thiếu `name` / `description` (`UC-WF-01.E3`) | *"Vui lòng nhập đầy đủ tên và mô tả quy trình."* |
| `workflowCreate` | `500` / khác | `"Unknown System Error"` | `name` > 250 hoặc lỗi hệ thống (`UC-WF-01.E4`) | *"Không thể tạo quy trình lúc này. Vui lòng thử lại sau."* |
| `workflowStepAdd` (`POST /workflow/step/new`) | `404` | `"Workflow not found"` | Workflow không tồn tại (`UC-WF-02.E1`) | *"Không tìm thấy quy trình phê duyệt."* |
| `workflowStepAdd` | `400` | `"Invalid Workflow"` | Workflow không phải Draft (`UC-WF-02.E2`) | *"Chỉ có thể thêm bước khi quy trình đang ở trạng thái Nháp (Draft)."* |
| `workflowStepAdd` | `400` | `"Invalid Workflow Creation"` | Caller hoặc approver không phải Active member (`UC-WF-02.E3/E4`) | *"Bạn hoặc người phê duyệt được chọn không phải thành viên đang hoạt động của workspace."* |
| `workflowStepAdd` | `400` | ValidationProblemDetails | Thiếu `name` / `approvedUserId` (`UC-WF-02.E5`) | *"Vui lòng nhập tên bước và chọn người phê duyệt."* |
| `workflowStepAdd` | `500` / khác | `"Unknown System Error"` | `name` > 250 hoặc lỗi hệ thống (`UC-WF-02.E6`) | *"Không thể thêm bước lúc này. Vui lòng thử lại sau."* |
| `workflowActivate` (`POST /workflow/{id}/activate`) | `404` | `"Workflow not found"` | Workflow không tồn tại (`UC-WF-03.E1`) | *"Không tìm thấy quy trình phê duyệt."* |
| `workflowActivate` | `400` | `"User not belong in the Workspace"` | Không thuộc workspace / Inactive / chỉ là Member (`UC-WF-03.E2`) | *"Bạn không có quyền kích hoạt quy trình trong workspace này."* |
| `workflowActivate` | `400` | `"Invalid Workflow status"` | Không phải Draft (`UC-WF-03.E3`) | *"Chỉ có thể kích hoạt quy trình đang ở trạng thái Nháp (Draft)."* |
| `workflowActivate` | `406` | `"Invalid Workflow Activation"` | Workflow có `0` bước (`UC-WF-03.E4`) | *"Quy trình cần có ít nhất 1 bước phê duyệt trước khi kích hoạt."* |
| `workflowDeactivate` (`POST /workflow/{id}/deactive`) | `404` | `"Workflow not found"` | Workflow không tồn tại (`UC-WF-04.E1`) | *"Không tìm thấy quy trình phê duyệt."* |
| `workflowDeactivate` | `400` | `"User not belong in the Workspace"` | Không phải Active member (`UC-WF-04.E2`) | *"Bạn không có quyền thao tác trên workspace này."* |
| `workflowDeactivate` | `403` | `"Invalid Workflow Deactivation"` | Thành viên Active nhưng vai trò `Member` (`UC-WF-04.E3`) | *"Chỉ Chủ sở hữu hoặc Quản trị viên mới có quyền vô hiệu hóa quy trình."* |
| `workflowDeactivate` | `400` | `"Invalid Workflow status"` | Không phải Active (`UC-WF-04.E4`) | *"Chỉ có thể vô hiệu hóa quy trình đang ở trạng thái Hoạt động (Active)."* |
| `workflowList` (`GET /workflow/{workspaceId}`) | `404` | `"Workspace not found"` | Workspace không tồn tại (`UC-WF-05.E1`) | *"Không tìm thấy không gian làm việc."* |
| `workflowList` | `400` | `"User not belong in the Workspace"` | Không phải Active member (`UC-WF-05.E2`) | *"Bạn không phải thành viên đang hoạt động của workspace này."* |
| `workflowDetail` (`GET /workflow/{id}/detail`) | `404` | `"Workflow not found"` | Workflow không tồn tại (`UC-WF-06.E1`) | *"Không tìm thấy quy trình phê duyệt."* |
| `workflowDetail` | `400` | `"Invalid Workflow"` | Không phải Active member (`UC-WF-06.E2`) | *"Bạn không có quyền xem quy trình phê duyệt này."* |
| Mọi endpoint `/workflow/*` | `401` | Bất kỳ | Hết phiên (`BR-AUTH-08`) | *"Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."* (redirect `/login`) |

---

## 5. Contract Gaps (Quan sát từ Runtime OpenAPI `3.1.1`)

| # | Loại Gap | Chi tiết quan sát được trong Runtime OpenAPI | Ảnh hưởng & Cách xử lý phía Frontend | Có Block không? |
|---|---|---|---|---|
| **G1** | Missing Error Responses & `ProblemDetails` | OpenAPI chỉ khai báo `200`/`201`, thiếu `400`, `401`, `403`, `404`, `406`, `500`. | Dùng `customFetch` + `mapWorkflowError()` theo bảng mục 4. | **Không** |
| **G2** | Missing `operationId` ở 6/6 endpoint | Không endpoint nào đặt `Name = "..."`. | Dùng tên hàm Orval chuẩn (`usePostApiV1WorkflowNew`, `useGetApiV1WorkflowWorkspaceId`, `useGetApiV1WorkflowWorkflowIdDetail`, `usePostApiV1WorkflowStepNew`, `usePostApiV1WorkflowWorkflowIdActivate`, `usePostApiV1WorkflowWorkflowIdDeactive`). | **Không** |
| **G3** | `WorkflowStatus` không có enum names | OpenAPI phát `{ "type": "integer" }`. | Map hằng số `0 -> Draft (Nháp)`, `1 -> Active (Hoạt động)`, `2 -> Inactive (Ngưng hoạt động)` theo `BR-WF`. | **Không** |
| **G4** | `stepCount`, `stepOrder`, `workflowStep` có union `integer \| string` | OpenAPI `3.1.1` từ .NET 10 phát `type: ["integer", "string"]` (hoặc kèm `"null"`). | FE ép kiểu an toàn qua `Number(value ?? 0)` khi hiển thị và so sánh. | **Không** |
| **G5** | Nullability trong `WorkflowGetResult` & `WorkflowDetailGetResult` | Các trường DTO đều có kiểu `["null", "string"]` / nullable union. | FE dùng fallback an toàn (`?? '—'`, `steps ?? []`). | **Không** |
| **G6** | Chính tả đường dẫn `/deactive` & thiếu `maxLength: 250` | Endpoint vô hiệu hóa là `/deactive`; OpenAPI không ghi `maxLength: 250`. | Gọi đúng client Orval (`/deactive`); hiển thị bộ đếm UX `x/250` và map lỗi `500` an toàn (`OBS-WF-07`). | **Không** |

---

## 6. Open Questions (Xác nhận nhẹ tại Gate 1)

1. **Vị trí điều hướng Cụm Workflow trong `AppShell` & `WorkspaceHeader`**:
   - Đề xuất thêm tab thứ 3 **`Quy trình`** (`/workspaces/:workspaceId/workflows`) vào `WorkspaceHeader` (cạnh `Tổng quan` và `Thành viên`) và mục **`Quy trình`** vào nhóm `Trong workspace` ở Sidebar `AppShell`, còn chi tiết quy trình nằm tại `/workspaces/:workspaceId/workflows/:workflowId`.
   - Bạn có đồng ý cấu trúc route & điều hướng này để chuyển sang **Phase 6–7 (UI Design với Impeccable)** không?

---

## 7. Proposed Mapping & Readiness Conclusion

- **Tổng trạng thái alignment**: **ALIGNED (`6/6` Use Cases, `0` flow bị `BLOCKED`)** — toàn bộ 6 Orval hooks đã tồn tại sẵn trong `frontend/src/api/generated/workflow-*` và khớp 100% với runtime OpenAPI `3.1.1` (không cần sửa backend hay regen Orval).
- **Trạng thái Gate 1**: **APPROVED** — Đã mở khóa chuyển sang **Phase 6–7 (UI Design với Impeccable)** tại [02-ui-design-report.md](02-ui-design-report.md).
