# BR-WS — Business Rules: Quản lý Không gian làm việc (Workspace)

> [!WARNING]
> **Trạng thái: DRAFT — reverse-engineered from backend.**
> Tài liệu này được trích xuất từ mã nguồn backend (`main` commit `b1c99ab`, branch `docs/ba-reverse-engineering`), **chưa phải** nguồn sự thật nghiệp vụ.
> Human owner phải duyệt / sửa từng rule. Mọi rule bị owner bác bỏ sẽ trở thành **Alignment Issue** với backend.
> Các hành vi đáng ngờ của backend **không** được ghi thành rule — xem mục [Backend Observations](#6-backend-observations).

| Thuộc tính | Giá trị |
|---|---|
| Module | Workspace (`src/ApprovalWorkflow/Feature/Workspace`) |
| Use case liên quan | [UC-WS-01](../use-cases/UC-WS-01-tao-workspace.md), [UC-WS-02](../use-cases/UC-WS-02-xem-danh-sach-workspace-cua-toi.md), [UC-WS-03](../use-cases/UC-WS-03-xem-chi-tiet-workspace.md), [UC-WS-04](../use-cases/UC-WS-04-them-thanh-vien-vao-workspace.md), [UC-WS-05](../use-cases/UC-WS-05-xem-danh-sach-thanh-vien-workspace.md) |
| Độ tin cậy dẫn chứng | Code handler & entity (cao) · Integration test chỉ cover happy path (xem OBS-WS-08) |

---

## 1. Thuật ngữ

| Thuật ngữ | Định nghĩa |
|---|---|
| Workspace | Không gian làm việc độc lập chứa danh sách thành viên, workflow và yêu cầu (`WorkSpace`). |
| Thành viên (Member) | Bản ghi `WorkSpaceMember` liên kết một `User` với một `WorkSpace`, kèm vai trò và trạng thái. |

---

## 2. Vai trò & Trạng thái thành viên

### 2.1 Vai trò thành viên (`MemberRoles`)

API trả về và nhận **mã ký tự đơn**, không phải tên đầy đủ.

| Mã API | Tên | Quyền hạn chính (tổng hợp từ toàn hệ thống) |
|---|---|---|
| `O` | Owner | Tự động gán cho người tạo workspace. Có quyền thêm thành viên, tra cứu user, kích hoạt/vô hiệu hóa workflow, và toàn bộ quyền của Member. |
| `A` | Admin | Có quyền thêm thành viên (`A`/`M`), tra cứu user, kích hoạt/vô hiệu hóa workflow, và toàn bộ quyền của Member. |
| `M` | Member | Tạo workflow Draft, thêm bước vào workflow Draft, tạo/gửi/hủy yêu cầu của mình, duyệt bước được gán. Không có quyền thêm thành viên, tra cứu user, hay kích hoạt/vô hiệu hóa workflow. |

Dẫn chứng: [WorkSpaceMember.cs](../../src/ApprovalWorkflow/Infrastructure/Persistence/Entities/WorkSpaceMember.cs)

### 2.2 Trạng thái thành viên (`MemberStatus`)

| Giá trị Enum (int) | Tên | Ý nghĩa | Ghi chú |
|---|---|---|---|
| `0` | Active | Thành viên đang hoạt động (mặc định khi tạo/thêm) | Được phép truy cập workspace |
| `1` | Inactive | Thành viên bị vô hiệu hóa | **Chưa có endpoint nào chuyển sang/khỏi `Inactive`** (OBS-WS-07) |

> [!NOTE]
> `Program.cs` không cấu hình `JsonStringEnumConverter`, nên `MemberStatus` trong JSON trả về kiểu số nguyên (`0` / `1`) *(Suy luận — cần xác minh runtime OpenAPI ở Phase 3)*.

---

## 3. Quy tắc quyền truy cập

| ID | Quy tắc | Áp dụng cho | Độ chắc chắn | Dẫn chứng |
|---|---|---|---|---|
| BR-WS-01 | Mọi endpoint trong module `Workspace` yêu cầu người dùng đã đăng nhập (`[Authorize]`). | UC-WS-01..05 | Code | [WorkspaceApi.cs#L9](../../src/ApprovalWorkflow/Feature/Workspace/WorkspaceApi.cs#L9) |
| BR-WS-02 | Mọi người dùng đã đăng nhập đều có thể tạo workspace mới; người tạo tự động trở thành thành viên đầu tiên với vai trò **Owner (`O`)** và trạng thái **Active**. | UC-WS-01 | Code | [WorkspaceCreate.cs#L56-L77](../../src/ApprovalWorkflow/Feature/Workspace/CreateWorkspace/WorkspaceCreate.cs#L56-L77) |
| BR-WS-03 | Danh sách "Workspace của tôi" chỉ trả về các workspace mà người dùng hiện tại có tư cách thành viên **Active**. | UC-WS-02 | Code | [MyWorkspaceGet.cs#L54-L62](../../src/ApprovalWorkflow/Feature/Workspace/GetMyWorkspace/MyWorkspaceGet.cs#L54-L62) |
| BR-WS-04 | Chỉ thành viên **Active** có vai trò **Owner (`O`)** hoặc **Admin (`A`)** của workspace mới được thêm thành viên mới vào workspace đó. | UC-WS-04 | Code | [MemberAdd.cs#L69-L83](../../src/ApprovalWorkflow/Feature/Workspace/AddMembers/MemberAdd.cs#L69-L83) |
| BR-WS-05 | Khi thêm thành viên mới, chỉ được phép gán vai trò **Admin (`A`)** hoặc **Member (`M`)**; không được gán vai trò Owner (`O`). | UC-WS-04 | Code | [MemberAdd.cs#L64-L67](../../src/ApprovalWorkflow/Feature/Workspace/AddMembers/MemberAdd.cs#L64-L67) |
| BR-WS-06 | Không thể thêm người dùng đã có bản ghi thành viên trong cùng workspace (ràng buộc unique `(WorkSpaceId, UserId)`). | UC-WS-04 | Code | [MemberAdd.cs#L91-L99](../../src/ApprovalWorkflow/Feature/Workspace/AddMembers/MemberAdd.cs#L91-L99), [WorkSpaceMemberConfig.cs](../../src/ApprovalWorkflow/Infrastructure/Persistence/Configuration/WorkSpaceMemberConfig.cs) |
| BR-WS-07 | Chỉ thành viên **Active** (mọi vai trò) của workspace mới được xem danh sách thành viên của workspace đó. | UC-WS-05 | Code | [GetAllMember.cs#L60-L68](../../src/ApprovalWorkflow/Feature/Workspace/GetAllMember/GetAllMember.cs#L60-L68) |

---

## 4. Quy tắc dữ liệu

| ID | Quy tắc | Độ chắc chắn | Dẫn chứng |
|---|---|---|---|
| BR-WS-10 | **Tên workspace (`workspaceName`)**: bắt buộc, tối đa **200 ký tự**. Backend không kiểm tra trùng tên workspace. | Bắt buộc: Suy luận · 200: Code (DB) | [WorkspaceCreate.cs](../../src/ApprovalWorkflow/Feature/Workspace/CreateWorkspace/WorkspaceCreate.cs), [WorkSpaceConfig.cs](../../src/ApprovalWorkflow/Infrastructure/Persistence/Configuration/WorkSpaceConfig.cs) |
| BR-WS-11 | Danh sách thành viên trả về **tất cả** bản ghi thành viên trong workspace (bao gồm cả `Active` và `Inactive` nếu có), không có thứ tự sắp xếp cố định và không lọc theo vai trò. | Code | [GetAllMember.cs#L70-L78](../../src/ApprovalWorkflow/Feature/Workspace/GetAllMember/GetAllMember.cs#L70-L78) |

---

## 5. Backend Observations

> [!IMPORTANT]
> Đây là các hành vi backend **đáng ngờ, thiếu, hoặc chưa rõ ý đồ**. Chúng **không** phải business rule.

| ID | Mức | Quan sát | Ảnh hưởng tới Frontend | Câu hỏi cho owner |
|---|---|---|---|---|
| OBS-WS-01 | 🔴 Cao | **`GET /api/v1/workspace/{workspaceId}` ([WorkspaceGet.cs](../../src/ApprovalWorkflow/Feature/Workspace/GetWorkspace/WorkspaceGet.cs#L57-L69)) lỗi nghiêm trọng:**<br>1. Không `.Include(t => t.WorkSpace)` khi query `WorkSpaceMember` → `wp.WorkSpace` có thể `null`.<br>2. Không kiểm tra `wp == null` (nếu user không phải member hoặc workspace không tồn tại) → ném `NullReferenceException` → **HTTP 500**.<br>3. Không lọc `Status == MemberStatus.Active`. | Màn hình chi tiết workspace (UC-WS-03) **không an toàn để tích hợp** cho tới khi backend sửa null-check/Include. | Backend có sửa `WorkspaceGet.cs` và bổ sung test cho endpoint này không? |
| OBS-WS-02 | ✅ Đã xử lý | **Đã bổ sung `ApiResponse<...>` vào `[ProducesResponseType]`** ở cả `WorkspaceGet` ([WorkspaceGet.cs#L33](../../src/ApprovalWorkflow/Feature/Workspace/GetWorkspace/WorkspaceGet.cs#L33)) và `GetAllMember` ([GetAllMember.cs#L36](../../src/ApprovalWorkflow/Feature/Workspace/GetAllMember/GetAllMember.cs#L36)). | OpenAPI schema của module Workspace đã khớp wrapper `ApiResponse<T>` để Orval sinh kiểu chuẩn. | — |
| OBS-WS-03 | 🟠 TB | **`GET /api/v1/workspace/members` chỉ trả `userId`, không có `displayName` hay `email`** (kèm theo `OBS-REQ-03` & `OBS-USER-05`). | Thành viên `Member` xem danh sách thành viên chỉ thấy danh sách UUID. `Owner`/`Admin` phải gọi N+1 request sang `/user/lookup`. | Bổ sung `displayName` (và `email`) vào `GetAllMemberResult`? |
| OBS-WS-04 | 🟠 TB | Trong `GetAllMember.cs`, tham số query `roles` được khai báo trong `GetAllMemberSubQuery` nhưng **hoàn toàn bị bỏ qua** trong handler. | OpenAPI lộ filter `roles` nhưng truyền vào không có tác dụng lọc. | Triển khai lọc theo `roles` hay xóa khỏi query? |
| OBS-WS-05 | 🟠 TB | Trong `MemberAdd.cs`, cả 2 lỗi: (a) người gọi không phải Owner/Admin Active của workspace và (b) `newMemberId` không tồn tại đều ném chung `UserNotFoundException` (`404 · "User Not Found"`). Trong `GetAllMember.cs`, người gọi không phải Active member cũng ném `UserNotFoundException` (`404`, reason ghi nhầm *"User is not the owner of this workspace"*). | Không phân biệt được lỗi không có quyền (`403`) với lỗi user không tồn tại (`404`). | Tách exception phân quyền (`403`) khỏi `UserNotFoundException` (`404`)? |
| OBS-WS-06 | 🟡 Thấp | `WorkspaceCreate`: tên workspace > 200 ký tự không validate → lỗi DB → **HTTP 500**; không giới hạn tạo nhiều workspace trùng tên. | Tên dài gây lỗi 500. | Validate độ dài và/hoặc kiểm tra trùng tên? |
| OBS-WS-07 | ❓ Nghiệp vụ | `MemberStatus.Inactive` được định nghĩa và kiểm tra khắp các module, nhưng **không có endpoint nào** xóa, vô hiệu hóa, kích hoạt lại, hay đổi vai trò thành viên. | Hiện không có UI quản lý/vô hiệu hóa thành viên sau khi đã thêm. | Có bổ sung endpoint quản lý thành viên sau này không? |
| OBS-WS-08 | ℹ️ Thông tin | Integration tests có happy path cho 4 endpoint (`CreateWorkspaceTest`, `GetMyWorkspace`, `MemberAddTest`, `GetAllMemberTest`), **chưa có test cho `WorkspaceGet`**. | `WorkspaceGet` chưa từng được test kiểm chứng. | — |

---

## 6. Bảng tra cứu lỗi backend (module Workspace)

| Exception | HTTP | `detail` | Phát sinh tại |
|---|---|---|---|
| `InvalidRoleAssignmentException` | 403 | `Invalid Roles Assignment` | Thêm thành viên |
| `UserNotFoundException` | 404 | `User Not Found` | Thêm thành viên (caller không đủ quyền hoặc user đích không tồn tại), Xem thành viên |
| `MemberAlreadyExistedException` | 403 | `Member already exised` | Thêm thành viên |
| Lỗi validate model (framework) | 400 | ValidationProblemDetails (`errors` theo trường) | Tạo workspace, Thêm thành viên (Suy luận) |
| Bất kỳ lỗi không xác định | 500 | `Unknown System Error` | Mọi endpoint (bao gồm lỗi null ở `WorkspaceGet`) |
| Thiếu / hết hạn cookie `access_token` | 401 | (middleware JWT) | Mọi endpoint |

Dẫn chứng: [GlobalExceptionHandling.cs](../../src/ApprovalWorkflow/Infrastructure/ErrorHandling/GlobalExceptionHandling.cs)
