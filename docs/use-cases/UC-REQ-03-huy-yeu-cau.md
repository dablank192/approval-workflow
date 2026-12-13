# UC-REQ-03 — Hủy yêu cầu

> [!WARNING]
> **DRAFT — reverse-engineered from backend.** Chưa được human owner duyệt. Cột "Thông báo cho người dùng" để **TBD** — owner điền.

| Thuộc tính | Giá trị |
|---|---|
| ID | UC-REQ-03 |
| Tên | Hủy yêu cầu |
| Actor chính | Người tạo yêu cầu |
| Mục tiêu | Chấm dứt một yêu cầu chưa kết thúc |
| Endpoint | `POST /api/v1/request/{requestId}/cancel` → `200 OK` |
| Business rules | BR-REQ-04, BR-REQ-05, BR-REQ-15, BR-REQ-16, BR-REQ-17 — xem [BR-REQ](../business-rules/BR-REQ-request.md) |
| Dẫn chứng | [RequestCancel.cs](../../src/ApprovalWorkflow/Feature/Request/CancelRequest/RequestCancel.cs) |

## Tiền điều kiện

1. Người dùng đã đăng nhập.
2. Người dùng là người tạo yêu cầu và vẫn là thành viên Active của workspace.
3. Yêu cầu đang ở trạng thái Draft hoặc Pending.

## Trigger

Người tạo chọn "Hủy yêu cầu".

## Luồng chính

1. Người tạo chọn "Hủy yêu cầu".
2. Hệ thống kiểm tra yêu cầu thuộc về người dùng **và** người dùng là thành viên Active của workspace (BR-REQ-04, BR-REQ-05).
3. Hệ thống kiểm tra yêu cầu đang Draft hoặc Pending (BR-REQ-15).
4. Hệ thống chuyển yêu cầu sang **Cancelled**, ghi thời điểm hoàn tất.
5. Hệ thống trả về trạng thái mới và thời điểm hoàn tất.

## Hậu điều kiện (thành công)

- Yêu cầu ở trạng thái `CCD`, có `completedAt`.
- Yêu cầu không còn trong hộp duyệt của bất kỳ người phê duyệt nào (BR-REQ-17).
- Không thể thao tác thêm trên yêu cầu (BR-REQ-16).

## Luồng thay thế

| ID | Điều kiện | Khác biệt so với luồng chính |
|---|---|---|
| A1 | Hủy yêu cầu **Draft** | Chưa có bước phê duyệt nào; không ảnh hưởng ai khác. |
| A2 | Hủy yêu cầu **Pending** | Các bước phê duyệt **giữ nguyên** trạng thái hiện tại (kể cả `PEN`) — xem OBS-REQ-06. Được phép kể cả khi đã có bước được duyệt — xem OBS-REQ-12. |

## Luồng ngoại lệ

| ID | Điều kiện | Tại bước | Backend (HTTP · `detail`) | Thông báo cho người dùng |
|---|---|---|---|---|
| E1 | Yêu cầu không tồn tại, **hoặc** không phải người tạo, **hoặc** không còn là thành viên Active | 2 | 403 · `Request's Owner Invalid` | TBD |
| E2 | Yêu cầu đã Approved / Rejected / Cancelled | 3 | 422 · `Request status invalid` | TBD |
| E3 | Chưa đăng nhập / phiên hết hạn | — | 401 | TBD |

## Dữ liệu

**Đầu vào:** `requestId` (route).

**Đầu ra:** `{ data: { requestId, requestStatus, completedAt }, message }`

## Vấn đề mở

- **OBS-REQ-06** — các bước phê duyệt vẫn `PEN` sau khi hủy.
- **OBS-REQ-08** — yêu cầu không tồn tại → 403 thay vì 404.
- **OBS-REQ-12** — được hủy dù đã có bước duyệt?
