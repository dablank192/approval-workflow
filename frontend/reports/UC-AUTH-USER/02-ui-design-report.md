# 02 UI Design Report — Auth & User (`UC-AUTH-USER`)

> **Gate 2 Artifact (Phase 6–7)** · Trạng thái: **APPROVED (Gate 2)** — Đã duyệt theo Cách 1 (không tạo prototype trước, tinh chỉnh trực quan trên UI thật ở Phase 13).
> Dựa trên:
> - [01-alignment-report.md](01-alignment-report.md) (**APPROVED Gate 1**)
> - [PRODUCT.md](../../PRODUCT.md) (Impeccable `init`)
> - Impeccable Mode: **`Operate`** (Enterprise SaaS — ưu tiên khả năng quét nhanh, phân cấp rõ ràng, ngôn ngữ Tiếng Việt 100%)

---

## Phạm vi màn hình đợt này (theo Gate 1)

| Route | Màn hình | Use Case | Ghi chú |
|---|---|---|---|
| `/login` | Đăng nhập | `UC-AUTH-02` | Public route (đã đăng nhập sẽ tự điều hướng vào `/`) |
| `/register` | Đăng ký tài khoản | `UC-AUTH-01` | Public route (đã đăng nhập sẽ tự điều hướng vào `/`) |
| `/` | Trang chủ / Khởi đầu sau đăng nhập | `UC-USER-01`, `UC-AUTH-03` | Nằm trong `AppShell` có `AuthGuard`; empty onboarding state chờ các module tiếp theo |
| `/profile` | Hồ sơ cá nhân & Phiên đăng nhập | `UC-USER-01`, `UC-AUTH-03` | Nằm trong `AppShell` có `AuthGuard` |
| *(Không dựng màn riêng)* | `UC-USER-02` (`GET /api/v1/user/lookup`) | `UC-USER-02` | Chuẩn bị sẵn tầng API/hook Orval + test để gắn vào `UC-WS-04` (đã duyệt ở Gate 1) |

---

## 1. ASCII / Text Wireframes

### 1.1 Màn hình Đăng nhập (`/login` — `UC-AUTH-02`)

```text
+-------------------------------------------------------------------+
|  [Canvas: #F8FAFC — nền trung tính sáng, căn giữa card max 420px] |
|                                                                   |
|                    [Icon] Approval Workflow                       |
|                                                                   |
|        +-------------------------------------------------+        |
|        | Đăng nhập                                       |        |
|        | Truy cập không gian làm việc và hộp thư duyệt.  |        |
|        |-------------------------------------------------|        |
|        | [Banner lỗi / hết phiên - chỉ hiện khi có lỗi]  |        |
|        | (!) Email hoặc mật khẩu không chính xác.        |        |
|        |-------------------------------------------------|        |
|        | Email *                                         |        |
|        | [ ten@congty.vn                               ] |        |
|        |                                                 |        |
|        | Mật khẩu *                                      |        |
|        | [ ••••••••••••                         (Hiện) ] |        |
|        |                                                 |        |
|        | [            Đăng nhập (Primary)              ] |        |
|        |-------------------------------------------------|        |
|        | Chưa có tài khoản?  [Đăng ký tài khoản]         |        |
|        +-------------------------------------------------+        |
|                                                                   |
+-------------------------------------------------------------------+
```

### 1.2 Màn hình Đăng ký (`/register` — `UC-AUTH-01`)

