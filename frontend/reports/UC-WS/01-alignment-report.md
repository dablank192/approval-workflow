# 01 Alignment Report — Workspace (`UC-WS-01` .. `UC-WS-05`)

> **Gate 1 Artifact (Phase 1–5)** · Trạng thái: **APPROVED (Gate 1 — 5/5 UCs ALIGNED)** — Human owner đã sửa `WorkspaceGet.cs#L35` sang `[FromRoute] WorkspaceGetSubQuery req` (gỡ bỏ hoàn toàn `requestBody` trên HTTP `GET`), kiểm chứng lại runtime OpenAPI `3.1.1`, regen Orval (`workspace-get.ts`), và phê duyệt phạm vi UX cụm Workspace.
>
> Nguồn đối chiếu:
> - **BA (Approved Gate 0)**: [BR-WS-workspace.md](../../../docs/business-rules/BR-WS-workspace.md), [UC-WS-01](../../../docs/use-cases/UC-WS-01-tao-workspace.md), [UC-WS-02](../../../docs/use-cases/UC-WS-02-xem-danh-sach-workspace-cua-toi.md), [UC-WS-03](../../../docs/use-cases/UC-WS-03-xem-chi-tiet-workspace.md), [UC-WS-04](../../../docs/use-cases/UC-WS-04-them-thanh-vien-vao-workspace.md), [UC-WS-05](../../../docs/use-cases/UC-WS-05-xem-danh-sach-thanh-vien-workspace.md), [UC-USER-02](../../../docs/use-cases/UC-USER-02-tra-cuu-nguoi-dung.md)
> - **Runtime OpenAPI**: OpenAPI `3.1.1` lấy trực tiếp từ backend đang chạy tại `https://localhost:7267/openapi/v1.json` (và client Orval đã sinh trong [endpoints](../../src/api/generated))
> - **Backend (Read-Only)**: `src/ApprovalWorkflow/Feature/Workspace/*`, `WorkSpaceConfig.cs`, `WorkSpaceMemberConfig.cs`, `WorkSpaceMember.cs`, `GlobalExceptionHandling.cs`

---

## 1. Scope

| Hạng mục | Chi tiết |
|---|---|
| **Use Cases** | • `UC-WS-01`: Tạo Workspace<br>• `UC-WS-02`: Xem danh sách Workspace của tôi<br>• `UC-WS-03`: Xem chi tiết Workspace *(Đã mở khóa & ALIGNED sau bản sửa `[FromRoute]`)*<br>• `UC-WS-04`: Thêm thành viên vào Workspace *(tích hợp với `UC-USER-02` tra cứu user đã chuẩn bị sẵn)*<br>• `UC-WS-05`: Xem danh sách thành viên Workspace |
| **Business Rules** | [BR-WS-workspace.md](../../../docs/business-rules/BR-WS-workspace.md) (`BR-WS-01..08, 10..11`) |
| **Backend Modules** | `Feature/Workspace` (`CreateWorkspace`, `GetMyWorkspace`, `GetWorkspace`, `AddMembers`, `GetAllMember`, `Exceptions`), `Infrastructure/ErrorHandling` |
| **Backend Endpoints** | • `POST /api/v1/workspace/new` (`operationId: CreateWorkspace`)<br>• `GET /api/v1/workspace` (`MyWorkspaceGet`)<br>• `GET /api/v1/workspace/{workspaceId}` (`WorkspaceGet`)<br>• `POST /api/v1/workspace/new-member` (`MemberAdd`)<br>• `GET /api/v1/workspace/members` (`GetAllMember`) |

---

## 2. Derived Frontend Requirements (Phase 2)

