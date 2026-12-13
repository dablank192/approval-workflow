# BR-WS — Business Rules: Quản lý Không gian làm việc (Workspace)

> [!NOTE]
> **Trạng thái: APPROVED (Gate 0 — nguồn sự thật nghiệp vụ cho Phase 1).**
> Đã được human owner duyệt theo hiện trạng backend (`branch docs/ba-reverse-engineering` sau bản sửa `WorkspaceGet.cs`). Toàn bộ `BR-WS-*`, `OBS-WS-*` và thông báo người dùng đã được chốt hướng xử lý.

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
| BR-WS-08 | Chấp nhận map lỗi cho module Workspace theo cặp `(HTTP status, detail)` (tương tự Auth + User) khi một mã lỗi `404 · "User Not Found"` dùng chung cho nhiều điều kiện (`OBS-WS-05`). | UC-WS-04, UC-WS-05 | Chốt Gate 0 | — |

---

## 4. Quy tắc dữ liệu

| ID | Quy tắc | Độ chắc chắn | Dẫn chứng |
|---|---|---|---|
| BR-WS-10 | **Tên workspace (`workspaceName`)**: bắt buộc, tối đa **200 ký tự**. Backend không kiểm tra trùng tên workspace. | Bắt buộc: Suy luận · 200: Code (DB) | [WorkspaceCreate.cs](../../src/ApprovalWorkflow/Feature/Workspace/CreateWorkspace/WorkspaceCreate.cs), [WorkSpaceConfig.cs](../../src/ApprovalWorkflow/Infrastructure/Persistence/Configuration/WorkSpaceConfig.cs) |
| BR-WS-11 | Danh sách thành viên trả về **tất cả** bản ghi thành viên trong workspace (bao gồm cả `Active` và `Inactive` nếu có), không có thứ tự sắp xếp cố định và không lọc theo vai trò. | Code | [GetAllMember.cs#L70-L78](../../src/ApprovalWorkflow/Feature/Workspace/GetAllMember/GetAllMember.cs#L70-L78) |

---

## 5. Backend Observations (Đã chốt tại Gate 0)

> [!NOTE]
> Các mục dưới đây đã được human owner rà soát và chốt hướng xử lý tại Gate 0.

| ID | Mức | Quan sát | Quyết định Gate 0 & Ảnh hưởng tới Frontend |
|---|---|---|---|
| OBS-WS-01 | ✅ Đã sửa chính | `GET /api/v1/workspace/{workspaceId}` ([WorkspaceGet.cs](../../src/ApprovalWorkflow/Feature/Workspace/GetWorkspace/WorkspaceGet.cs#L58-L70)): Backend đã bổ sung `.Include(t => t.WorkSpace)` và `?? throw new WorkspaceNotFoundException(...)` (`404 · "Workspace not found"`). *(Ghi chú: điều kiện `t.Status == MemberStatus.Active` vẫn chưa lọc trong query — hiện chưa ảnh hưởng thực tế do chưa có API chuyển `Inactive` theo OBS-WS-07).* | Đã mở khóa `UC-WS-03`. FE xử lý happy path `200 OK` và map `404 · "Workspace not found"`. |
| OBS-WS-02 | ✅ Đã xử lý | Đã bổ sung `ApiResponse<...>` vào `[ProducesResponseType]` ở cả `WorkspaceGet` ([WorkspaceGet.cs#L33](../../src/ApprovalWorkflow/Feature/Workspace/GetWorkspace/WorkspaceGet.cs#L33)) và `GetAllMember` ([GetAllMember.cs#L36](../../src/ApprovalWorkflow/Feature/Workspace/GetAllMember/GetAllMember.cs#L36)). | OpenAPI schema của module Workspace đã khớp wrapper `ApiResponse<T>` để Orval sinh kiểu chuẩn. |
| OBS-WS-03 | ✅ Đã chốt (Giữ BE) | `GET /api/v1/workspace/members` chỉ trả `userId`, không có `displayName` hay `email` (kèm `OBS-REQ-03` & `OBS-USER-05`). | Giữ nguyên hiện trạng BE: FE hiển thị `userId` (kèm rút gọn/sao chép) theo contract hiện có; chỉ hỗ trợ tra cứu bổ sung từng tài khoản khi Owner/Admin dùng `UC-USER-02` lúc thêm thành viên. |
| OBS-WS-04 | ✅ Đã chốt (Giữ BE) | Trong `GetAllMember.cs`, tham số query `roles` được khai báo trong `GetAllMemberSubQuery` nhưng bị bỏ qua trong handler. | Giữ nguyên hiện trạng BE: FE không gửi bộ lọc server `roles`; nếu cần lọc trên UI thì lọc client-side trên danh sách đã tải. |
| OBS-WS-05 | ✅ Đã chốt (Giữ BE) | `MemberAdd.cs` và `GetAllMember.cs` đều ném `UserNotFoundException` (`404 · "User Not Found"`) cho cả thiếu quyền lẫn không tìm thấy user. | Giữ nguyên hiện trạng BE: FE map `(404, "User Not Found")` sang thông báo an toàn theo ngữ cảnh từng màn hình. |
| OBS-WS-06 | ✅ Đã chốt (Giữ BE) | `WorkspaceCreate`: tên workspace > 200 ký tự chưa validate trước khi xuống DB (gây `500`); cho phép trùng tên. | Giữ nguyên hiện trạng BE: FE giữ hỗ trợ UX giới hạn nhập 200 ký tự nhưng vẫn map `500 · "Unknown System Error"` an toàn; cho phép trùng tên workspace. |
| OBS-WS-07 | ✅ Đã chốt (Giữ BE) | Chưa có endpoint xóa, vô hiệu hóa, kích hoạt lại, hay đổi vai trò thành viên (`MemberStatus.Inactive` chưa có API chuyển). | Phạm vi Workspace hiện tại chỉ gồm tạo/xem workspace, xem danh sách thành viên và thêm thành viên mới. |
| OBS-WS-08 | ℹ️ Ghi nhận | Integration tests có happy path cho 4 endpoint (`CreateWorkspaceTest`, `GetMyWorkspace`, `MemberAddTest`, `GetAllMemberTest`), chưa có test cho `WorkspaceGet`. | FE tự cover `WorkspaceGet` trong unit/component/E2E test khi triển khai `UC-WS-03`. |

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
