# UC-WF-02 — Thêm bước phê duyệt vào Workflow

> [!WARNING]
> **DRAFT — reverse-engineered from backend.** Chưa được human owner duyệt. Cột "Thông báo cho người dùng" để **TBD** — owner điền.

| Thuộc tính | Giá trị |
|---|---|
| ID | UC-WF-02 |
| Tên | Thêm bước phê duyệt vào Workflow |
| Actor chính | Thành viên Active của workspace (mọi vai trò — xem OBS-WF-04) |
| Mục tiêu | Gắn thêm một bước phê duyệt (theo thứ tự tuần tự) cho workflow đang Draft |
| Endpoint | `POST /api/v1/workflow/step/new` → `201 Created` |
| Business rules | BR-WF-01, BR-WF-02, BR-WF-04, BR-WF-12, BR-WF-13, BR-WF-22 — xem [BR-WF](../business-rules/BR-WF-workflow.md) |
| Dẫn chứng | [WorkflowStepAdd.cs](../../src/ApprovalWorkflow/Feature/Workflow/AddWorkflowStep/WorkflowStepAdd.cs) |

## Tiền điều kiện

1. Người dùng đã đăng nhập và là thành viên Active của workspace chứa workflow.
2. Workflow tồn tại và đang ở trạng thái **Draft (`0`)**.
3. Người phê duyệt được chọn là thành viên Active của cùng workspace.

## Trigger

Người dùng chọn "Thêm bước" trong màn hình chi tiết workflow Draft.

## Luồng chính

1. Người dùng nhập **Tên bước (`name`)** và chọn **Người phê duyệt (`approvedUserId`)** *(lấy từ [UC-WS-05](UC-WS-05-xem-danh-sach-thanh-vien-workspace.md))*.
2. Người dùng xác nhận thêm bước.
3. Hệ thống kiểm tra workflow tồn tại.
4. Hệ thống kiểm tra workflow đang ở trạng thái **Draft** (BR-WF-12).
5. Hệ thống kiểm tra người thao tác là thành viên Active của workspace (BR-WF-02).
6. Hệ thống kiểm tra người phê duyệt được chọn là thành viên Active của workspace (BR-WF-04).
7. Hệ thống tự động tính thứ tự bước kế tiếp (`maxStepOrder + 1`, bắt đầu từ `1`) (BR-WF-13).
8. Hệ thống lưu bước mới và trả về `workflowId`, `workflowStepId`, `workflowStep` (thứ tự bước).

## Hậu điều kiện (thành công)

- Workflow có thêm 1 bước phê duyệt mới ở cuối danh sách bước.
- Nếu đây là bước đầu tiên, workflow đủ điều kiện để kích hoạt ở [UC-WF-03](UC-WF-03-kich-hoat-workflow.md).

## Luồng thay thế

*Không phát hiện luồng thay thế trong backend.*

## Luồng ngoại lệ

| ID | Điều kiện | Tại bước | Backend (HTTP · `detail`) | Thông báo cho người dùng |
|---|---|---|---|---|
| E1 | Workflow không tồn tại | 3 | 404 · `Workflow not found` | TBD |
| E2 | Workflow không ở trạng thái Draft (đã Active hoặc Inactive) | 4 | 400 · `Invalid Workflow` | TBD |
| E3 | Người thao tác không phải thành viên Active của workspace | 5 | 400 · `Invalid Workflow Creation` | TBD |
| E4 | Người phê duyệt không phải thành viên Active của workspace | 6 | 400 · `Invalid Workflow Creation` (trùng E3 — xem OBS-WF-01) | TBD |
| E5 | Thiếu trường bắt buộc | 2 | 400 · ValidationProblemDetails *(Suy luận)* | TBD |
| E6 | `name` > 250 ký tự | 8 | 500 · `Unknown System Error` (xem OBS-WF-07) | TBD |
| E7 | Chưa đăng nhập / phiên hết hạn | — | 401 | TBD |

## Dữ liệu

**Đầu vào:** `workflowId` (Guid), `approvedUserId` (Guid), `name` (string, ≤ 250).

**Đầu ra:** `{ data: { workflowId, workflowStepId, workflowStep }, message: "Success" }`

## Vấn đề mở

- **OBS-WF-01** (🔴) — E3 và E4 trùng HTTP 400 + `detail`.
- **OBS-WS-03** — màn hình chọn người phê duyệt từ `UC-WS-05` chưa có `displayName` để hiển thị danh sách thân thiện.
- **OBS-WF-08** — chưa có API sửa hoặc xóa bước đã thêm trong Draft.