```text
+-------------------------------------------------------------------+
|  [Canvas: #F8FAFC — nền trung tính sáng, căn giữa card max 420px] |
|                                                                   |
|                    [Icon] Approval Workflow                       |
|                                                                   |
|        +-------------------------------------------------+        |
|        | Tạo tài khoản                                   |        |
|        | Đăng ký để tham gia quy trình phê duyệt nội bộ. |        |
|        |-------------------------------------------------|        |
|        | [Banner lỗi - chỉ hiện khi 406 / 400 / 500]     |        |
|        | (!) Email này đã được sử dụng. Vui lòng dùng... |        |
|        |-------------------------------------------------|        |
|        | Tên hiển thị *                                  |        |
|        | [ Nguyễn Văn A                                ] |        |
|        |                                                 |        |
|        | Email *                                         |        |
|        | [ ten@congty.vn                               ] |        |
|        |                                                 |        |
|        | Mật khẩu *                                      |        |
|        | [ ••••••••••••                         (Hiện) ] |        |
|        |                                                 |        |
|        | [             Đăng ký (Primary)               ] |        |
|        |-------------------------------------------------|        |
|        | Đã có tài khoản?  [Đăng nhập]                   |        |
|        +-------------------------------------------------+        |
|                                                                   |
+-------------------------------------------------------------------+
```

### 1.3 App Shell & Trang chủ Onboarding (`/` — `UC-USER-01`, `UC-AUTH-03`)

*Trên màn hình `< 768px` (mobile), Sidebar trái thu gọn thành Drawer mở từ nút menu trên Topbar.*

```text
+--------------------+----------------------------------------------+
| [Sidebar #F1F5F9]  | [Topbar 56px #FFFFFF]                        |
|                    | [=] Tổng quan               [NA] Nguyễn A v  |
| Approval Workflow  |                             +--------------+ |
| ------------------ |                             | Nguyễn Văn A | |
| [Khung Workspace]  |                             | a@congty.vn  | |
| (Sẽ mở ở cụm WS)   |                             |--------------| |
|                    |                             | Hồ sơ cá nhân| |
| ĐIỀU HƯỚNG         |                             |--------------| |
| > Tổng quan        |                             | Đăng xuất    | |
|   Hồ sơ cá nhân    |                             +--------------+ |
|                    +----------------------------------------------+
|                    | [Content Area max-w-4xl, padding 24px/32px]  |
|                    |                                              |
|                    | +------------------------------------------+ |
|                    | | Xin chào, Nguyễn Văn A                   | |
|                    | | Phiên làm việc của bạn đã sẵn sàng.      | |
|                    | |------------------------------------------| |
|                    | | Quy trình phê duyệt trên hệ thống:       | |
|                    | | [1. Workspace] -> [2. Workflow] ->       | |
|                    | | [3. Gửi yêu cầu] -> [4. Phê duyệt]       | |
|                    | |                                          | |
|                    | | Hiện tại: Phân hệ xác thực và hồ sơ      | |
|                    | | cá nhân đã hoạt động. Các phân hệ quản   | |
|                    | | trị Workspace, Quy trình, Yêu cầu và     | |
|                    | | Phê duyệt sẽ được mở ở các đợt tiếp.     | |
|                    | |                                          | |
|                    | | [Xem hồ sơ cá nhân]                      | |
|                    | +------------------------------------------+ |
|                    |                                              |
+--------------------+----------------------------------------------+
```

### 1.4 Màn hình Hồ sơ cá nhân (`/profile` — `UC-USER-01`, `UC-AUTH-03`)

```text
+--------------------+----------------------------------------------+
| [Sidebar #F1F5F9]  | [Topbar 56px #FFFFFF]                        |
|  (như 1.3)         | [=] Hồ sơ cá nhân           [NA] Nguyễn A v  |
|                    +----------------------------------------------+
|                    | [Content Area max-w-2xl, padding 24px/32px]  |
|                    |                                              |
|                    | Hồ sơ cá nhân                                |
|                    | Thông tin định danh và phiên làm việc.       |
|                    |                                              |
|                    | +------------------------------------------+ |
|                    | | [NA]  Nguyễn Văn A                       | |
|                    | |       a@congty.vn                        | |
|                    | |------------------------------------------| |
|                    | | Tên hiển thị                             | |
|                    | | Nguyễn Văn A                             | |
|                    | |                                          | |
|                    | | Email                                    | |
|                    | | a@congty.vn                              | |
|                    | |                                          | |
|                    | | Mã người dùng (User ID)                  | |
|                    | | 8f14e45f-eaab-4c1a-8f02-1234567890ab [Copy]
|                    | +------------------------------------------+ |
|                    |                                              |
|                    | +------------------------------------------+ |
|                    | | Phiên đăng nhập                          | |
|                    | | Phiên làm việc có hiệu lực tối đa 30     | |
|                    | | phút kể từ lần đăng nhập gần nhất.       | |
|                    | |                                          | |
|                    | | [Đăng xuất khỏi thiết bị này]            | |
|                    | +------------------------------------------+ |
|                    |                                              |
+--------------------+----------------------------------------------+
```