| Use Case | Màn hình / Vùng giao diện | Route đề xuất | Thành phần & Trường chính | Trạng thái UI bắt buộc |
|---|---|---|---|---|
| **UC-WS-01** | Modal / Dialog hoặc Trang Tạo Workspace (gọi từ Danh sách Workspace & App Shell Switcher) | `/workspaces` (dialog) hoặc `/workspaces/new` | Input `workspaceName` (bắt buộc, hỗ trợ đếm/giới hạn UX 200 ký tự), nút Tạo | Initial, Client validation (`required`), Submitting (disabled + spinner), Success (toast/banner + invalidate `GET /api/v1/workspace` + điều hướng/mở workspace mới), Error (`400`, `401`, `500`) |
| **UC-WS-02** | Trang Danh sách Workspace + Workspace Switcher trong App Shell | `/workspaces` + `AppShell` | Danh sách workspace gồm `name`, badge vai trò (`O` Chủ sở hữu / `A` Quản trị viên / `M` Thành viên), hành động mở workspace & nút "Tạo workspace mới" | Loading (skeleton cards), Loaded (grid/list + switcher), Empty state (`A1`: hướng dẫn tạo workspace đầu tiên / chờ được mời), Error (`401`, `500`/network + nút thử lại) |
| **UC-WS-03** | Phần Thông tin tổng quan Workspace *(tab Tổng quan trong Workspace Detail)* | `/workspaces/:workspaceId` | Hiển thị `name`, `workspaceId`, `createdBy`, `createdAt`, `updatedAt` (kèm vai trò hiện tại từ `UC-WS-02`) | Loading (skeleton), Loaded, Not Found / Forbidden (`404 · "Workspace not found"`), Error (`401`/`500`) |
| **UC-WS-04** | Dialog / Panel Thêm thành viên (chỉ hiển thị/cho phép thao tác khi người dùng hiện tại có vai trò `O` hoặc `A` trong workspace) | `/workspaces/:workspaceId/members` | Kết hợp `UC-USER-02` (`GET /api/v1/user/lookup` theo Email hoặc User ID) để tìm & xem trước `displayName`, `email`, trạng thái `isWorkspaceMember`; chọn vai trò `A` (Admin) hoặc `M` (Member); nút Thêm | Initial, Searching (`UC-USER-02`), Found (`isWorkspaceMember` đã thuộc workspace thì disable/báo rõ hoặc xử lý lỗi `403`), Not Found (`data === null`), Submitting, Success (báo thành công + invalidate danh sách thành viên), Errors (`403 Invalid Roles Assignment`, `403 Member already exised`, `404 User Not Found`, `400`, `401`, `500`) |
| **UC-WS-05** | Trang / Tab Thành viên Workspace | `/workspaces/:workspaceId/members` | Danh sách thành viên: `userId` (rút gọn kèm copy UUID đầy đủ theo `OBS-WS-03`), `roles` (`O`/`A`/`M`), `status` (`0` Active / `1` Inactive), `joinedAt`; filter client-side theo vai trò nếu cần (không gửi `roles` lên server theo `OBS-WS-04`); nút mở "Thêm thành viên" nếu là `O`/`A` | Loading (table/list skeleton), Loaded, Error (`404 User Not Found` khi không phải Active member / không tồn tại, `401`, `500`) |

---

## 3. Three-Way Mapping Matrix (`BA ↔ OpenAPI ↔ Backend`)

### 3.1 `UC-WS-01` — Tạo Workspace

