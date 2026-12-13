# UC-WS-03 — Xem chi tiết Workspace

> [!NOTE]
> **Trạng thái: APPROVED (Gate 0).** Backend đã sửa `OBS-WS-01` (bổ sung `.Include` và `WorkspaceNotFoundException` `404`), đã chốt thông báo người dùng.

| Thuộc tính | Giá trị |
|---|---|
| ID | UC-WS-03 |
| Tên | Xem chi tiết Workspace |
| Actor chính | Thành viên của workspace |
| Mục tiêu | Xem thông tin tổng quan của một workspace cụ thể |
| Endpoint | `GET /api/v1/workspace/{workspaceId}` → `200 OK` |
| Business rules | BR-WS-01 — xem [BR-WS](../business-rules/BR-WS-workspace.md) |
| Dẫn chứng | [WorkspaceGet.cs](../../src/ApprovalWorkflow/Feature/Workspace/GetWorkspace/WorkspaceGet.cs) |

## Tiền điều kiện

1. Người dùng đã đăng nhập.
2. Người dùng có bản ghi thành viên trong workspace đích.

## Trigger

Người dùng chọn một workspace để xem thông tin chi tiết / cài đặt workspace.

## Luồng chính

1. Người dùng mở chi tiết workspace theo `workspaceId`.
2. Hệ thống tìm bản ghi thành viên khớp `(workspaceId, currentUserId)`.
3. Hệ thống trả về thông tin workspace (`workspaceId`, `name`, `createdBy`, `createdAt`, `updatedAt`).

## Hậu điều kiện

Không thay đổi dữ liệu.

## Luồng thay thế

*Không phát hiện luồng thay thế trong backend.*

## Luồng ngoại lệ

| ID | Điều kiện | Tại bước | Backend (HTTP · `detail`) | Thông báo cho người dùng |
|---|---|---|---|---|
| E1 | Workspace không tồn tại hoặc người dùng không phải thành viên | 2 | 404 · `Workspace not found` | Không tìm thấy workspace hoặc bạn không có quyền truy cập. |
| E2 | Chưa đăng nhập / phiên hết hạn | — | 401 | Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại. |

## Dữ liệu

**Đầu vào:** `workspaceId` (route).

**Đầu ra:** `{ data: { workspaceId, name, createdBy, createdAt, updatedAt }, message: "success" }`

## Quyết định đã chốt (Gate 0)

- **OBS-WS-01** (✅ Đã sửa chính) — Backend đã thêm `.Include(t => t.WorkSpace)` và `WorkspaceNotFoundException` (`404 · "Workspace not found"`). Còn lưu ý nhỏ chưa lọc `t.Status == MemberStatus.Active` trong query (chưa phát sinh lỗi thực tế vì chưa có API chuyển `Inactive`).
- **OBS-WS-02** (✅ đã xử lý) — đã bổ sung `ApiResponse<WorkspaceGetResult>` vào `[ProducesResponseType]`.
- **OBS-WS-08** (ℹ️) — chưa có backend integration test cho `WorkspaceGet`; frontend sẽ bổ sung unit/component/E2E test.
