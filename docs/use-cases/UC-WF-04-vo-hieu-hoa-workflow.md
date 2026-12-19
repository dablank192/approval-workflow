# UC-WF-04 — Vô hiệu hóa Workflow

> [!NOTE]
> **Trạng thái: APPROVED (Gate 0).** Đã chốt thông báo người dùng và giữ nguyên hiện trạng `OBS-WF-04`, `OBS-WF-05`.

| Thuộc tính | Giá trị |
|---|---|
| ID | UC-WF-04 |
| Tên | Vô hiệu hóa Workflow |
| Actor chính | Owner hoặc Admin đang Active của workspace |
| Mục tiêu | Ngừng sử dụng một workflow đang Active (chuyển sang Inactive) |
| Endpoint | `POST /api/v1/workflow/{workflowId:guid}/deactive` → `200 OK` |
| Business rules | BR-WF-01, BR-WF-03, BR-WF-15, BR-WF-16 — xem [BR-WF](../business-rules/BR-WF-workflow.md) |
| Dẫn chứng | [WorkflowDeactivate.cs](../../src/ApprovalWorkflow/Feature/Workflow/DeactivateWorkflow/WorkflowDeactivate.cs) |

## Tiền điều kiện

1. Người dùng đã đăng nhập.
2. Người dùng là thành viên Active có vai trò `Owner` hoặc `Admin` của workspace chứa workflow.
3. Workflow đang ở trạng thái **Active (`1`)**.

## Trigger

Owner/Admin chọn "Vô hiệu hóa" trên một workflow đang Active.

## Luồng chính

1. Người dùng chọn "Vô hiệu hóa" workflow.
2. Hệ thống kiểm tra workflow tồn tại.
3. Hệ thống kiểm tra người dùng là thành viên Active của workspace.
4. Hệ thống kiểm tra người dùng có vai trò `Owner` hoặc `Admin` (BR-WF-03).
5. Hệ thống kiểm tra workflow đang ở trạng thái **Active** (BR-WF-15).
6. Hệ thống chuyển trạng thái workflow sang **Inactive (`2`)**.
7. Hệ thống trả về thông báo thành công.

## Hậu điều kiện (thành công)

- Workflow ở trạng thái `Inactive` (không thể kích hoạt lại — BR-WF-16).
- Các yêu cầu Draft dùng workflow này không thể gửi duyệt được nữa ([UC-REQ-02](UC-REQ-02-gui-duyet-yeu-cau.md)).
- Các yêu cầu đã gửi (`Pending`) trước đó vẫn tiếp tục luồng duyệt bình thường vì đã snapshot các bước.

## Luồng thay thế

*Không phát hiện luồng thay thế trong backend.*

## Luồng ngoại lệ

| ID | Điều kiện | Tại bước | Backend (HTTP · `detail`) | Thông báo cho người dùng |
|---|---|---|---|---|
| E1 | Workflow không tồn tại | 2 | 404 · `Workflow not found` | Không tìm thấy quy trình phê duyệt. |
| E2 | Người dùng không phải thành viên Active của workspace | 3 | 400 · `User not belong in the Workspace` | Bạn không có quyền thao tác trên workspace này. |
| E3 | Người dùng là thành viên Active nhưng chỉ có vai trò `Member` | 4 | 403 · `Invalid Workflow Deactivation` | Chỉ Chủ sở hữu hoặc Quản trị viên mới có quyền vô hiệu hóa quy trình. |
| E4 | Workflow không ở trạng thái Active (đang Draft hoặc Inactive) | 5 | 400 · `Invalid Workflow status` | Chỉ có thể vô hiệu hóa quy trình đang ở trạng thái Hoạt động (Active). |
| E5 | Chưa đăng nhập / phiên hết hạn | — | 401 | Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại. |

## Dữ liệu

**Đầu vào:** `workflowId` (route).

**Đầu ra:** `{ data: { message: "Workflow Deactivated" }, message: "Success" }`

## Quyết định đã chốt (Gate 0)

- Thông báo thành công (`200`): `"Đã vô hiệu hóa quy trình phê duyệt."`
- **OBS-WF-04, OBS-WF-05** (✅) — giữ nguyên BE (gọi đúng đường dẫn `/deactive`, cảnh báo rõ không thể kích hoạt lại khi xác nhận vô hiệu hóa, map đủ `400`/`403`/`404`).