| Flow ID | BA Expectation | OpenAPI / Endpoint | Backend Implementation | Error Identifier | Expected FE Behavior | Alignment Status | Notes |
|---|---|---|---|---|---|---|---|
| `UC-WS-01.Main` | Nhập `workspaceName` → tạo workspace + tự động tạo bản ghi `WorkSpaceMember` role `O`, `Active`, trả về `workspaceId` (`201`). | `POST /api/v1/workspace/new` (`operationId: CreateWorkspace`) · Body: `SubWorkspaceCreateCommand { workspaceName: string }` (required) · `201`: `ApiResponseOfWorkspaceCreateResult { data: { workspaceId } }` | [`WorkspaceCreate.cs#L29-L82`](../../../src/ApprovalWorkflow/Feature/Workspace/CreateWorkspace/WorkspaceCreate.cs#L29-L82) · Transaction tạo `WorkSpace` + `WorkSpaceMember(Roles="O", Active)`. | — | Disable nút khi gửi; nhận `201` → hiện thông báo *"Tạo workspace thành công."*, làm mới `GET /api/v1/workspace`. | **ALIGNED** | `CreateWorkspaceTest` có happy path. |
| `UC-WS-01.E1` | Thiếu `workspaceName` → báo lỗi nhập tên. | `required: ["workspaceName"]` (không có `minLength`). | Model binding ASP.NET Core → `400 ValidationProblemDetails` *(Suy luận)*. | `(400, ValidationProblemDetails)` | Validate bắt buộc ở client (Zod); nếu server trả `400` → hiển thị *"Vui lòng nhập tên workspace."* | **ALIGNED** | — |
| `UC-WS-01.E2` | `workspaceName` > 200 ký tự → lỗi DB `500`. | OpenAPI không khai báo `maxLength: 200`. | [`WorkSpaceConfig.cs#L15-L16`](../../../src/ApprovalWorkflow/Infrastructure/Persistence/Configuration/WorkSpaceConfig.cs#L15-L16) `HasMaxLength(200)` → DbUpdateException → `500`. | `(500, "Unknown System Error")` | Gate 0 chốt giữ BE (`OBS-WS-06`): FE hỗ trợ UX nhập ≤ 200 ký tự nhưng vẫn map `500` sang *"Không thể tạo workspace lúc này. Vui lòng thử lại sau."* | **ALIGNED** *(Gate 0 chốt `OBS-WS-06`)* | — |
| `UC-WS-01.E3` | Chưa đăng nhập / hết hạn. | Không khai báo `401`/`securitySchemes`. | `[Authorize]` trên [`WorkspaceApi.cs#L9`](../../../src/ApprovalWorkflow/Feature/Workspace/WorkspaceApi.cs#L9) → `401`. | `(401, *)` | Xóa cache phiên, thông báo *"Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."* và chuyển `/login`. | **ALIGNED** | — |

### 3.2 `UC-WS-02` — Xem danh sách Workspace của tôi

| Flow ID | BA Expectation | OpenAPI / Endpoint | Backend Implementation | Error Identifier | Expected FE Behavior | Alignment Status | Notes |
|---|---|---|---|---|---|---|---|
| `UC-WS-02.Main` | Lấy tất cả workspace mà user hiện tại là thành viên `Active`, trả `{ workspaceId, name, roleInWorkspace }`. | `GET /api/v1/workspace` (không có `operationId`) · `200`: `ApiResponseOfListOfMyWorkSpaceGetResult` (`data: MyWorkSpaceGetResult[] \| null`, field `workspaceId`, `name`, `roleInWorkspace` có thể `null` trong schema). | [`MyWorkspaceGet.cs#L30-L65`](../../../src/ApprovalWorkflow/Feature/Workspace/GetMyWorkspace/MyWorkspaceGet.cs#L30-L65) · Filter `Status == MemberStatus.Active`, select `WorkspaceId`, `Name`, `RoleInWorkspace`. | — | Guard `data ?? []`; hiển thị danh sách workspace + vai trò `O`/`A`/`M` và đồng bộ switcher trên App Shell. | **ALIGNED** | — |
| `UC-WS-02.A1` | Chưa tham gia workspace Active nào → trả mảng rỗng `[]` (empty state). | `data` là mảng `MyWorkSpaceGetResult[]`. | Trả danh sách rỗng `[]` khi không có dòng thỏa mãn. | — | Hiển thị empty state hướng dẫn tạo workspace đầu tiên (nút "Tạo workspace") hoặc chờ được mời. | **ALIGNED** | — |
| `UC-WS-02.E1` | Chưa đăng nhập / hết phiên. | Không khai báo `401`. | `[Authorize]` → `401`. | `(401, *)` | Xóa cache phiên, báo hết phiên và chuyển `/login`. | **ALIGNED** | — |
| `UC-WS-02.E2` | Lỗi hệ thống / mạng. | Không khai báo `500`. | `GlobalExceptionHandler` → `500`. | `(500, "Unknown System Error")` / Network | Hiển thị *"Không thể tải danh sách workspace. Vui lòng thử lại."* kèm nút tải lại. | **ALIGNED** | — |

### 3.3 `UC-WS-03` — Xem chi tiết Workspace

| Flow ID | BA Expectation | OpenAPI / Endpoint | Backend Implementation | Error Identifier | Expected FE Behavior | Alignment Status | Notes |
|---|---|---|---|---|---|---|---|
| `UC-WS-03.Main` | Mở chi tiết workspace theo `workspaceId` (route param) và nhận `{ workspaceId, name, createdBy, createdAt, updatedAt }`. | `GET /api/v1/workspace/{workspaceId}` · Param path `WorkspaceId` (`required: true`, `type: "string"`, `format: "uuid"`) · **Không có `requestBody`** · `200`: `ApiResponseOfWorkspaceGetResult`. | [`WorkspaceGet.cs#L33-L78`](../../../src/ApprovalWorkflow/Feature/Workspace/GetWorkspace/WorkspaceGet.cs#L33-L78) · `HandleAsync([FromRoute] WorkspaceGetSubQuery req)`, `.Include(t => t.WorkSpace)` trả đủ thông tin. | — | Gọi `useGetApiV1WorkspaceWorkspaceId(workspaceId)` đã regen; hiển thị `name`, `workspaceId`, `createdBy`, `createdAt`, `updatedAt`. | **ALIGNED** | Đã xác minh trực tiếp qua OpenAPI & Orval regen (`workspace-get.ts`). |
| `UC-WS-03.E1` | Workspace không tồn tại hoặc user không phải thành viên → `404 · "Workspace not found"`. | Không khai báo `404`. | [`WorkspaceGet.cs#L65-L67`](../../../src/ApprovalWorkflow/Feature/Workspace/GetWorkspace/WorkspaceGet.cs#L65-L67) ném `WorkspaceNotFoundException` → `404`. *(Vẫn thiếu filter `Status == MemberStatus.Active` ở dòng 60–64).* | `(404, "Workspace not found")` | Hiển thị *"Không tìm thấy workspace hoặc bạn không có quyền truy cập."* kèm nút quay về `/workspaces`. | **ALIGNED** | — |
| `UC-WS-03.E2` | Chưa đăng nhập / hết phiên. | Không khai báo `401`. | `[Authorize]` → `401`. | `(401, *)` | Xóa cache phiên và chuyển `/login`. | **ALIGNED** | — |

### 3.4 `UC-WS-04` — Thêm thành viên vào Workspace

| Flow ID | BA Expectation | OpenAPI / Endpoint | Backend Implementation | Error Identifier | Expected FE Behavior | Alignment Status | Notes |
|---|---|---|---|---|---|---|---|
| `UC-WS-04.Main` | Owner/Admin Active tìm user (`UC-USER-02` nếu cần) + chọn vai trò `A` hoặc `M` → thêm thành viên Active, trả `userId` (`201`). | `POST /api/v1/workspace/new-member` (không có `operationId`) · Body: `MemberAddSubCommand { workspaceId: uuid, newMemberId: uuid, roles: string }` (all required) · `201`: `ApiResponseOfMemberAddResult`. | [`MemberAdd.cs#L35-L114`](../../../src/ApprovalWorkflow/Feature/Workspace/AddMembers/MemberAdd.cs#L35-L114) · Check `roles` là `"A"`/`"M"`, check caller `Active` + `O`/`A`, check user đích tồn tại, check chưa thuộc workspace, lưu `Active`. | — | Tra cứu bằng `UC-USER-02` để lấy `newMemberId`, chỉ cho chọn role `A` / `M`; nhận `201` → báo *"Đã thêm thành viên vào workspace."*, làm mới `GET /api/v1/workspace/members`. | **ALIGNED** | UI chỉ bật form thêm thành viên khi `roleInWorkspace` là `O` hoặc `A`. |
| `UC-WS-04.E1` | Vai trò không phải `A` hoặc `M`. | `roles: string` (không enum trong OpenAPI). | [`MemberAdd.cs#L64-L67`](../../../src/ApprovalWorkflow/Feature/Workspace/AddMembers/MemberAdd.cs#L64-L67) `InvalidRoleAssignmentException` → `403`. | `(403, "Invalid Roles Assignment")` | UI chỉ cho chọn `A`/`M`; fallback lỗi `403` này → *"Vai trò không hợp lệ. Chỉ có thể gán quyền Quản trị viên (Admin) hoặc Thành viên (Member)."* | **ALIGNED** | — |
| `UC-WS-04.E2` | Caller không phải Owner/Admin Active. | Không khai báo `404`. | [`MemberAdd.cs#L69-L83`](../../../src/ApprovalWorkflow/Feature/Workspace/AddMembers/MemberAdd.cs#L69-L83) ném `UserNotFoundException` → `404`. | `(404, "User Not Found")` | Map theo Gate 0 (`OBS-WS-05`) → *"Không tìm thấy người dùng hoặc bạn không có quyền thêm thành viên vào workspace này."* | **ALIGNED** *(Gate 0 chốt `OBS-WS-05`)* | Trùng mã lỗi với `E3`. |
| `UC-WS-04.E3` | `newMemberId` không tồn tại. | Không khai báo `404`. | [`MemberAdd.cs#L85-L89`](../../../src/ApprovalWorkflow/Feature/Workspace/AddMembers/MemberAdd.cs#L85-L89) ném `UserNotFoundException` → `404`. | `(404, "User Not Found")` | Map cùng thông báo an toàn ở `E2`. | **ALIGNED** *(Gate 0 chốt `OBS-WS-05`)* | — |
| `UC-WS-04.E4` | Người dùng đã có bản ghi trong workspace (`Active` hoặc `Inactive`). | Không khai báo `403`. | [`MemberAdd.cs#L91-L99`](../../../src/ApprovalWorkflow/Feature/Workspace/AddMembers/MemberAdd.cs#L91-L99) ném `MemberAlreadyExistedException` → `403`. | `(403, "Member already exised")` | Lưu ý đúng chính tả `detail` từ backend (`"exised"`). Hiển thị *"Người dùng này đã là thành viên của workspace."* | **ALIGNED** | — |
| `UC-WS-04.E5` | Thiếu dữ liệu bắt buộc / sai kiểu Guid. | `required: ["workspaceId", "newMemberId", "roles"]`. | Model binding ASP.NET Core → `400 ValidationProblemDetails`. | `(400, ValidationProblemDetails)` | Validate ở client; nếu server trả `400` → *"Thông tin thành viên không hợp lệ. Vui lòng kiểm tra lại."* | **ALIGNED** | — |
| `UC-WS-04.E6` | Chưa đăng nhập / hết phiên. | Không khai báo `401`. | `[Authorize]` → `401`. | `(401, *)` | Xóa cache phiên, chuyển `/login`. | **ALIGNED** | — |

### 3.5 `UC-WS-05` — Xem danh sách thành viên Workspace

| Flow ID | BA Expectation | OpenAPI / Endpoint | Backend Implementation | Error Identifier | Expected FE Behavior | Alignment Status | Notes |
|---|---|---|---|---|---|---|---|
| `UC-WS-05.Main` | Thành viên `Active` (mọi vai trò) xem toàn bộ danh sách thành viên `{ userId, roles, status, joinedAt }` của workspace. | `GET /api/v1/workspace/members` (không có `operationId`) · Query: `WorkspaceId` (`uuid`, không có `required: true`), `Roles` (`string`) · `200`: `ApiResponseOfListOfGetAllMemberResult` (`status` là `MemberStatus: integer`). | [`GetAllMember.cs#L35-L81`](../../../src/ApprovalWorkflow/Feature/Workspace/GetAllMember/GetAllMember.cs#L35-L81) · Check caller `Active`, trả tất cả thành viên `{ userId, roles, status, joinedAt }`, không trả `displayName`/`email`. | — | Luôn truyền `WorkspaceId` hợp lệ (không truyền `Roles` server param theo `OBS-WS-04`); hiển thị `userId` (rút gọn + copy UUID theo `OBS-WS-03`), badge vai trò (`O`/`A`/`M`), trạng thái (`0` = Active / `1` = Inactive), ngày tham gia (`joinedAt`). | **ALIGNED** *(Gate 0 chốt `OBS-WS-03`, `OBS-WS-04`)* | Hỗ trợ lọc client-side theo `roles` trên dữ liệu đã tải. |
| `UC-WS-05.A1` | Bỏ lọc server (`Roles` bị bỏ qua ở BE); luôn có ≥ 1 thành viên. | Query `Roles` có trong OpenAPI nhưng không có tác dụng ở handler. | `req.Roles` không được dùng trong [`GetAllMember.cs#L70-L78`](../../../src/ApprovalWorkflow/Feature/Workspace/GetAllMember/GetAllMember.cs#L70-L78). | — | Không gửi `Roles` lên API; nếu có bộ lọc trên bảng thì lọc trực tiếp ở FE. | **ALIGNED** | — |
| `UC-WS-05.E1` | Không phải thành viên Active của workspace (hoặc workspace không tồn tại). | Không khai báo `404`. | [`GetAllMember.cs#L60-L68`](../../../src/ApprovalWorkflow/Feature/Workspace/GetAllMember/GetAllMember.cs#L60-L68) ném `UserNotFoundException` → `404`. | `(404, "User Not Found")` | Hiển thị *"Không tìm thấy workspace hoặc bạn không còn quyền xem danh sách thành viên."* | **ALIGNED** *(Gate 0 chốt `OBS-WS-05`)* | — |
| `UC-WS-05.E2` | Chưa đăng nhập / hết phiên. | Không khai báo `401`. | `[Authorize]` → `401`. | `(401, *)` | Xóa cache phiên, chuyển `/login`. | **ALIGNED** | — |

---

## 4. Alignment Issue — Đã xử lý tại Gate 1

- **Issue #1 (`UC-WS-03` — `GET` có `requestBody`):** **ĐÃ KHẮC PHỤC (RESOLVED)**. Human owner đã đổi `WorkspaceGet.cs#L35` sang `HandleAsync([FromRoute] WorkspaceGetSubQuery req)`. Đã xác minh lại runtime OpenAPI `3.1.1` (chỉ còn path parameter `WorkspaceId: uuid`, không còn `requestBody`) và chạy lại Orval (`npm run api:gen`), [workspace-get.ts](../../src/api/generated/workspace-get/workspace-get.ts#L41-L50) đã phát sinh hàm `GET` không có `body`.

---

## 5. Error Mapping (Theo quy tắc chung `(HTTP status, detail)` + ngữ cảnh)

> Các thông báo dưới đây khớp 100% với bản đã được Human Owner phê duyệt tại Gate 0.

| Endpoint | HTTP | `ProblemDetails.detail` | BA Condition | Expected FE Message / Behavior |
|---|---|---|---|---|
| `POST /api/v1/workspace/new` | `400` | `ValidationProblemDetails` (`errors`) | Thiếu `workspaceName` (`UC-WS-01.E1`) | *"Vui lòng nhập tên workspace."* |
| `POST /api/v1/workspace/new` | `500` | `"Unknown System Error"` | `workspaceName` > 200 ký tự hoặc lỗi DB (`UC-WS-01.E2`) | *"Không thể tạo workspace lúc này. Vui lòng thử lại sau."* |
| `GET /api/v1/workspace` | `500` / Network | `"Unknown System Error"` / Network error | Lỗi tải danh sách (`UC-WS-02.E2`) | *"Không thể tải danh sách workspace. Vui lòng thử lại."* |
| `GET /api/v1/workspace/{workspaceId}` *(khi mở khóa)* | `404` | `"Workspace not found"` | Workspace không tồn tại / không thuộc workspace (`UC-WS-03.E1`) | *"Không tìm thấy workspace hoặc bạn không có quyền truy cập."* |
| `POST /api/v1/workspace/new-member` | `403` | `"Invalid Roles Assignment"` | Role khác `A`/`M` (`UC-WS-04.E1`) | *"Vai trò không hợp lệ. Chỉ có thể gán quyền Quản trị viên (Admin) hoặc Thành viên (Member)."* |
| `POST /api/v1/workspace/new-member` | `404` | `"User Not Found"` | Không đủ quyền `O`/`A` Active **hoặc** `newMemberId` không tồn tại (`UC-WS-04.E2/E3`) | *"Không tìm thấy người dùng hoặc bạn không có quyền thêm thành viên vào workspace này."* |
| `POST /api/v1/workspace/new-member` | `403` | `"Member already exised"` | User đã có bản ghi trong workspace (`UC-WS-04.E4`) | *"Người dùng này đã là thành viên của workspace."* |
| `POST /api/v1/workspace/new-member` | `400` | `ValidationProblemDetails` (`errors`) | Thiếu trường / sai format Guid (`UC-WS-04.E5`) | *"Thông tin thành viên không hợp lệ. Vui lòng kiểm tra lại."* |
| `GET /api/v1/workspace/members` | `404` | `"User Not Found"` | Không phải thành viên Active / workspace không tồn tại (`UC-WS-05.E1`) | *"Không tìm thấy workspace hoặc bạn không còn quyền xem danh sách thành viên."* |
| Mọi endpoint `/workspace/*` | `401` | `"User's Unauthorized"` hoặc body rỗng | Chưa đăng nhập / hết phiên 30 phút (`BR-AUTH-08`) | Xóa cache phiên, thông báo *"Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."*, chuyển `/login`. |

*(Lưu ý lỗi `"Member already exised"` trong [GlobalExceptionHandling.cs#L123](../../../src/ApprovalWorkflow/Infrastructure/ErrorHandling/GlobalExceptionHandling.cs#L123) thiếu chữ `t`; FE map chính xác theo chuỗi `detail` runtime là `"Member already exised"` và đối chiếu kèm status `403`.)*

---

## 6. Contract Gaps (Quan sát từ Runtime OpenAPI `3.1.1`)

| # | Loại Gap | Chi tiết quan sát được trong Runtime OpenAPI | Ảnh hưởng & Cách xử lý phía Frontend | Có Block không? |
|---|---|---|---|---|
| **G1** | *(Đã xử lý)* `WorkspaceGet` route binding | Trước đây có `requestBody` trên `GET`; nay đã sửa `[FromRoute]`, OpenAPI emit `WorkspaceId` (PascalCase) `in: "path"`, `format: "uuid"`. | Orval sinh `getApiV1WorkspaceWorkspaceId(workspaceId)` chuẩn xác, không body. | **Đã xong** |
| **G2** | Missing Error Responses & `ProblemDetails` | OpenAPI chỉ khai báo `200`/`201`, thiếu `400`, `401`, `403`, `404`, `500`. | Dùng `customFetch` + parser `ApiError` dùng chung theo bảng mục 5. | **Không** |
| **G3** | Query param `WorkspaceId` ở `GetAllMember` không có `required: true` | `GET /api/v1/workspace/members` khai báo `WorkspaceId` là optional query param. | Hook `UC-WS-05` luôn require `workspaceId` hợp lệ trước khi kích hoạt query (`enabled: Boolean(workspaceId)`). | **Không** |
| **G4** | Query param `Roles` không có tác dụng ở `GetAllMember` | OpenAPI vẫn khai báo param `Roles` nhưng backend bỏ qua hoàn toàn. | FE không truyền `Roles` lên API; thực hiện lọc client-side nếu cần (`OBS-WS-04`). | **Không** |
| **G5** | Nullability trong `MyWorkSpaceGetResult` & `WorkspaceGetResult` | Các trường DTO trong OpenAPI đều nullable (`["null", "string"]`) dù DB không null. | FE dùng fallback an toàn (`?? ""` / guard) khi render. | **Không** |
| **G6** | Missing `operationId` ở 4/5 endpoint & `MemberStatus` không có enum names | Chỉ `CreateWorkspace` có `operationId`; `MemberStatus` chỉ emit `{ type: "integer" }`. | Dùng tên hàm Orval tương ứng (`getApiV1Workspace`, `getApiV1WorkspaceMembers`, `postApiV1WorkspaceNewMember`) và constant map `0 -> Active`, `1 -> Inactive` khớp `BR-WS`. | **Không** |
| **G7** | Typo trong `ProblemDetails.detail` (`"Member already exised"`) | `GlobalExceptionHandling.cs` trả `"Member already exised"` thay vì `"existed"`. | Map chính xác chuỗi backend thực tế (kèm phòng hờ nếu sau này sửa chính tả). | **Không** |
| **G8** | `WorkspaceGet.cs` chưa lọc `MemberStatus.Active` | Query tìm `WorkSpaceMember` không check `Status == Active`. | Ghi nhận (chưa ảnh hưởng thực tế do `OBS-WS-07` chưa có API đổi `Inactive`). | **Không** |

---

## 7. Gate 1 Approval Summary

1. **Alignment Issue #1 (`UC-WS-03`)**: Đã sửa xong bằng `[FromRoute]`, regen Orval sạch, toàn bộ `5/5` Use Cases (`UC-WS-01..05`) đạt trạng thái **ALIGNED**.
2. **Phạm vi UX cụm Workspace**: Human owner đã đồng ý (`/` + `/workspaces`, Workspace Switcher trên `AppShell`, dialog tạo workspace `UC-WS-01`, trang chi tiết workspace `/workspaces/:workspaceId` `UC-WS-03`, trang thành viên `/workspaces/:workspaceId/members` `UC-WS-05` + `UC-WS-04` tích hợp `UC-USER-02`).

---

## 8. Proposed Mapping & Readiness Conclusion

- **Tổng trạng thái alignment**: **ALIGNED (`5/5` Use Cases, `0` flow bị BLOCKED)**.
- **Trạng thái Gate 1**: **APPROVED** — Đã mở khóa chuyển sang **Phase 6–7 (UI Design với Impeccable)** tại [02-ui-design-report.md](02-ui-design-report.md).
