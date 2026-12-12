# UC-WS-03 — Xem chi tiết Workspace

> [!WARNING]
> **DRAFT — reverse-engineered from backend.** Chưa được human owner duyệt. Cột "Thông báo cho người dùng" để **TBD** — owner điền.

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
| E1 | Workspace không tồn tại hoặc người dùng không phải thành viên | 2 | 500 · `Unknown System Error` (do lỗi `NullReferenceException` — xem OBS-WS-01) | TBD |
| E2 | Chưa đăng nhập / phiên hết hạn | — | 401 | TBD |

> [!CAUTION]
> Backend hiện **thiếu `.Include(t => t.WorkSpace)`** và **thiếu kiểm tra `null`** (`OBS-WS-01`). Use case này **không an toàn để tích hợp** trước khi backend khắc phục.

## Dữ liệu

**Đầu vào:** `workspaceId` (route).

**Đầu ra:** `{ data: { workspaceId, name, createdBy, createdAt, updatedAt }, message: "success" }`

## Vấn đề mở

- **OBS-WS-01** (🔴) — lỗi `Include` + `null` check + không lọc `Active`.
- **OBS-WS-02** (✅ đã xử lý) — đã bổ sung `ApiResponse<WorkspaceGetResult>` vào `[ProducesResponseType]`.
- **OBS-WS-08** — chưa có integration test.
