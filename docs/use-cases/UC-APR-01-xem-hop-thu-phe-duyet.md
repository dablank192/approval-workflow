# UC-APR-01 — Xem hộp thư phê duyệt

> [!WARNING]
> **DRAFT — reverse-engineered from backend.** Chưa được human owner duyệt. Cột "Thông báo cho người dùng" để **TBD** — owner điền.

| Thuộc tính | Giá trị |
|---|---|
| ID | UC-APR-01 |
| Tên | Xem hộp thư phê duyệt |
| Actor chính | Người dùng đã đăng nhập (Người phê duyệt) |
| Mục tiêu | Xem các bước phê duyệt đang đến lượt mình xử lý trên toàn bộ các workspace đang Active |
| Endpoint | `GET /api/v1/approval/inbox` → `200 OK` |
| Business rules | BR-APR-01, BR-APR-02, BR-APR-10, BR-APR-22 — xem [BR-APR](../business-rules/BR-APR-approval.md) |
| Dẫn chứng | [ApprovalInboxGet.cs](../../src/ApprovalWorkflow/Feature/Approval/GetApprovalInbox/ApprovalInboxGet.cs) |

## Tiền điều kiện

Người dùng đã đăng nhập.

## Trigger

Người dùng mở màn hình "Hộp thư phê duyệt" (Approval Inbox).

## Luồng chính

1. Người dùng mở hộp thư phê duyệt.
2. Hệ thống lọc các bước phê duyệt (`RequestApproval`) thỏa mãn đồng thời:
   - Bước có trạng thái `PEN` và được gán cho người dùng hiện tại.
   - Yêu cầu cha đang ở trạng thái `PED`.
   - Không có bước nào trước đó (`stepOrder` nhỏ hơn) của cùng yêu cầu đang `PEN` (BR-APR-10).
   - Người dùng đang là thành viên **Active** của workspace chứa yêu cầu (BR-APR-02).
3. Hệ thống trả về danh sách các bước cần duyệt.

## Hậu điều kiện

Không thay đổi dữ liệu.

## Luồng thay thế

| ID | Điều kiện | Kết quả |
|---|---|---|
| A1 | Không có yêu cầu nào đang chờ người dùng duyệt (hoặc người dùng chưa vào workspace nào) | Trả về mảng rỗng `[]` — **empty state** |
| A2 | Yêu cầu đã bị hủy (`CCD`), từ chối (`RJE`), hoặc chưa tới lượt bước của người dùng | Không hiển thị trong hộp thư |

## Luồng ngoại lệ

| ID | Điều kiện | Tại bước | Backend (HTTP · `detail`) | Thông báo cho người dùng |
|---|---|---|---|---|
| E1 | Chưa đăng nhập / phiên hết hạn | — | 401 | TBD |

## Dữ liệu

**Đầu ra:** `{ data: [ { requestApprovalId, requestId, workspaceId, requestTitle, requestBy, stepName, stepOrder, submittedAt } ], message: "Success" }`

- Không phân trang, không có thứ tự sắp xếp cố định (BR-APR-22).
- `requestBy` và `workspaceId` chỉ trả về `Guid` (xem OBS-APR-04).

## Vấn đề mở

- **OBS-APR-04** — thiếu tên người tạo và tên workspace trong hộp thư.
