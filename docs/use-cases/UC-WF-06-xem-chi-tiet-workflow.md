# UC-WF-06 — Xem chi tiết Workflow

> [!NOTE]
> **Trạng thái: APPROVED (Gate 0).** Đã chốt thông báo người dùng và giữ nguyên hiện trạng `OBS-WF-03`.

| Thuộc tính | Giá trị |
|---|---|
| ID | UC-WF-06 |
| Tên | Xem chi tiết Workflow |
| Actor chính | Thành viên Active của workspace (mọi vai trò) |
| Mục tiêu | Xem thông tin workflow và danh sách các bước phê duyệt theo thứ tự |
| Endpoint | `GET /api/v1/workflow/{workflowId:guid}/detail` → `200 OK` |
| Business rules | BR-WF-01, BR-WF-02, BR-WF-24 — xem [BR-WF](../business-rules/BR-WF-workflow.md) |
| Dẫn chứng | [WorkflowDetailGet.cs](../../src/ApprovalWorkflow/Feature/Workflow/GetWorkflowDetail/WorkflowDetailGet.cs) |

## Tiền điều kiện

1. Người dùng đã đăng nhập.
2. Người dùng là thành viên Active của workspace chứa workflow.

## Trigger

Người dùng mở một workflow từ danh sách workflow ([UC-WF-05](UC-WF-05-xem-danh-sach-workflow-theo-workspace.md)).

## Luồng chính

1. Người dùng chọn xem chi tiết workflow theo `workflowId`.
2. Hệ thống kiểm tra workflow tồn tại.
3. Hệ thống kiểm tra người dùng là thành viên Active của workspace chứa workflow (BR-WF-02).
4. Hệ thống trả về thông tin workflow và danh sách `steps` sắp xếp theo `stepOrder` tăng dần (BR-WF-24).

## Hậu điều kiện

Không thay đổi dữ liệu.

## Luồng thay thế

| ID | Điều kiện | Kết quả |
|---|---|---|
| A1 | Workflow Draft chưa có bước nào | `steps` là mảng rỗng `[]` |

## Luồng ngoại lệ

| ID | Điều kiện | Tại bước | Backend (HTTP · `detail`) | Thông báo cho người dùng |
|---|---|---|---|---|
| E1 | Workflow không tồn tại | 2 | 404 · `Workflow not found` | Không tìm thấy quy trình phê duyệt. |
| E2 | Người dùng không phải thành viên Active của workspace | 3 | 400 · `Invalid Workflow` | Bạn không có quyền xem quy trình phê duyệt này. |
| E3 | Chưa đăng nhập / phiên hết hạn | — | 401 | Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại. |

## Dữ liệu

**Đầu vào:** `workflowId` (route).

**Đầu ra:**

```text
{
  data: {
    workflowId, workspaceId, name, description, status,
    steps: [ { workflowStepId, stepName, stepOrder, approvalUserId } ]
  },
  message: "Success"
}
```

## Quyết định đã chốt (Gate 0)

- Luồng thay thế `A1` (`steps: []`): Hiển thị trạng thái trống ở phần các bước phê duyệt kèm gợi ý thêm bước đầu tiên nếu workflow đang ở trạng thái `Draft`.
- **OBS-WF-03** (✅) — giữ nguyên BE chỉ trả `approvalUserId`; FE hiển thị `User ID` (kèm sao chép & nhãn `(Bạn)` nếu trùng người dùng hiện tại).
