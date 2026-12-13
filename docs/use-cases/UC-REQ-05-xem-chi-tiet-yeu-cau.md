# UC-REQ-05 — Xem chi tiết yêu cầu

> [!WARNING]
> **DRAFT — reverse-engineered from backend.** Chưa được human owner duyệt. Cột "Thông báo cho người dùng" để **TBD** — owner điền.

| Thuộc tính | Giá trị |
|---|---|
| ID | UC-REQ-05 |
| Tên | Xem chi tiết yêu cầu |
| Actor chính | Người tạo yêu cầu, hoặc người phê duyệt được gán vào một bước của yêu cầu |
| Mục tiêu | Xem nội dung yêu cầu và tiến trình phê duyệt |
| Endpoint | `GET /api/v1/request/{requestId}/detail` → `200 OK` |
| Business rules | BR-REQ-05, BR-REQ-07, BR-REQ-23 — xem [BR-REQ](../business-rules/BR-REQ-request.md) |
| Dẫn chứng | [RequestDetailGet.cs](../../src/ApprovalWorkflow/Feature/Request/GetRequestDetail/RequestDetailGet.cs) |

## Tiền điều kiện

1. Người dùng đã đăng nhập.
2. Người dùng là thành viên Active của workspace chứa yêu cầu.
3. Người dùng là người tạo, hoặc là người phê duyệt của một bước bất kỳ trong yêu cầu.

## Trigger

Người dùng mở một yêu cầu từ danh sách "Yêu cầu của tôi" hoặc từ hộp duyệt.

## Luồng chính

1. Người dùng mở chi tiết yêu cầu.
2. Hệ thống kiểm tra yêu cầu tồn tại.
3. Hệ thống kiểm tra người dùng là thành viên Active của workspace của yêu cầu (BR-REQ-05).
4. Hệ thống kiểm tra người dùng là người tạo hoặc người phê duyệt của yêu cầu (BR-REQ-07).
5. Hệ thống trả về thông tin yêu cầu kèm lịch sử phê duyệt theo thứ tự bước (BR-REQ-23).

## Hậu điều kiện

Không thay đổi dữ liệu.

## Luồng thay thế

| ID | Điều kiện | Kết quả |
|---|---|---|
| A1 | Yêu cầu Draft | `approvalHistories` rỗng (chưa gửi duyệt) |
| A2 | Người xem là người phê duyệt ở bước chưa tới lượt | Vẫn xem được đầy đủ |
| A3 | Yêu cầu Cancelled sau khi đã gửi | Các bước chưa xử lý vẫn hiển thị `PEN` — xem OBS-REQ-06 |

## Luồng ngoại lệ

| ID | Điều kiện | Tại bước | Backend (HTTP · `detail`) | Thông báo cho người dùng |
|---|---|---|---|---|
| E1 | Yêu cầu không tồn tại | 2 | 404 · `Request Not Found` | TBD |
| E2 | Không phải thành viên Active của workspace | 3 | 403 · `Invalid Request access` | TBD |
| E3 | Không phải người tạo cũng không phải người phê duyệt | 4 | 403 · `Request's Owner Invalid` | TBD |
| E4 | Chưa đăng nhập / phiên hết hạn | — | 401 | TBD |

## Dữ liệu

**Đầu ra:**

```text
{
  data: {
    requestId, workspaceId, workflowId, createdBy,
    title, description, status, submittedAt, completedAt,
    approvalHistories: [
      { requestApprovalId, stepOrder, stepName, approverUserId, status, comment, actedAt }
    ]
  },
  message
}
```

- `status` của yêu cầu dùng mã `DA/PED/APR/RJE/CCD`; `status` của bước dùng mã `PEN/APR/REJ/SKP` — xem BR-REQ §2.
- `createdBy`, `approverUserId` chỉ là Guid (`GET /api/v1/user/lookup` chỉ cho `Owner`/`Admin` tra cứu, `Member` vẫn không lấy được tên người khác) — xem OBS-REQ-03.
- Không có `createdAt` — xem OBS-REQ-13.

## Vấn đề mở

- **OBS-REQ-03** — `Member` thường không hiển thị được tên người tạo / người phê duyệt khác.
- **OBS-REQ-06** — trạng thái bước mâu thuẫn khi yêu cầu đã hủy.
- **OBS-REQ-13** — thiếu ngày tạo.
