# UC-WF-03 — Kích hoạt Workflow

> [!WARNING]
> **DRAFT — reverse-engineered from backend.** Chưa được human owner duyệt. Cột "Thông báo cho người dùng" để **TBD** — owner điền.

| Thuộc tính | Giá trị |
|---|---|
| ID | UC-WF-03 |
| Tên | Kích hoạt Workflow |
| Actor chính | Owner hoặc Admin đang Active của workspace |
| Mục tiêu | Chuyển workflow từ Draft sang Active để cho phép gửi duyệt yêu cầu |
| Endpoint | `POST /api/v1/workflow/{workflowId:guid}/activate` → `200 OK` |
| Business rules | BR-WF-01, BR-WF-03, BR-WF-14 — xem [BR-WF](../business-rules/BR-WF-workflow.md) |
| Dẫn chứng | [WorkflowActivate.cs](../../src/ApprovalWorkflow/Feature/Workflow/ActivateWorkflow/WorkflowActivate.cs) |

## Tiền điều kiện

1. Người dùng đã đăng nhập.
2. Người dùng là thành viên Active có vai trò `Owner` hoặc `Admin` của workspace chứa workflow.
3. Workflow đang ở trạng thái **Draft (`0`)** và có **ít nhất 1 bước** phê duyệt.

## Trigger

Owner/Admin chọn "Kích hoạt" trên một workflow Draft.

## Luồng chính

1. Người dùng chọn "Kích hoạt" workflow.
2. Hệ thống kiểm tra workflow tồn tại.
3. Hệ thống kiểm tra người dùng là thành viên Active có vai trò `Owner` hoặc `Admin` của workspace (BR-WF-03).
4. Hệ thống kiểm tra workflow đang ở trạng thái **Draft** (BR-WF-14).
5. Hệ thống kiểm tra workflow có ít nhất 1 bước phê duyệt (BR-WF-14).
6. Hệ thống chuyển trạng thái workflow sang **Active (`1`)**.
7. Hệ thống trả về thông báo thành công.

## Hậu điều kiện (thành công)

- Workflow ở trạng thái `Active`.
- Thành viên workspace có thể gửi duyệt các yêu cầu gắn với workflow này ([UC-REQ-02](UC-REQ-02-gui-duyet-yeu-cau.md)).
- Không thể thêm bước mới vào workflow này nữa ([UC-WF-02](UC-WF-02-them-buoc-phe-duyet.md)).

## Luồng thay thế

*Không phát hiện luồng thay thế trong backend.*

## Luồng ngoại lệ

| ID | Điều kiện | Tại bước | Backend (HTTP · `detail`) | Thông báo cho người dùng |
|---|---|---|---|---|
| E1 | Workflow không tồn tại | 2 | 404 · `Workflow not found` | TBD |
| E2 | Người dùng không thuộc workspace, Inactive, hoặc chỉ có vai trò `Member` | 3 | 400 · `User not belong in the Workspace` (xem OBS-WF-05) | TBD |
| E3 | Workflow không ở trạng thái Draft (đang Active hoặc Inactive) | 4 | 400 · `Invalid Workflow status` | TBD |
| E4 | Workflow chưa có bước phê duyệt nào | 5 | 406 · `Invalid Workflow Activation` | TBD |
| E5 | Chưa đăng nhập / phiên hết hạn | — | 401 | TBD |

## Dữ liệu

**Đầu vào:** `workflowId` (route).

**Đầu ra:** `{ data: { message: "Workflow activated" }, message: "Success" }`

## Vấn đề mở

- **OBS-WF-05** — `Member` bị từ chối với HTTP `400` thay vì `403` (lệch với `UC-WF-04`).
- **OBS-WF-07** — không cập nhật `UpdatedAt`.
