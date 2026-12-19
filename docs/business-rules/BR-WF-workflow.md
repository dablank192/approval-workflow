# BR-WF — Business Rules: Quản lý Quy trình (Workflow)

> [!NOTE]
> **Trạng thái: APPROVED (Gate 0 — nguồn sự thật nghiệp vụ cho Phase 1).**
> Đã được human owner duyệt giữ nguyên toàn bộ quy tắc, hiện trạng backend (`OBS-WF-01..09`) và thông báo người dùng trên nhánh `feat/workflow`.

| Thuộc tính | Giá trị |
|---|---|
| Module | Workflow (`src/ApprovalWorkflow/Feature/Workflow`) |
| Use case liên quan | [UC-WF-01](../use-cases/UC-WF-01-tao-workflow.md), [UC-WF-02](../use-cases/UC-WF-02-them-buoc-phe-duyet.md), [UC-WF-03](../use-cases/UC-WF-03-kich-hoat-workflow.md), [UC-WF-04](../use-cases/UC-WF-04-vo-hieu-hoa-workflow.md), [UC-WF-05](../use-cases/UC-WF-05-xem-danh-sach-workflow-theo-workspace.md), [UC-WF-06](../use-cases/UC-WF-06-xem-chi-tiet-workflow.md) |
| Độ tin cậy dẫn chứng | Code handler & entity (cao) · Integration test chỉ cover happy path (xem OBS-WF-09) |

---

## 1. Thuật ngữ

| Thuật ngữ | Định nghĩa |
|---|---|
| Workflow | Mẫu quy trình phê duyệt thuộc một workspace (`WorkFlow`). |
| Bước workflow (`WorkFlowSteps`) | Một bước phê duyệt theo thứ tự tuần tự trong workflow, gắn với một người phê duyệt (`ApprovedUserId`). |

---

## 2. Trạng thái Workflow (`WorkflowStatus`)

> [!NOTE]
> `Program.cs` không cấu hình `JsonStringEnumConverter`, nên `WorkflowStatus` trong JSON trả về kiểu số nguyên (`0`, `1`, `2`) *(Suy luận — cần xác minh runtime OpenAPI ở Phase 3)*.

| Giá trị Enum (int) | Tên | Ý nghĩa | Trạng thái kết thúc? |
|---|---|---|---|
| `0` | Draft | Mới tạo, được phép thêm bước phê duyệt, **chưa** thể gửi duyệt yêu cầu | Không |
| `1` | Active | Đã kích hoạt; cho phép gửi duyệt yêu cầu ([UC-REQ-02](../use-cases/UC-REQ-02-gui-duyet-yeu-cau.md)) | Không |
| `2` | Inactive | Đã vô hiệu hóa; không thể gửi duyệt yêu cầu mới | Có *(trong code hiện tại — xem OBS-WF-04)* |

```mermaid
stateDiagram-v2
    [*] --> Draft: UC-WF-01 Tạo workflow
    Draft --> Draft: UC-WF-02 Thêm bước
    Draft --> Active: UC-WF-03 Kích hoạt (≥ 1 bước)
    Active --> Inactive: UC-WF-04 Vô hiệu hóa
    Inactive --> [*]
```

Dẫn chứng: [WorkFlow.cs](../../src/ApprovalWorkflow/Infrastructure/Persistence/Entities/WorkFlow.cs)

---

## 3. Quy tắc quyền truy cập

