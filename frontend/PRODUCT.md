# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

- React, TypeScript, Vite (HTTPS dev server qua `@vitejs/plugin-basic-ssl` tại `https://localhost:5173`), React Router
- TanStack Query (server state), Orval + Fetch (`credentials: 'include'`), React Hook Form + Zod
- Tailwind CSS, shadcn/ui, Lucide React
- Vitest + React Testing Library + Playwright

## Users

Thành viên trong các tổ chức / đội nhóm nội bộ sử dụng hệ thống theo từng Workspace, với 3 vai trò:
- **Owner / Admin**: Khởi tạo và quản trị workspace, tra cứu & thêm thành viên, kích hoạt/vô hiệu hóa quy trình phê duyệt, đồng thời tham gia tạo hoặc duyệt yêu cầu.
- **Member**: Tạo và gửi duyệt yêu cầu của bản thân, theo dõi tiến trình phê duyệt, xử lý hộp thư phê duyệt khi được chỉ định ở các bước.

Người dùng làm việc trên giao diện web tác vụ hàng ngày (`Operate` mode), cần thông tin rõ ràng, quét nhanh trạng thái, thao tác ít bước thừa và phản hồi lỗi minh bạch bằng Tiếng Việt.

## Product Purpose

**Approval Workflow** là ứng dụng web quản lý quy trình phê duyệt nội bộ theo từng Workspace:
- Chuẩn hóa các luồng duyệt nhiều bước tuần tự (Workflow) thay cho việc duyệt rời rạc qua chat/email.
- Minh bạch hóa lịch sử và tiến trình xử lý từng yêu cầu (`Draft → Pending → Approved / Rejected / Cancelled`).
- Tập trung toàn bộ các bước đang chờ duyệt của cá nhân vào một hộp thư phê duyệt duy nhất.

## Operating Context

- Môi trường web doanh nghiệp nội bộ, ưu tiên desktop (`1280px+`) và tương thích responsive trên tablet/mobile.
- Ngôn ngữ giao diện: **Tiếng Việt 100%** (nhãn, tiêu đề, menu, nút bấm, validation, thông báo lỗi).
- Xác thực bằng cookie `HttpOnly; Secure; SameSite=Lax` (`access_token`) thời hạn cố định **30 phút** (không có refresh API; gặp `401` ngoài màn hình đăng nhập sẽ dọn cache phiên và điều hướng về `/login`).
- Giai đoạn triển khai theo từng cụm Use Case qua 3 cổng duyệt (`Alignment → UI Design → Implementation Plan`). Đã hoàn thành **Auth + User** (`UC-AUTH-01..03`, `UC-USER-01..02`), **Workspace** (`UC-WS-01..05`), và đang triển khai **Workflow** (`UC-WF-01..06`).

## Capabilities and Constraints

- **Đã khóa phạm vi & triển khai (Auth + User + Workspace + Workflow)**:
  - Đăng ký tài khoản (`UC-AUTH-01`), Đăng nhập (`UC-AUTH-02`), Đăng xuất (`UC-AUTH-03`), Hồ sơ & nhận diện phiên hiện tại (`UC-USER-01`).
  - Tra cứu người dùng theo workspace (`UC-USER-02`): tích hợp vào UI thêm thành viên của cụm Workspace (`UC-WS-04`).
  - Không gian làm việc (`UC-WS-01..05`): tạo workspace, danh sách workspace của tôi & bộ chuyển Workspace trên `AppShell`, chi tiết workspace, xem danh sách thành viên (`userId`-only) và thêm thành viên với vai trò `A`/`M`.
  - Quy trình phê duyệt (`UC-WF-01..06`): danh sách quy trình theo workspace, tạo quy trình Draft, thêm bước phê duyệt tuần tự gắn thành viên Active, xem chi tiết quy trình, kích hoạt (`Draft → Active`) và vô hiệu hóa (`Active → Inactive`) cho `Owner`/`Admin`.
- **Ràng buộc nghiệp vụ & kỹ thuật (`AGENTS.md`)**:
  - Frontend không tự bù đắp hay thay đổi logic nghiệp vụ backend; không thêm global state library ngoài TanStack Query / React Hook Form / local state / React Router.
  - Không hiển thị dữ liệu hoặc hành động không có trong tài liệu BA đã duyệt và OpenAPI runtime.

## Brand Commitments

- **Tên sản phẩm**: `Approval Workflow`
- **Ngôn ngữ**: Tiếng Việt 100%
- **Bố cục chuẩn đã chốt**:
  - Cụm xác thực (`/login`, `/register`): Dạng clean centered card trên nền trung tính, tập trung vào biểu mẫu.
  - App Shell (các route đã đăng nhập): Sidebar trái (dành cho bộ chuyển Workspace, Hộp thư duyệt, Yêu cầu của tôi, Quy trình, Thành viên) + Topbar gọn (tiêu đề ngữ cảnh, menu tài khoản & Đăng xuất).

## Evidence on Hand

- Đặc tả nghiệp vụ đã duyệt (Gate 0): `docs/business-rules/BR-AUTH-auth.md`, `BR-USER-user.md`, `BR-WS-workspace.md`, `BR-WF-workflow.md` và `docs/use-cases/UC-AUTH-01..03`, `UC-USER-01..02`, `UC-WS-01..05`, `UC-WF-01..06`.
- Hợp đồng API runtime: OpenAPI `3.1.1` từ ASP.NET Core backend (`https://localhost:7267/openapi/v1.json`).
- Báo cáo căn chỉnh đã duyệt (Gate 1): `frontend/reports/UC-AUTH-USER/01-alignment-report.md`, `frontend/reports/UC-WS/01-alignment-report.md`, `frontend/reports/UC-WF/01-alignment-report.md`.
- Lưu ý: Chưa có bộ nhận diện thương hiệu (logo/màu hãng) hay ảnh minh họa riêng; sử dụng hệ thống icon Lucide React và typography sạch.

## Product Principles

1. **Rõ ràng trước, trang trí sau (`Operate`)**: Thông tin trạng thái, nhãn trường và hành động chính phải đọc hiểu ngay trong 2 giây.
2. **Trung thực với hợp đồng nghiệp vụ**: Mọi trạng thái, lỗi và phân quyền bám sát 1-1 tài liệu BA và OpenAPI đã duyệt.
3. **Phản hồi đầy đủ mọi trạng thái**: Luôn thiết kế rõ loading skeleton, trạng thái rỗng có định hướng, lỗi form từng trường và lỗi hệ thống có lối thoát.
4. **Nhất quán xuyên suốt các module**: Khung App Shell, hệ thống nút bấm, bảng màu ngữ nghĩa và ngôn ngữ Tiếng Việt được giữ đồng nhất để mở rộng sang `Workspace`, `Workflow`, `Request`, `Approval`.

## Accessibility & Inclusion

- Đạt chuẩn tương phản WCAG AA cho toàn bộ văn bản, nhãn lỗi, badge trạng thái và nút hành động.
- Hỗ trợ đầy đủ điều hướng bàn phím: `Tab` theo thứ tự logic, `focus-visible` ring rõ ràng, `Enter` submit form, vùng lỗi thông báo thân thiện screen-reader (`aria-invalid`, `aria-describedby`, `role="alert"`).
- Mọi ô nhập liệu đều có `<label>` cố định bên trên; không dùng `placeholder` thay cho nhãn.