---

## 2. Component Inventory

| Component | Purpose | Data Source | Main Actions |
|---|---|---|---|
| `AuthLayout` | Khung nền căn giữa card (`max-w-[420px]`), brand mark `Approval Workflow`, responsive padding mobile/desktop | Local UI | Điều hướng giữa `/login` & `/register` |
| `LoginForm` | Biểu mẫu đăng nhập (`email`, `password`), toggle ẩn/hiện mật khẩu, validation client + hiển thị lỗi BA | `POST /api/v1/auth/login` (Orval mutation) + Router state (banner hết phiên / vừa đăng ký) | Submit đăng nhập, invalidate/fetch `user/me`, điều hướng vào `/` |
| `RegisterForm` | Biểu mẫu đăng ký (`displayName`, `email`, `password`), toggle ẩn/hiện mật khẩu, validation client + lỗi BA | `POST /api/v1/auth/register` (Orval mutation) | Submit đăng ký, chuyển `/login` kèm thông báo thành công |
| `AuthGuard` | Bảo vệ các route yêu cầu đăng nhập; xử lý skeleton bootstrap, `401` redirect về `/login`, lỗi `404`/`500` có nút thử lại | `GET /api/v1/user/me` (TanStack Query) | Redirect `/login` khi `401`, `refetch()` khi lỗi mạng/500 |
| `GuestGuard` | Chuyển hướng người đã đăng nhập khỏi `/login` và `/register` về `/` | `GET /api/v1/user/me` (TanStack Query) | Redirect `/` nếu phiên đang hợp lệ |
| `AppShell` | Khung làm việc Enterprise (`Sidebar` 240px desktop / Drawer mobile + `Topbar` 56px + Main Content) | `GET /api/v1/user/me` (qua context/query) | Chuyển route (`Tổng quan`, `Hồ sơ cá nhân`), đóng/mở sidebar mobile |
| `AccountMenu` | Menu tài khoản ở góc phải Topbar hiển thị chữ cái đầu + `displayName` + `email` | `CurrentUserGetResult` | Điều hướng `/profile`, kích hoạt `Đăng xuất` |
| `LogoutButton` | Nút / menu item đăng xuất dùng chung ở `AccountMenu` và `/profile` | `POST /api/v1/auth/logout` (Orval mutation) | Gọi logout, `queryClient.clear()`, điều hướng `/login` |
| `OnboardingHomeCard` | Trạng thái mở đầu sau đăng nhập khi chưa có module Workspace/Request/Approval | `CurrentUserGetResult` | Điều hướng `/profile` |
| `ProfileCard` | Thẻ hiển thị `displayName`, `email`, `id` (monospace + nút sao chép ID có phản hồi `"Đã sao chép"`) | `GET /api/v1/user/me` | Sao chép `User ID` vào clipboard |

---

## 3. UI State Matrix

### 3.1 Cụm Xác thực (`/login`, `/register`)

