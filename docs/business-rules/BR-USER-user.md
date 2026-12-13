# BR-USER — Business Rules: Quản lý Người dùng (User)

> [!NOTE]
> **Trạng thái: APPROVED (Gate 0 — nguồn sự thật nghiệp vụ cho Phase 1).**
> Đã được human owner duyệt theo hiện trạng backend (`main` commit `b1c99ab`, branch `docs/ba-reverse-engineering`). Toàn bộ `OBS-USER-*` đã được chốt phương án xử lý.

| Thuộc tính | Giá trị |
|---|---|
| Module | User (`src/ApprovalWorkflow/Feature/User`) |
| Use case liên quan | [UC-USER-01](../use-cases/UC-USER-01-xem-thong-tin-tai-khoan-hien-tai.md), [UC-USER-02](../use-cases/UC-USER-02-tra-cuu-nguoi-dung.md) |
| Độ tin cậy dẫn chứng | Code handler (cao) · Integration test chỉ cover happy path (xem OBS-USER-06) |

---

## 1. Quy tắc quyền truy cập & nghiệp vụ

| ID | Quy tắc | Áp dụng cho | Độ chắc chắn | Dẫn chứng |
|---|---|---|---|---|
| BR-USER-01 | Mọi endpoint trong module `User` yêu cầu người dùng đã đăng nhập (`[Authorize]`). | UC-USER-01, UC-USER-02 | Code | [UserApi.cs#L9](../../src/ApprovalWorkflow/Feature/User/UserApi.cs#L9) |
| BR-USER-02 | Người dùng đang đăng nhập luôn xem được thông tin tài khoản của chính mình (`id`, `email`, `displayName`) qua `sub` trong JWT. | UC-USER-01 | Code | [CurrentUserGet.cs#L51-L67](../../src/ApprovalWorkflow/Feature/User/GetCurrentUser/CurrentUserGet.cs#L51-L67) |
| BR-USER-03 | Chỉ **Owner** hoặc **Admin** đang ở trạng thái **Active** của workspace mới được quyền tra cứu người dùng trong phạm vi workspace đó. | UC-USER-02 | Code | [UserGet.cs#L87-L96](../../src/ApprovalWorkflow/Feature/User/GetUser/UserGet.cs#L87-L96) |
| BR-USER-04 | Tra cứu người dùng hỗ trợ tìm **chính xác một trong hai** tiêu chí: `userId` **hoặc** `userEmail` (không được bỏ trống cả hai, không được truyền đồng thời cả hai). | UC-USER-02 | Code | [UserGet.cs#L66-L77](../../src/ApprovalWorkflow/Feature/User/GetUser/UserGet.cs#L66-L77) |
| BR-USER-05 | Khi tra cứu bằng `userEmail`, hệ thống chuẩn hóa không phân biệt hoa/thường và cắt khoảng trắng hai đầu. | UC-USER-02 | Code | [UserGet.cs#L69,L100](../../src/ApprovalWorkflow/Feature/User/GetUser/UserGet.cs#L69-L100) |
| BR-USER-06 | Kết quả tra cứu trả về kèm cờ `isWorkspaceMember` cho biết người dùng tìm được đã có bản ghi `WorkSpaceMember` trong workspace đó hay chưa. | UC-USER-02 | Code | [UserGet.cs#L105-L116](../../src/ApprovalWorkflow/Feature/User/GetUser/UserGet.cs#L105-L116) |

---

## 2. Quy tắc dữ liệu

| ID | Quy tắc | Độ chắc chắn | Dẫn chứng |
|---|---|---|---|
| BR-USER-10 | `workspaceId` là bắt buộc khi tra cứu người dùng. | Suy luận (`Guid` non-nullable) | [UserGet.cs#L24](../../src/ApprovalWorkflow/Feature/User/GetUser/UserGet.cs#L24) |
| BR-USER-11 | Nếu truyền `userId`, giá trị không được là `Guid.Empty` (`00000000-0000-0000-0000-000000000000`). | Code | [UserGet.cs#L71-L73](../../src/ApprovalWorkflow/Feature/User/GetUser/UserGet.cs#L71-L73) |
| BR-USER-12 | Nếu không tìm thấy người dùng khớp `userId`/`userEmail`, API vẫn trả **200 OK** với `data = null`. | Code | [UserGet.cs#L103](../../src/ApprovalWorkflow/Feature/User/GetUser/UserGet.cs#L103) |

---

## 3. Lưu ý tương tác liên module

- Trong code `UserGet.cs`, kiểm tra `userId` trùng không kiểm tra `workspaceId` là `Guid.Empty` (khi đó sẽ rơi vào `WorkspaceNotFoundException`).
- `UserGet.cs` tra cứu được cả người dùng **chưa thuộc workspace** (để phục vụ màn hình thêm thành viên [UC-WS-04](../use-cases/UC-WS-04-them-thanh-vien-vao-workspace.md)).

---

## 4. Backend Observations (Đã chốt ở Gate 0)

| ID | Trạng thái | Quan sát | Quyết định của Owner |
|---|---|---|---|
| OBS-USER-01 | ✅ Đã chốt | Truyền sai tham số tra cứu ném `InvalidUserLookupException` → `403 Forbidden` ("Invalid User Lookup"). | **Giữ nguyên hiện trạng** backend (`403`); FE map theo `(403, Invalid User Lookup)`. |
| OBS-USER-02 | ✅ Đã chốt | `Member` hoặc user không thuộc workspace gọi `/user/lookup` ném `UserNotInWorkspaceException` → `400 Bad Request`. | **Giữ nguyên hiện trạng** backend (`400`); FE map đúng thông báo và chỉ mở màn tra cứu cho `Owner`/`Admin`. |
| OBS-USER-03 | ✅ Đã chốt | OpenAPI khai báo `ApiResponse<UserGetResult>` non-nullable nhưng runtime trả `data = null` khi không tìm thấy user. | **Cho FE xử lý an toàn** khi `data == null` (hiển thị trạng thái không tìm thấy user). |
| OBS-USER-04 | ✅ Đã chốt | `isWorkspaceMember` không lọc `Status == Active` (Inactive vẫn trả `true`). | **Giữ nguyên hiện trạng** backend. |
| OBS-USER-05 | ✅ Đã chốt | Không có endpoint tra cứu `displayName` cho `Member` thường. | **Giữ nguyên hiện trạng** (không chặn cụm Auth + User; xử lý tiếp khi qua các module Workspace/Workflow/Request/Approval). |
| OBS-USER-06 | ℹ️ Thông tin | Integration tests (`CurrentUserGetTest`, `UserGetTest`) chỉ có **1 happy path** mỗi endpoint. | Cần kiểm chứng runtime các nhánh lỗi ở Phase 3. |

---

## 5. Bảng tra cứu lỗi backend (module User)

| Exception | HTTP | `detail` | Phát sinh tại |
|---|---|---|---|
| `UserNotFoundException` | 404 | `User Not Found` | `GET /user/me` |
| `InvalidUserLookupException` | 403 | `Invalid User Lookup` | `GET /user/lookup` |
| `WorkspaceNotFoundException` | 404 | `Workspace not found` | `GET /user/lookup` |
| `UserNotInWorkspaceException` | 400 | `User not belong in the Workspace` | `GET /user/lookup` |
| Thiếu / hết hạn cookie `access_token` | 401 | (middleware JWT hoặc `UnauthorizedAccessException`) | Mọi endpoint |

Dẫn chứng: [GlobalExceptionHandling.cs](../../src/ApprovalWorkflow/Infrastructure/ErrorHandling/GlobalExceptionHandling.cs)
