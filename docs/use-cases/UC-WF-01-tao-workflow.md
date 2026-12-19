# UC-WF-01 — Tạo Workflow

> [!NOTE]
> **Trạng thái: APPROVED (Gate 0).** Đã chốt thông báo người dùng và giữ nguyên hiện trạng `OBS-WF-01`, `OBS-WF-02`, `OBS-WF-04`, `OBS-WF-07`.

| Thuộc tính | Giá trị |
|---|---|
| ID | UC-WF-01 |
| Tên | Tạo Workflow |
| Actor chính | Thành viên Active của workspace (mọi vai trò — xem OBS-WF-04) |
| Mục tiêu | Tạo một quy trình phê duyệt mới ở trạng thái Draft trong workspace |
| Endpoint | `POST /api/v1/workflow/new` → `201 Created` |
| Business rules | BR-WF-01, BR-WF-02, BR-WF-10, BR-WF-11, BR-WF-20, BR-WF-21 — xem [BR-WF](../business-rules/BR-WF-workflow.md) |
| Dẫn chứng | [WorkflowCreate.cs](../../src/ApprovalWorkflow/Feature/Workflow/CreateWorkflow/WorkflowCreate.cs) |

## Tiền điều kiện

1. Người dùng đã đăng nhập.
2. Người dùng là thành viên Active của workspace đích.

## Trigger

Người dùng chọn "Tạo Workflow" trong workspace.

## Luồng chính

1. Người dùng nhập **Tên workflow (`name`)** và **Mô tả (`description`)**.
2. Người dùng xác nhận tạo.
3. Hệ thống kiểm tra tên workflow chưa trùng trong workspace (BR-WF-10).
4. Hệ thống kiểm tra người dùng là thành viên Active của workspace (BR-WF-02).
5. Hệ thống tạo workflow với trạng thái **Draft (`0`)** (BR-WF-11).
6. Hệ thống trả về `workflowId` và `workspaceId`.

## Hậu điều kiện (thành công)

- Workflow mới tồn tại với trạng thái `Draft`, chưa có bước phê duyệt nào.
- Người dùng có thể tiếp tục thêm bước ([UC-WF-02](UC-WF-02-them-buoc-phe-duyet.md)).

## Luồng thay thế

*Không phát hiện luồng thay thế trong backend.*

## Luồng ngoại lệ

| ID | Điều kiện | Tại bước | Backend (HTTP · `detail`) | Thông báo cho người dùng |
|---|---|---|---|---|
| E1 | Tên workflow đã tồn tại trong workspace | 3 | 400 · `Invalid Workflow Creation` | Tên workflow đã tồn tại trong workspace hoặc bạn không còn quyền thao tác tại workspace này. |
| E2 | Người dùng không phải thành viên Active của workspace | 4 | 400 · `Invalid Workflow Creation` (trùng E1 — xem OBS-WF-01) | Tên workflow đã tồn tại trong workspace hoặc bạn không còn quyền thao tác tại workspace này. |
| E3 | Thiếu `name` hoặc `description` | 2 | 400 · ValidationProblemDetails *(Suy luận)* | Vui lòng nhập đầy đủ tên và mô tả quy trình. |
| E4 | `name` > 250 ký tự | 5 | 500 · `Unknown System Error` (xem OBS-WF-07) | Không thể tạo quy trình lúc này. Vui lòng thử lại sau. |
| E5 | Chưa đăng nhập / phiên hết hạn | — | 401 | Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại. |

## Dữ liệu

**Đầu vào:** `workspaceId` (Guid), `name` (string, ≤ 250), `description` (string).

**Đầu ra:** `{ data: { workflowId, workspaceId }, message: "Success" }`

## Quyết định đã chốt (Gate 0)

- Thông báo thành công (`201`): `"Tạo quy trình phê duyệt thành công."`
- **OBS-WF-01, OBS-WF-02, OBS-WF-04, OBS-WF-07** (✅) — giữ nguyên hiện trạng backend; FE map lỗi `(400, "Invalid Workflow Creation")` gộp cho E1/E2, hỗ trợ đếm UX ≤ 250 ký tự cho `name` và yêu cầu nhập `description`.