| Màn hình | State | Trigger | UI Behavior |
|---|---|---|---|
| `/login`, `/register` | **Initial** | Mở route khi chưa có phiên | Render form trống, nút chính sẵn sàng, tự focus ô đầu tiên (`email` ở Login, `displayName` ở Register). |
| `/login` | **Post-Register Info** | Vừa tạo tài khoản thành công ở `/register` | Hiện banner thông tin màu xanh/trung tính: *"Tạo tài khoản thành công. Vui lòng đăng nhập để tiếp tục."* |
| `/login` | **Session Expired** | Bị chuyển từ route cần auth do hết phiên `401` | Hiện banner cảnh báo: *"Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."* (`BR-AUTH-08`). |
| `/login`, `/register` | **Client Validation** | Bỏ trống trường bắt buộc và bấm Submit | Không gửi API; hiển thị lỗi ngay dưới từng ô thiếu bằng Tiếng Việt (*"Vui lòng nhập..."*), gắn `aria-invalid="true"`. |
| `/login`, `/register` | **Submit-in-progress** | Đang chờ API `login`/`register` | Vô hiệu hóa nút chính + hiển thị spinner + nhãn `"Đang đăng nhập..."` / `"Đang tạo tài khoản..."`; khóa chỉnh sửa nút để chống submit đúp. |
| `/login` | **Success** | `200 OK` | Fetch/sync `/api/v1/user/me`, điều hướng sang `/` (hoặc route trước đó trước khi bị `401`). |
| `/register` | **Success** | `201 Created` | Điều hướng sang `/login` kèm thông báo tạo tài khoản thành công. |
| `/login` | **Business Error (401)** | `401` (`Invalid Username or Password`) | Giữ nguyên `email`, hiển thị alert: *"Email hoặc mật khẩu không chính xác."* (không redirect). |
| `/register` | **Business Error (406)** | `406` (`Email is invalid or duplicate`) | Giữ dữ liệu đã nhập, focus lại ô `email`, hiển thị alert: *"Email này đã được sử dụng. Vui lòng dùng email khác."* |
| `/login`, `/register` | **Server Validation (400)** | `400` (`ValidationProblemDetails`) | Hiển thị thông báo BA tương ứng (`UC-AUTH-01.E2` / `UC-AUTH-02.E2`). |
| `/login`, `/register` | **Technical Error (500/Network)** | `500` hoặc mất kết nối | Hiển thị alert: *"Không thể đăng ký tài khoản lúc này. Vui lòng thử lại sau."* (Register) / *"Đã xảy ra lỗi kết nối. Vui lòng thử lại."* (Login). |

### 3.2 App Shell, Hồ sơ & Đăng xuất (`AuthGuard`, `/`, `/profile`, `AccountMenu`)

