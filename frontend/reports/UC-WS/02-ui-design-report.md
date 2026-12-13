# 02 UI Design Report — Workspace (`UC-WS-01` .. `UC-WS-05`)

> **Gate 2 Artifact (Phase 6–7)** · Trạng thái: **APPROVED (Gate 2)** — Đã được Human Owner phê duyệt để lập Implementation Plan (`03-implementation-plan.md`). Đã rà soát và thiết kế theo quy trình chuẩn **Impeccable** (`impeccable context` + 4 playbooks [operate.md](file:///C:/Users/Administrator/.gemini/config/skills/impeccable/reference/operate.md), [shape.md](file:///C:/Users/Administrator/.gemini/config/skills/impeccable/reference/shape.md), [onboard.md](file:///C:/Users/Administrator/.gemini/config/skills/impeccable/reference/onboard.md), [clarify.md](file:///C:/Users/Administrator/.gemini/config/skills/impeccable/reference/clarify.md)) và kiểm tra đồng bộ chéo với toàn bộ màn **Auth + User** hiện có.
>
> Nguồn căn cứ:
> - [01-alignment-report.md](01-alignment-report.md) (**APPROVED Gate 1 — 5/5 UCs ALIGNED**)
> - [PRODUCT.md](../../PRODUCT.md) & [DESIGN.md](../../DESIGN.md) (`Operate` mode, `#f8fafc`/`#ffffff`/`#f1f5f9`/`#0f172a`, Indigo focus/selection)
> - Quét `impeccable detect --json src/layouts src/features src/components src/index.css`: `0` vi phạm ở baseline Auth + User

---

## 1. Shape Design Brief (`/impeccable shape`)

1. **Tác vụ & người dùng (`Operate` mode):** Thành viên đã đăng nhập vào `Approval Workflow` cần: (a) xem danh sách workspace Active và vai trò tương ứng (`UC-WS-02`), (b) tạo nhanh workspace mới khi bắt đầu công việc (`UC-WS-01`), (c) kiểm tra thông tin định danh và dấu thời gian workspace (`UC-WS-03`), và (d) xem danh sách thành viên (`UC-WS-05`) hoặc nếu là `Owner`/`Admin` thì tra cứu tài khoản (`UC-USER-02`) và thêm thành viên với quyền `A`/`M` (`UC-WS-04`).
2. **Đầu ra & bằng chứng thành công:** Chuyển đổi workspace tức thì trong `AppShell`; tạo workspace xong mở thẳng `/workspaces/:id`; xem thành viên rõ ràng dù API chỉ trả `userId` (`OBS-WS-03`); thêm thành viên mới mà không gán nhầm role `O` (`BR-WS-05`) và hiển thị chính xác mọi lỗi nghiệp vụ từ backend.
3. **Hướng tương tác cốt lõi (theo `operate.md` — *tránh lạm dụng modal khi inline/progressive tốt hơn*):**
   - **First-run empty state (`UC-WS-02.A1`):** Nhúng **trực tiếp** biểu mẫu tạo workspace 1 trường (`workspaceName`) ngay trong card trạng thái trống của `/` và `/workspaces` (giảm 1 bước click mở modal theo `onboard.md`: *Time to Value*).
   - **Tạo workspace khi đã có workspace / từ Switcher (`UC-WS-01`):** Dùng `CreateWorkspaceDialog` để giữ nguyên ngữ cảnh trang đang làm việc.
   - **Xem tổng quan vs Thành viên (`UC-WS-03`, `UC-WS-05`):** Dùng điều hướng theo Tab (`Tổng quan` | `Thành viên`) dưới `WorkspaceHeader` thống nhất kèm mục con trong Sidebar khi đang ở `/workspaces/:workspaceId/*`.
   - **Thêm thành viên (`UC-WS-04` + `UC-USER-02`):** Dùng `AddMemberDialog` (overlay `role="dialog"` ESC-dismissible) ngay trên `/workspaces/:workspaceId/members` để người quản trị không mất ngữ cảnh bảng thành viên hiện có.
4. **Phạm vi & ranh giới bất biến (`AGENTS.md`):** Không thêm nút đổi tên/xóa workspace, không thêm thao tác xóa/đổi vai trò/vô hiệu hóa thành viên (`OBS-WS-07`), không gửi tham số `roles` lên server (`OBS-WS-04`), không hiển thị lựa chọn vai trò `Owner (O)` trong form thêm thành viên (`BR-WS-05`).

---

## 2. Phạm vi màn hình & định tuyến

| Route / Vùng UI | Màn hình / Thành phần | Use Case | Ghi chú thiết kế |
|---|---|---|---|
| `AppShell` Sidebar & Topbar | `WorkspaceSwitcher` + nhóm link ngữ cảnh + tiêu đề động | `UC-WS-02`, `UC-WS-01` | Thay thế khối nét đứt hiện tại ở [AppShell.tsx](../../src/layouts/AppShell.tsx#L53-L58) |
| `/` | Trang chủ Tổng quan (`HomePage` nâng cấp) | `UC-WS-02`, `UC-WS-01`, `UC-USER-01` | Loại bỏ banner placeholder cũ; hiện workspace của tôi + form tạo nhanh nếu rỗng |
| `/workspaces` | Danh sách Workspace (`WorkspaceListPage`) | `UC-WS-02`, `UC-WS-01` | Grid thẻ `1/2/3` cột theo breakpoint, tìm nhanh theo tên ở client, nút `+ Tạo workspace` |
| Dialog (`CreateWorkspaceDialog`) | Tạo Workspace mới | `UC-WS-01` | Chỉ dùng từ `/workspaces` (khi đã có dữ liệu) và từ `WorkspaceSwitcher` |
| `/workspaces/:workspaceId` | Chi tiết Workspace — Tổng quan (`WorkspaceDetailPage`) | `UC-WS-03`, `UC-WS-02` | `WorkspaceHeader` + `WorkspaceInfoCard` (`name`, `workspaceId`, `createdBy`, `createdAt`, `updatedAt`) |
| `/workspaces/:workspaceId/members` | Chi tiết Workspace — Thành viên (`WorkspaceMembersPage`) | `UC-WS-05`, `UC-WS-04`, `UC-USER-02` | Bảng trên desktop / card list gọn trên mobile (`< 640px`), lọc role client-side, nút `+ Thêm thành viên` cho `O`/`A` |

---

## 3. ASCII / Text Wireframes

### 3.1 `AppShell` — Workspace Switcher & Điều hướng ngữ cảnh

```text
+--------------------+-----------------------------------------------------+
| [Sidebar #F1F5F9]  | [Topbar 56px #FFFFFF]                               |
|                    | [=] Workspace · Phòng Kỹ thuật       [NA] Nguyễn A v|
| Approval Workflow  |-----------------------------------------------------|
| ------------------ |                                                     |
| WORKSPACE HIỆN TẠI |   <Outlet />                                        |
| [v] Phòng Kỹ thuật |                                                     |
|     Chủ sở hữu     |   *(Dropdown WorkspaceSwitcher khi bấm — portal)*   |
| +----------------+ |   (Giới hạn max-h với cuộn khi nhiều workspace)     |
| | Phòng Kỹ thuật*| |                                                     |
| | Phòng Nhân sự  | |                                                     |
| |----------------| |                                                     |
| | + Tạo workspace| |                                                     |
| | Tất cả không.. | |                                                     |
| +----------------+ |                                                     |
|                    |                                                     |
| ĐIỀU HƯỚNG         |                                                     |
|   Tổng quan        |                                                     |
| > Không gian làm.. |                                                     |
|   Hồ sơ cá nhân    |                                                     |
|                    |                                                     |
| TRONG WORKSPACE    |  *(Chỉ hiện khi URL có :workspaceId hợp lệ)*        |
|   Thông tin chung  |                                                     |
|   Thành viên       |                                                     |
+--------------------+-----------------------------------------------------+
```

### 3.2 Trang chủ `/` & Danh sách Workspace (`/workspaces` — `UC-WS-02`, `UC-WS-01`)

#### A. Khi đã có ≥ 1 workspace

```text
+------------------------------------------------------------------------+
| Không gian làm việc của tôi                     [ + Tạo workspace ]    |
| Chọn một workspace để xem thông tin tổng quan hoặc quản lý thành viên. |
|------------------------------------------------------------------------|
| [ Tìm nhanh theo tên workspace...                    ]     3 workspace |
|                                                                        |
| +-------------------------------+  +-------------------------------+   |
| | Phòng Kỹ thuật    [Chủ sở hữu]|  | Phòng Kế toán  [Quản trị viên]|   |
| | ID: a1b2c3d4...567890ab       |  | ID: f8e7d6c5...12345678       |   |
| |-------------------------------|  |-------------------------------|   |
| | [Tổng quan]    [Thành viên ->]|  | [Tổng quan]    [Thành viên ->]|   |
| +-------------------------------+  +-------------------------------+   |
+------------------------------------------------------------------------+
```

#### B. Trạng thái rỗng (`UC-WS-02.A1` — `/impeccable onboard`: *nhúng form tạo ngay, không ép bấm mở modal*)

```text
+------------------------------------------------------------------------+
|                      [Icon Building2 trong vòng nhạt]                  |
|                Chưa có không gian làm việc (workspace)                 |
|  Tạo workspace đầu tiên để làm Chủ sở hữu và mời thành viên tham gia,  |
|  hoặc chờ Quản trị viên thêm tài khoản của bạn vào nhóm có sẵn.        |
|                                                                        |
|  +------------------------------------------------------------------+  |
|  | Tên workspace *                                                  |  |
|  | [ Ví dụ: Phòng Vận hành                                ]  0/200  |  |
|  | [ Tạo workspace đầu tiên (Primary) ]                             |  |
|  +------------------------------------------------------------------+  |
+------------------------------------------------------------------------+
```

### 3.3 Chi tiết Workspace (`/workspaces/:workspaceId` — `UC-WS-03`)

```text
+------------------------------------------------------------------------+
| <- Danh sách workspace                                                 |
| Phòng Kỹ thuật   [Vai trò: Chủ sở hữu]                                 |
|------------------------------------------------------------------------|
| [ Tổng quan (Active) ]   [ Thành viên ]                                |
|------------------------------------------------------------------------|
| +--------------------------------------------------------------------+ |
| | Thông tin workspace                                                | |
| | Thông tin định danh và thời gian cập nhật của không gian làm việc. | |
| |--------------------------------------------------------------------| |
| | Tên workspace        Phòng Kỹ thuật                                | |
| | Mã Workspace (ID)    a1b2c3d4-5678-90ab-cdef-1234567890ab [Sao chép| |
| | Mã người tạo         e9f8d7c6-1111-2222-3333-444455556666 [Sao chép| |
| | Ngày tạo             13/12/2026 14:20                              | |
| | Cập nhật lần cuối    13/12/2026 14:20                              | |
| +--------------------------------------------------------------------+ |
+------------------------------------------------------------------------+

--- Khi 404 · "Workspace not found" (UC-WS-03.E1) ---
+------------------------------------------------------------------------+
| [!] Không tìm thấy workspace hoặc bạn không có quyền truy cập.         |
| Có thể liên kết không đúng hoặc bạn chưa được thêm vào workspace này.  |
|                        [ Quay lại danh sách workspace ]                |
+------------------------------------------------------------------------+
```

### 3.4 Thành viên Workspace (`/workspaces/:workspaceId/members` — `UC-WS-05`, `UC-WS-04`)

```text
+------------------------------------------------------------------------+
| <- Danh sách workspace                                                 |
| Phòng Kỹ thuật   [Vai trò: Chủ sở hữu]            [ + Thêm thành viên ]|
|------------------------------------------------------------------------|
| [ Tổng quan ]   [ Thành viên (Active) ]                                |
|------------------------------------------------------------------------|
| Lọc vai trò (trên danh sách hiện có):                                 |
| [Tất cả (4)] [Chủ sở hữu (1)] [Quản trị viên (1)] [Thành viên (2)]     |
|                                                                        |
| Ghi chú dữ liệu: Danh sách hiển thị theo Mã người dùng (UUID) do API   |
| hiện chưa trả tên hiển thị hay email ở bảng này.                       |
|------------------------------------------------------------------------|
| +--------------------------------------------------------------------+ |
| | Mã người dùng (User ID)           | Vai trò       | Trạng thái |Ngày |
| |-----------------------------------|---------------|------------|-----|
| | e9f8...556666 [Sao chép] (Bạn)    | Chủ sở hữu    | Hoạt động  | ... |
| | b4a3...990011 [Sao chép]          | Quản trị viên | Hoạt động  | ... |
| | c1d2...334455 [Sao chép]          | Thành viên    | Hoạt động  | ... |
| +--------------------------------------------------------------------+ |
+------------------------------------------------------------------------+
```

*(Trên mobile `< 640px`, bảng chuyển sang danh sách thẻ xếp dọc theo `operate.md` để không cắt cụt UUID hoặc tràn ngang. Nút `[ + Thêm thành viên ]` chỉ hiện khi `roleInWorkspace` là `O` hoặc `A`.)*

### 3.5 Hộp thoại Thêm thành viên (`AddMemberDialog` — `UC-WS-04` + `UC-USER-02`)

```text
+----------------------------------------------------------+
| Thêm thành viên vào Phòng Kỹ thuật                   [X] |
| Tìm tài khoản đã đăng ký bằng Email hoặc User ID.        |
|----------------------------------------------------------|
| [Alert lỗi submit (403/404/400/500) — ẩn mặc định]       |
|                                                          |
| Bước 1: Tìm người dùng                                   |
| Tra cứu theo:  (•) Email   ( ) User ID (UUID)            |
| [ binh.tran@congty.vn                  ] [ Tìm kiếm ]    |
|                                                          |
| [Kết quả tra cứu — UC-USER-02]                           |
| +------------------------------------------------------+ |
| | Trần Thị Bình              [Chưa thuộc workspace]    | |
| | binh.tran@congty.vn                                  | |
| | User ID: b4a3c2d1-0000-1111-2222-333344445555        | |
| +------------------------------------------------------+ |
|                                                          |
| Bước 2: Chọn vai trò gán *  (khóa nếu đã là thành viên)  |
| +------------------------------------------------------+ |
| | (•) Thành viên (M)                                   | |
| |     Tạo và gửi yêu cầu, tạo workflow nháp, phê duyệt | |
| +------------------------------------------------------+ |
| +------------------------------------------------------+ |
| | ( ) Quản trị viên (A)                                | |
| |     Thêm thành viên và kích hoạt/vô hiệu hóa workflow| |
| +------------------------------------------------------+ |
|----------------------------------------------------------|
|                    [ Hủy ]  [ Thêm vào workspace ]       |
+----------------------------------------------------------+
```

---

## 4. Component Inventory & UI State Matrix

### 4.1 Component Inventory

| Component | Mục đích | Nguồn dữ liệu / Hook | Primitive & Helper dùng chung |
|---|---|---|---|
| `CopyButton` *(mới — trích xuất dùng chung)* | Sao chép UUID kèm trạng thái `"Đã sao chép"` 2 giây (`lucide-react` `Copy`/`Check`) | — | Dùng chung cho `ProfileCard`, `WorkspaceInfoCard`, `MemberListTable` |
| `Dialog` *(primitive mới)* | Hộp thoại accessible (`@radix-ui/react-dialog`: focus trap, `Escape`, backdrop) | — | Tương đồng style với `Card` và `DropdownMenu` |
| `Badge` *(primitive mới)* | Nhãn vai trò (`O`/`A`/`M`), trạng thái (`Hoạt động`/`Ngưng hoạt động`), thẻ `(Bạn)` | — | Màu ngữ nghĩa từ `DESIGN.md` |
| `WorkspaceSwitcher` | Bộ chọn workspace trong `AppShell` | `useMyWorkspacesQuery` (`GET /api/v1/workspace`) | Dùng `DropdownMenu` cùng phong cách `AccountMenu` |
| `WorkspaceHeader` | Header chung 2 tab `Tổng quan` & `Thành viên` + nút hành động | `useMyWorkspacesQuery` (lấy `roleInWorkspace`, `name`) | Dùng `Badge`, `NavLink` tab |
| `WorkspaceCreateForm` & `CreateWorkspaceDialog` | Form 1 trường `workspaceName` tái sử dụng cả inline (empty state) lẫn dialog | `useCreateWorkspaceMutation` (`POST /api/v1/workspace/new`) | React Hook Form + Zod (`workspaceName` required; gợi ý ≤ 200 ký tự) |
| `WorkspaceListPage` / `HomePage` | Liệt kê workspace, lọc client-side, onboarding empty state | `useMyWorkspacesQuery` | Card grid + Skeleton loading |
| `WorkspaceDetailPage` & `WorkspaceInfoCard` | Chi tiết `name`, `workspaceId`, `createdBy`, `createdAt`, `updatedAt` | `useWorkspaceDetailQuery` (`GET /api/v1/workspace/:id`) | `Card`, `CopyButton`, `Alert` |
| `WorkspaceMembersPage` & `MemberListTable` | Bảng/card thành viên + filter vai trò client-side (`OBS-WS-04`) | `useWorkspaceMembersQuery` (`GET /api/v1/workspace/members`) | `Badge`, `CopyButton`, Skeleton |
| `AddMemberDialog` | Tra cứu `UC-USER-02` + gán role `A`/`M` + submit `UC-WS-04` | `useUserLookupQuery` + `useAddWorkspaceMemberMutation` | `Dialog`, `Alert`, `Input`, `Button` |

### 4.2 Ma trận trạng thái UI (đầy đủ mọi component theo `operate.md` & `clarify.md`)

| Luồng | Trạng thái | Hành vi UI & Thông báo (đã chốt Gate 0) |
|---|---|---|
| `UC-WS-02` Danh sách | `Loading` | 3 card skeleton cùng kích thước grid (không dùng spinner toàn trang theo `operate.md`) |
| | `Empty` (`A1`) | Card onboarding nhúng form tạo workspace đầu tiên + giải thích chờ Admin mời |
| | `Search Empty` | Khi lọc tên ở client không khớp: `"Không tìm thấy workspace khớp với từ khóa."` + nút `"Xóa tìm kiếm"` |
| | `Error` (`E2`) | `"Không thể tải danh sách workspace. Vui lòng thử lại."` + nút `Tải lại` |
| `UC-WS-01` Tạo WS | `Validation` | Trống: `"Vui lòng nhập tên workspace."` (inline `role="alert"` + `aria-invalid`) |
| | `Submitting` | Disable input & nút, hiện spinner `"Đang tạo..."` |
| | `Error` (`E1/E2`) | `400`: `"Vui lòng nhập tên workspace."` · `500`: `"Không thể tạo workspace lúc này. Vui lòng thử lại sau."` |
| | `Success` (`201`) | Invalidate `GET /api/v1/workspace`, thông báo `"Tạo workspace thành công."`, điều hướng `/workspaces/:id` |
| `UC-WS-03` Chi tiết | `Loading` | Card skeleton 5 hàng |
| | `404` (`E1`) | `"Không tìm thấy workspace hoặc bạn không có quyền truy cập."` + nút về `/workspaces` |
| `UC-WS-05` Thành viên | `Loading` | Table skeleton 4 hàng |
| | `Filter Empty` | Khi lọc role client-side không có kết quả: thông báo + nút `"Hiển thị tất cả"` |
| | `404` (`E1`) | `"Không tìm thấy workspace hoặc bạn không còn quyền xem danh sách thành viên."` + nút về `/workspaces` |
| `UC-WS-04` Thêm TV | `Searching` | Disable ô tìm + nút `"Đang tìm..."` |
| | `Not Found` (`A1`) | `"Không tìm thấy người dùng phù hợp."` |
| | `Already Member` | Hiện user + badge `"Đã là thành viên"`, khóa bước chọn vai trò & nút thêm |
| | `Add Errors` | `403 Invalid Roles Assignment` / `403 Member already exised` / `404 User Not Found` / `400` → đúng câu tiếng Việt Gate 0 |
| | `Success` (`201`) | Banner `"Đã thêm thành viên vào workspace."`, invalidate danh sách thành viên, đóng dialog |
| Chung (`401`) | `Session Expired` | Dọn cache phiên, chuyển `/login` với banner `"Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."` |

---

## 5. Kiểm tra đồng bộ & Audit cụm Auth + User (`clarify.md` & `operate.md`)

Đã rà soát trực tiếp các màn hình đã ship của cụm Auth + User ([LoginForm.tsx](../../src/features/auth/components/LoginForm.tsx), [RegisterForm.tsx](../../src/features/auth/components/RegisterForm.tsx), [AccountMenu.tsx](../../src/features/user/components/AccountMenu.tsx), [ProfileCard.tsx](../../src/features/user/components/ProfileCard.tsx), [OnboardingHomeCard.tsx](../../src/features/user/components/OnboardingHomeCard.tsx), [AppShell.tsx](../../src/layouts/AppShell.tsx), [router.tsx](../../src/app/router.tsx)) để đảm bảo **không có độ vênh ngôn ngữ, token hay trải nghiệm** khi ghép với Workspace:

| Màn / Thành phần Auth + User | Trạng thái hiện tại (Kiểm tra thực tế) | Điểm cần đồng bộ ở đợt triển khai Workspace | Giữ nguyên |
|---|---|---|---|
| **Bảng thuật ngữ (`clarify.md`)** | `ProfileCard` dùng `"Mã người dùng (User ID)"`; `LoginForm` dùng `"không gian làm việc"`; `RegisterForm` dùng `"Tạo tài khoản"` | Thống nhất thuật ngữ xuyên suốt 2 cụm:<br>• `Workspace` / `Không gian làm việc`: dùng **"Workspace"** trong nhãn thao tác/tên tab (`Tạo workspace`, `Danh sách workspace`, `Tên workspace`) và **"không gian làm việc"** trong câu mô tả.<br>• `Mã người dùng (User ID)`, `Mã Workspace (ID)`, `Mã người tạo`: luôn giữ cụm `"Mã ..."` kèm `font-mono tabular-nums`. | Copy thông báo lỗi Auth/User đã chốt ở Gate 0 |
| **`OnboardingHomeCard.tsx` (`/`)** | Đang có banner tĩnh *"Các phân hệ quản trị Workspace... sẽ được mở ở các đợt tiếp theo"* | **Cập nhật đồng bộ:** Thay banner lỗi thời bằng **trạng thái Workspace thật** (`UC-WS-02` + `UC-WS-01`): hiện danh sách workspace nhanh nếu đã có, hoặc nhúng onboarding tạo workspace đầu tiên nếu rỗng; cập nhật tiến độ bước 1 (`Workspace` = Đã sẵn sàng). | Bố cục tổng thể `max-w-4xl`, giữ CTA `Xem hồ sơ cá nhân` |
| **`AppShell.tsx` & `router.tsx`** | Sidebar có ô nét đứt `"Sẽ mở khi kích hoạt phân hệ Workspace"`; Topbar chỉ tra `ROUTE_TITLES` tĩnh | **Cập nhật đồng bộ:** Thay ô nét đứt bằng `WorkspaceSwitcher`; bổ sung link `Không gian làm việc` (`/workspaces`) và nhóm link `Trong workspace` (`Thông tin chung`, `Thành viên`); nâng cấp `ProtectedAppLayout` tính tiêu đề Topbar động cho route `/workspaces/:workspaceId/*`. | Khung `w-60` sidebar, `h-14` topbar, mobile drawer + `Escape`, `AccountMenu` |
| **`ProfileCard.tsx` & `AccountMenu.tsx`** | Đang lặp logic `getInitials()` ở 2 file và logic copy UUID viết riêng trong `ProfileCard` | **Refactor nhẹ đồng bộ (không đổi hành vi/test):** Tách `CopyButton` dùng chung (`ProfileCard` + `WorkspaceInfoCard` + `MemberListTable`) và helper `getInitials` dùng chung để tránh lặp mã (`AGENTS.md` code quality). | Hành vi hiển thị `displayName`, `email`, `user.id`, nút Đăng xuất |
| **`LoginForm.tsx` & `RegisterForm.tsx`** | Đã đạt `0` vi phạm từ `impeccable detect`, đủ `aria-invalid`, `aria-describedby`, `role="alert"`, button height `h-10`, palette chuẩn `Operate` | **Không cần sửa.** Workspace form (`CreateWorkspaceDialog`, `AddMemberDialog`) tái sử dụng chính xác pattern label `*`, inline `role="alert"`, `<Alert variant="error">`, và focus ring `#4338ca` của 2 màn này. | Toàn bộ UI & hành vi `LoginForm`, `RegisterForm` |
| **`PRODUCT.md`** | Mục `Operating Context` vẫn ghi *"Đợt hiện tại: cụm Auth + User"* | **Cập nhật đồng bộ khi triển khai:** Cập nhật tiến độ sang **Auth + User + Workspace**, giữ nguyên phần nguyên tắc và `DESIGN.md` tokens. | Toàn bộ tokens màu/font/spacing trong `DESIGN.md` & `src/index.css` |

---

## 6. Tóm tắt chỉ dẫn Impeccable áp dụng cho Workspace

- **Mode (`operate.md`):** Giữ visual world `Operate` hiện tại — 100% `sans` chuẩn + `mono tabular-nums` cho UUID/ngày giờ; transitions `150ms` chỉ dùng để biểu đạt trạng thái (mở dropdown, dialog, feedback copy); không thêm màu trang trí thừa ngoài role badges và semantic states.
- **Empty states (`onboard.md`):** Giảm ma sát đến mức tối thiểu (*Time to Value*) bằng form tạo workspace nhúng trực tiếp khi `workspaces === []`, thay vì bắt người dùng đọc card rỗng rồi mở thêm dialog.
- **UX Copy (`clarify.md`):** Mọi nút bấm dùng động từ + tân ngữ cụ thể (`Tạo workspace`, `Tìm kiếm`, `Thêm vào workspace`, `Quay lại danh sách workspace`, không dùng `OK`/`Xác nhận` chung chung); giải thích minh bạch giới hạn API `userId`-only ở bảng thành viên (`OBS-WS-03`) và filter client-side (`OBS-WS-04`).
- **Kiểm tra sau khi code (Phase 12–13):** Sẽ chạy `impeccable.cmd detect --json` và quy trình `critique` + `audit` + `polish` trên cả phần mới của Workspace lẫn các vùng đồng bộ (`AppShell`, `HomePage`, `ProfileCard`).

---

**✅ Trạng thái Gate 2**: **APPROVED** — Đã mở khóa chuyển sang **Phase 8–9 ([03-implementation-plan.md](03-implementation-plan.md))**.