| ID | Quy tắc | Áp dụng cho | Độ chắc chắn | Dẫn chứng |
|---|---|---|---|---|
| BR-WF-01 | Mọi endpoint trong module `Workflow` yêu cầu người dùng đã đăng nhập (`[Authorize]`). | UC-WF-01..06 | Code | [WorkflowApi.cs#L8](../../src/ApprovalWorkflow/Feature/Workflow/WorkflowApi.cs#L8) |
| BR-WF-02 | Mọi thành viên **Active** (kể cả `Member`) của workspace đều được tạo workflow mới, thêm bước vào workflow Draft, xem danh sách workflow và xem chi tiết workflow của workspace đó. | UC-WF-01, 02, 05, 06 | Code | [WorkflowCreate.cs#L76-L87](../../src/ApprovalWorkflow/Feature/Workflow/CreateWorkflow/WorkflowCreate.cs#L76-L87), [WorkflowStepAdd.cs#L78-L89](../../src/ApprovalWorkflow/Feature/Workflow/AddWorkflowStep/WorkflowStepAdd.cs#L78-L89), [WorkflowGet.cs#L63-L76](../../src/ApprovalWorkflow/Feature/Workflow/GetWorkflow/WorkflowGet.cs#L63-L76), [WorkflowDetailGet.cs#L69-L77](../../src/ApprovalWorkflow/Feature/Workflow/GetWorkflowDetail/WorkflowDetailGet.cs#L69-L77) |
| BR-WF-03 | Chỉ thành viên **Active** có vai trò **Owner (`O`)** hoặc **Admin (`A`)** của workspace mới được kích hoạt (`activate`) hoặc vô hiệu hóa (`deactive`) workflow. | UC-WF-03, UC-WF-04 | Code | [WorkflowActivate.cs#L64-L76](../../src/ApprovalWorkflow/Feature/Workflow/ActivateWorkflow/WorkflowActivate.cs#L64-L76), [WorkflowDeactivate.cs#L74-L88](../../src/ApprovalWorkflow/Feature/Workflow/DeactivateWorkflow/WorkflowDeactivate.cs#L74-L88) |
| BR-WF-04 | Người được gán làm người phê duyệt cho bước workflow (`approvedUserId`) phải là thành viên **Active** của chính workspace chứa workflow đó. | UC-WF-02 | Code | [WorkflowStepAdd.cs#L91-L102](../../src/ApprovalWorkflow/Feature/Workflow/AddWorkflowStep/WorkflowStepAdd.cs#L91-L102) |
| BR-WF-05 | Chấp nhận map lỗi cho module Workflow theo cặp `(HTTP status, detail)` (tương tự Auth + User và Workspace) khi một mã lỗi `400 · "Invalid Workflow Creation"` dùng chung cho nhiều nguyên nhân (`OBS-WF-01`). | Toàn module | Chốt Gate 0 | — |

---

## 4. Quy tắc trạng thái & quy trình

| ID | Quy tắc | Áp dụng cho | Độ chắc chắn | Dẫn chứng |
|---|---|---|---|---|
| BR-WF-10 | Tên workflow là **duy nhất trong phạm vi một workspace** (so sánh chính xác chuỗi). | UC-WF-01 | Code | [WorkflowCreate.cs#L65-L74](../../src/ApprovalWorkflow/Feature/Workflow/CreateWorkflow/WorkflowCreate.cs#L65-L74) |
| BR-WF-11 | Workflow mới tạo luôn ở trạng thái **Draft (`0`)**. | UC-WF-01 | Code | [WorkFlow.cs](../../src/ApprovalWorkflow/Infrastructure/Persistence/Entities/WorkFlow.cs), [WorkflowCreate.cs#L89-L95](../../src/ApprovalWorkflow/Feature/Workflow/CreateWorkflow/WorkflowCreate.cs#L89-L95) |
| BR-WF-12 | Chỉ thêm được bước phê duyệt khi workflow đang ở trạng thái **Draft**. | UC-WF-02 | Code | [WorkflowStepAdd.cs#L74-L76](../../src/ApprovalWorkflow/Feature/Workflow/AddWorkflowStep/WorkflowStepAdd.cs#L74-L76) |
| BR-WF-13 | Thứ tự bước (`stepOrder`) tự động tăng tuần tự bắt đầu từ `1` (`maxStepOrder + 1`), duy nhất trong một workflow. | UC-WF-02 | Code | [WorkflowStepAdd.cs#L105-L118](../../src/ApprovalWorkflow/Feature/Workflow/AddWorkflowStep/WorkflowStepAdd.cs#L105-L118), [WorkFlowStepsConfig.cs](../../src/ApprovalWorkflow/Infrastructure/Persistence/Configuration/WorkFlowStepsConfig.cs) |
| BR-WF-14 | Chỉ kích hoạt được workflow đang **Draft** và có **ít nhất 1 bước** phê duyệt. | UC-WF-03 | Code | [WorkflowActivate.cs#L78-L84](../../src/ApprovalWorkflow/Feature/Workflow/ActivateWorkflow/WorkflowActivate.cs#L78-L84) |
| BR-WF-15 | Chỉ vô hiệu hóa được workflow đang ở trạng thái **Active**. | UC-WF-04 | Code | [WorkflowDeactivate.cs#L91-L93](../../src/ApprovalWorkflow/Feature/Workflow/DeactivateWorkflow/WorkflowDeactivate.cs#L91-L93) |
| BR-WF-16 | Không có thao tác sửa tên/mô tả workflow, sửa/xóa/đổi thứ tự bước workflow, hay kích hoạt lại workflow `Inactive`. | Toàn module | Suy luận (không có endpoint) | — |

---

## 5. Quy tắc dữ liệu

| ID | Quy tắc | Độ chắc chắn | Dẫn chứng |
|---|---|---|---|
| BR-WF-20 | **Tên workflow (`name`)**: bắt buộc, tối đa **250 ký tự**. | Bắt buộc: Suy luận · 250: Code (DB) | [WorkflowCreate.cs#L22](../../src/ApprovalWorkflow/Feature/Workflow/CreateWorkflow/WorkflowCreate.cs#L22), [WorkFlowConfig.cs](../../src/ApprovalWorkflow/Infrastructure/Persistence/Configuration/WorkFlowConfig.cs) |
| BR-WF-21 | **Mô tả workflow (`description`)**: bắt buộc ở tầng API (`string` non-nullable), không giới hạn độ dài (DB cho phép null). | Suy luận | [WorkflowCreate.cs#L23](../../src/ApprovalWorkflow/Feature/Workflow/CreateWorkflow/WorkflowCreate.cs#L23), [WorkFlowConfig.cs](../../src/ApprovalWorkflow/Infrastructure/Persistence/Configuration/WorkFlowConfig.cs) |
| BR-WF-22 | **Tên bước (`name`)**: bắt buộc, tối đa **250 ký tự**. | Bắt buộc: Suy luận · 250: Code (DB) | [WorkflowStepAdd.cs#L23](../../src/ApprovalWorkflow/Feature/Workflow/AddWorkflowStep/WorkflowStepAdd.cs#L23), [WorkFlowStepsConfig.cs](../../src/ApprovalWorkflow/Infrastructure/Persistence/Configuration/WorkFlowStepsConfig.cs) |
| BR-WF-23 | Danh sách workflow theo workspace sắp xếp **mới nhất trước** (`CreatedAt` giảm dần); gồm tất cả trạng thái kèm `stepCount`. | Code | [WorkflowGet.cs#L78-L95](../../src/ApprovalWorkflow/Feature/Workflow/GetWorkflow/WorkflowGet.cs#L78-L95) |
| BR-WF-24 | Chi tiết workflow trả danh sách bước sắp xếp theo **`stepOrder` tăng dần**. | Code | [WorkflowDetailGet.cs#L89-L96](../../src/ApprovalWorkflow/Feature/Workflow/GetWorkflowDetail/WorkflowDetailGet.cs#L89-L96) |

---

## 6. Backend Observations (Đã chốt tại Gate 0)

> [!NOTE]
> Toàn bộ các quan sát dưới đây đã được human owner duyệt **giữ nguyên hiện trạng backend** tại Gate 0; Frontend xử lý an toàn đúng theo hợp đồng hiện có.

| ID | Mức | Quan sát | Quyết định Gate 0 & Ảnh hưởng tới Frontend |
|---|---|---|---|
| OBS-WF-01 | ✅ Đã chốt (Giữ BE) | `WorkflowCreate.cs` dùng chung `400 · "Invalid Workflow Creation"` cho cả trùng tên workflow lẫn caller không thuộc workspace; `WorkflowStepAdd.cs` dùng chung cho cả caller và approver không thuộc workspace. | FE map theo cặp `(HTTP status, detail)` sang thông báo gộp an toàn theo ngữ cảnh màn hình. |
| OBS-WF-02 | ✅ Đã chốt (Giữ BE) | `WorkflowCreate.cs` kiểm tra trùng tên workflow trước khi kiểm tra quyền thành viên workspace. | Giữ nguyên hiện trạng BE; FE chỉ mở màn hình tạo workflow bên trong workspace mà người dùng đang là thành viên Active. |
| OBS-WF-03 | ✅ Đã chốt (Giữ BE) | `GET /api/v1/workflow/{workflowId}/detail` chỉ trả `approvalUserId` (`Guid`), không trả `displayName`/`email`. | FE hiển thị `approvalUserId` (rút gọn/sao chép + gắn `(Bạn)` nếu trùng người dùng hiện tại) và chọn người duyệt từ danh sách thành viên Active của workspace (`UC-WS-05`). |
| OBS-WF-04 | ✅ Đã chốt (Giữ BE) | `Member` thường được tạo workflow Draft và thêm bước vào workflow Draft bất kỳ trong workspace, nhưng không được Activate/Deactivate; workflow `Inactive` không thể bật lại. | Giữ đúng phân quyền hiện tại của BE (`BR-WF-02`, `BR-WF-03`, `BR-WF-16`). |
| OBS-WF-05 | ✅ Đã chốt (Giữ BE) | `Member` bị `Activate` trả `400 · "User not belong in the Workspace"`, còn `Deactivate` trả `403 · "Invalid Workflow Deactivation"`. Đường dẫn là `deactive`. | FE ẩn nút Activate/Deactivate đối với `Member`, map đủ cả `400` và `403`, gọi đúng endpoint `/deactive` từ Orval. |
| OBS-WF-06 | ✅ Đã chốt (Giữ BE) | `WorkflowGet` thiếu ràng buộc `:guid` ở route và không có query filter theo `status`. | FE bảo đảm truyền `workspaceId` hợp lệ và thực hiện lọc `status` (`Draft`/`Active`/`Inactive`) ở phía client. |
| OBS-WF-07 | ✅ Đã chốt (Giữ BE) | Tên workflow / tên bước > 250 ký tự gây lỗi DB `500`; `Activate`/`Deactivate` không cập nhật `UpdatedAt`; `Description` bắt buộc ở API nhưng nullable ở DB. | FE yêu cầu nhập `description`, hỗ trợ đếm UX ≤ 250 ký tự cho `name`, và map lỗi `500` an toàn. |
| OBS-WF-08 | ✅ Đã chốt (Giữ BE) | Cho phép gán trùng approver cho nhiều bước; chưa có endpoint sửa/xóa bước khi Draft. | Phạm vi Workflow hiện tại chỉ có thêm bước tuần tự (`UC-WF-02`), không hiển thị nút sửa/xóa bước. |
| OBS-WF-09 | ℹ️ Ghi nhận | Integration tests backend chỉ cover 1 happy path mỗi endpoint. | FE tự cover các luồng lỗi và phân quyền trong unit/component/E2E tests. |

---

## 7. Bảng tra cứu lỗi backend (module Workflow)

| Exception | HTTP | `detail` | Phát sinh tại |
|---|---|---|---|
| `InvalidWorkflowCreationException` | 400 | `Invalid Workflow Creation` | Tạo workflow (2 nguyên nhân), Thêm bước (2 nguyên nhân) |
| `WorkflowNotFoundException` | 404 | `Workflow not found` | Thêm bước, Kích hoạt, Vô hiệu hóa, Chi tiết |
| `WorkspaceNotFoundException` | 404 | `Workspace not found` | Danh sách workflow theo workspace |
| `InvalidWorkflowException` | 400 | `Invalid Workflow` | Thêm bước (không phải Draft), Chi tiết (không thuộc workspace) |
| `UserNotInWorkspaceException` | 400 | `User not belong in the Workspace` | Kích hoạt (không thuộc / không phải Admin\|Owner), Vô hiệu hóa, Danh sách |
| `InvalidWorkflowStatusException` | 400 | `Invalid Workflow status` | Kích hoạt (không phải Draft), Vô hiệu hóa (không phải Active) |
| `InvalidWorkflowActivationException` | 406 | `Invalid Workflow Activation` | Kích hoạt (0 bước) |
| `InvalidWorkflowDeactivationException` | 403 | `Invalid Workflow Deactivation` | Vô hiệu hóa (không phải Admin\|Owner) |
| Lỗi validate model (framework) | 400 | ValidationProblemDetails (`errors` theo trường) | Tạo workflow, Thêm bước (Suy luận) |
| Bất kỳ lỗi không xác định | 500 | `Unknown System Error` | Mọi endpoint |
| Thiếu / hết hạn cookie `access_token` | 401 | (middleware JWT) | Mọi endpoint |

Dẫn chứng: [GlobalExceptionHandling.cs](../../src/ApprovalWorkflow/Infrastructure/ErrorHandling/GlobalExceptionHandling.cs)