| Vùng / Màn hình | State | Trigger | UI Behavior |
|---|---|---|---|
| `AuthGuard` | **Loading (Bootstrap)** | Truy cập `/` hoặc `/profile` lần đầu | Hiện **Skeleton App Shell** (thanh sidebar giả + topbar giả + khối nội dung skeleton), không hiện spinner giữa trang trống. |
| `AuthGuard` | **Unauthorized (401)** | Chưa đăng nhập hoặc hết phiên 30 phút (`401`) | Dọn toàn bộ TanStack Query cache (`queryClient.clear()`); chuyển về `/login` (gắn cờ hết phiên nếu trước đó user đã đăng nhập). |
| `AuthGuard` | **User Not Found (404)** | `GET /user/me` trả `404` (`User Not Found`) | Hiển thị thẻ lỗi rõ ràng: *"Không tìm thấy thông tin tài khoản. Vui lòng đăng nhập lại."* + nút `Quay lại đăng nhập`. |
| `AuthGuard` | **Technical Error (500/Network)** | `GET /user/me` lỗi `500` hoặc lỗi mạng | Hiển thị thẻ lỗi có 2 hành động: `Thử lại` (`refetch`) và `Đăng nhập lại`. |
| `/` (`OnboardingHomeCard`) | **Loaded (Onboarding)** | `/user/me` trả `200 OK` | Hiển thị lời chào cá nhân hóa + sơ đồ 4 bước tổng quan của sản phẩm + CTA `Xem hồ sơ cá nhân`. |
| `/profile` (`ProfileCard`) | **Loaded** | `/user/me` trả `200 OK` | Render `displayName`, `email`, `id` (fallback `"—"` nếu trường nào `null` — Gap #5). Bấm `Sao chép ID` đổi nhãn tạm `Đã sao chép` trong 2 giây. |
| `AccountMenu` / `/profile` | **Logout-in-progress** | Bấm `Đăng xuất` (`POST /api/v1/auth/logout`) | Vô hiệu hóa nút/menu đăng xuất, hiển thị `"Đang đăng xuất..."`. |
| `AccountMenu` / `/profile` | **Logout Success** | `204 No Content` | `queryClient.clear()` + chuyển về `/login`. |
| `AccountMenu` / `/profile` | **Logout Technical Error** | `500` / lỗi mạng khi logout | Hiện thông báo lỗi ngắn và mở lại nút để thử lại. |

---

## 4. Impeccable Design Directives Summary

* **Surface Mode (`Operate`)**: Giao diện công cụ tác vụ B2B tập trung tối đa vào độ rõ nét, tốc độ quét thông tin và tính nhất quán hệ thống. Không trang trí thừa, không motion màu mè; chuyển động chỉ dùng cho đóng/mở menu, drawer mobile và hover/focus state (150–200ms, tôn trọng `prefers-reduced-motion`).
* **Visual System & Density (`shape` + `operate.md`)**:
  * **Palette (Restrained Enterprise)**: Nền canvas trung tính lạnh (`slate-50`), bề mặt thẻ trắng sạch (`white`) có viền mảnh sắc nét (`slate-200`), sidebar tách lớp nhẹ (`slate-100/80`) và một màu nhấn chính xác (Indigo/Slate-900 cho hành động chính, Red cho lỗi, Amber cho cảnh báo hết phiên).
  * **Typography**: Một họ sans-serif công việc sạch sẽ (hệ thống font chuẩn / Inter), tỷ lệ chữ chặt (`1.125–1.2`), dùng `tabular-nums` + monospace cho `User ID` (UUID) để dễ đối chiếu.
  * **Spacing Rhythm**: Bám lưới 4px/8px nghiêm ngặt (`24px` padding thẻ, `16px` khoảng cách giữa các trường form, `56px` chiều cao topbar, `240px` chiều rộng sidebar).
* **Empty & First-Run Strategy (`/impeccable onboard`)**:
  * Màn hình `/` sau khi đăng nhập không để trống hay đặt dữ liệu giả; dùng `OnboardingHomeCard` để chứng thực phiên đăng nhập đang hoạt động (`Xin chào, <DisplayName>`), tóm tắt 4 mắt xích quy trình của hệ thống và dẫn sang `/profile`.
* **UX Copy Refinements (`/impeccable clarify`)**:
  * Nhãn form cố định phía trên ô nhập, placeholder chỉ là ví dụ (`ten@congty.vn`, `Nguyễn Văn A`).
  * Nút hành động dùng động từ cụ thể (`Đăng nhập`, `Đăng ký`, `Đăng xuất`, `Sao chép ID`), tránh các nhãn chung chung (`OK`, `Submit`).
  * Thông báo lỗi sử dụng chính xác 100% các câu Tiếng Việt đã được owner phê duyệt ở Gate 0, có gắn `role="alert"` cho trình đọc màn hình.

---

> **Ghi chú**: Báo cáo tuân thủ `SKILL.md §10–11` (không tạo prototype code trước, không sinh ảnh mockup vì chưa có yêu cầu riêng).
> **Bước tiếp theo**: Đợi Human Owner duyệt **Gate 2** để chuyển sang **Phase 8–9 (`03-implementation-plan.md`)**.
