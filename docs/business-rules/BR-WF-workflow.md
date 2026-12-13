# BR-WF — Business Rules: Quản lý Quy trình (Workflow)

> [!WARNING]
> **Trạng thái: DRAFT — reverse-engineered from backend.**
> Tài liệu này được trích xuất từ mã nguồn backend (`main` commit `b1c99ab`, branch `docs/ba-reverse-engineering`), **chưa phải** nguồn sự thật nghiệp vụ.
> Human owner phải duyệt / sửa từng rule. Mọi rule bị owner bác bỏ sẽ trở thành **Alignment Issue** với backend.
> Các hành vi đáng ngờ của backend **không** được ghi thành rule — xem mục [Backend Observations](#6-backend-observations).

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

## 6. Backend Observations

> [!IMPORTANT]
> Đây là các hành vi backend **đáng ngờ, thiếu, hoặc chưa rõ ý đồ**. Chúng **không** phải business rule.

| ID | Mức | Quan sát | Ảnh hưởng tới Frontend | Câu hỏi cho owner |
|---|---|---|---|---|
| OBS-WF-01 | 🔴 Cao | **Không có mã lỗi ổn định (`errorCode`)**. Trong `WorkflowCreate.cs`, cả lỗi trùng tên workflow lẫn lỗi user không thuộc workspace đều ném `InvalidWorkflowCreationException` (`400 · "Invalid Workflow Creation"`). Trong `WorkflowStepAdd.cs`, cả user hiện tại không thuộc workspace và approver không thuộc workspace đều ném cùng exception `400`. | Frontend không phân biệt được nguyên nhân lỗi để hiển thị thông báo chính xác (vd trùng tên vs không có quyền vs approver không hợp lệ). | Backend có bổ sung `errorCode` ổn định không? |
| OBS-WF-02 | 🟠 TB | Trong `WorkflowCreate.cs`, backend kiểm tra **trùng tên workflow TRƯỚC khi kiểm tra quyền thành viên workspace**. Người ngoài workspace vẫn dò được tên workflow đã tồn tại hay chưa. | Dễ lộ thông tin tên workflow cho người ngoài. | Đảo thứ tự check quyền lên trước? |
| OBS-WF-03 | 🟠 TB | Chi tiết workflow (`GET /api/v1/workflow/{workflowId}/detail`) chỉ trả `approvalUserId` (`Guid`), không có `displayName`/`email` của người duyệt. | Thành viên `Member` xem chi tiết workflow không thấy tên người duyệt các bước (chỉ thấy UUID). | Nhúng `approverDisplayName` vào `WorkflowStepDetailGetResult`? |
| OBS-WF-04 | ❓ Nghiệp vụ | **`Member` thường** được phép tạo workflow Draft và thêm bước vào workflow Draft của người khác trong workspace (không kiểm tra `CreatedBy`), nhưng **không** được kích hoạt/vô hiệu hóa workflow. Ngoài ra không thể kích hoạt lại workflow `Inactive`. | Cần xác nhận: `Member` có thực sự được tạo workflow & thêm bước vào workflow bất kỳ trong workspace không? | Đúng ý đồ hay chỉ Owner/Admin mới được tạo/sửa workflow? |
| OBS-WF-05 | 🟡 Thấp | Lỗi phân quyền ở `Activate` và `Deactivate` không đồng nhất: `Activate` gộp chung điều kiện `(Admin \|\| Owner)` với kiểm tra thành viên nên trả **`400` `UserNotInWorkspaceException`**, trong khi `Deactivate` tách riêng nên `Member` thường nhận **`403` `InvalidWorkflowDeactivationException`**. Ngoài ra đường dẫn là `deactive` (thiếu chữ `at`). | Hai nút trên cùng một màn hình trả HTTP status và detail khác nhau cho cùng lỗi thiếu quyền. | Thống nhất `403` cho cả `Activate`? |
| OBS-WF-06 | 🟡 Thấp | `WorkflowGet` dùng route `[HttpGet("{workspaceId}")]` thiếu ràng buộc `:guid`; nếu truyền path sai kiểu Guid không khớp route chuẩn. Không có query filter theo `status`. | Cần đảm bảo gọi đúng Guid; frontend tự lọc `Active` nếu chỉ muốn hiện workflow khả dụng khi tạo Request. | — |
| OBS-WF-07 | 🟡 Thấp | Tên workflow / tên bước > 250 ký tự không validate trước → lỗi DB → **HTTP 500**. `Activate` và `Deactivate` không cập nhật `UpdatedAt`. `Description` non-nullable ở API nhưng nullable ở DB. | Tên dài gây lỗi 500; form cần biết `Description` bắt buộc hay tùy chọn. | Validate độ dài và làm rõ `Description`? |
| OBS-WF-08 | ❓ Nghiệp vụ | `WorkflowStepAdd` không chặn gán cùng một người duyệt cho nhiều bước liên tiếp hoặc bước bất kỳ, và chưa có endpoint sửa/xóa bước khi workflow còn Draft. | Nếu lỡ thêm sai bước trong Draft, người dùng không có cách xóa hay sửa lại qua UI. | Có dự định thêm sửa/xóa bước khi Draft? |
| OBS-WF-09 | ℹ️ Thông tin | Integration tests (`WorkflowCreateTest`, `WorkflowStepAddTest`, `WorkflowActivateTest`, `WorkflowDeactivateTest`, `WorkflowGetTest`, `WorkflowDetailGetTest`) chỉ có **1 happy path** mỗi endpoint. | Cần kiểm chứng runtime các nhánh lỗi ở Phase 3. | — |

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
