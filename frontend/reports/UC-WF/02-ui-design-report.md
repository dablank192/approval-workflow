# 02 UI Design Report — Workflow (`UC-WF-01` .. `UC-WF-06`)

> **Gate 2 Artifact (Phase 6–7)** · Trạng thái: **APPROVED (Gate 2)** — Đã được Human Owner phê duyệt để lập Implementation Plan (`03-implementation-plan.md`). Thiết kế theo quy trình **Impeccable** (`impeccable context`, `Operate` mode, `shape`, `onboard`, `clarify`) và đồng bộ 100% khung lưới `max-w-5xl` + header không giật với cụm **Workspace** & **Auth + User**.
>
> Nguồn căn cứ:
> - [01-alignment-report.md](01-alignment-report.md) (**APPROVED Gate 1 — 6/6 UCs ALIGNED**)
> - [PRODUCT.md](../../PRODUCT.md) & [DESIGN.md](../../DESIGN.md) (`Operate` mode, `#f8fafc`/`#ffffff`/`#f1f5f9`/`#0f172a`, Indigo focus/selection)

---

## 1. Shape Design Brief (`/impeccable shape` & `operate.md`)

1. **Tác vụ & người dùng (`Operate` mode):** Thành viên Active trong một workspace cần lập danh sách quy trình phê duyệt (`UC-WF-05`), tạo quy trình Nháp (`UC-WF-01`), thêm tuần tự các bước phê duyệt gắn với từng thành viên duyệt (`UC-WF-02`), và đối với `Owner`/`Admin` thì kích hoạt (`UC-WF-03`) hoặc vô hiệu hóa quy trình (`UC-WF-04`).
2. **Quyết định cấu trúc tương tác cốt lõi (theo `operate.md` — *ưu tiên inline hơn modal cho tác vụ lặp lại*):**
   - **Tạo quy trình đầu tiên khi danh sách rỗng (`UC-WF-05.A1`):** Nhúng **trực tiếp** `WorkflowCreateForm` vào empty state (giảm 1 bước click mở modal theo `onboard.md`, nhất quán với `WorkspaceEmptyState`). Khi đã có quy trình, nút `+ Tạo quy trình` ở header mở `CreateWorkflowDialog`.
   - **Thêm bước phê duyệt (`UC-WF-02`):** Đặt **form inline ngay cuối danh sách bước** trên trang chi tiết quy trình `Draft` thay vì modal — vì người dùng thường thêm liên tiếp 2–5 bước tuần tự; nút gửi hiển thị rõ số thứ tự bước kế tiếp (`Thêm bước #1`, `Thêm bước #2`, ... khớp `BR-WF-13`).
   - **Kích hoạt (`UC-WF-03`) & Vô hiệu hóa (`UC-WF-04`):** Dùng hộp thoại xác nhận có tên hành động rõ ràng (`Kích hoạt quy trình` / `Vô hiệu hóa quy trình`) vì đây là chuyển trạng thái một chiều không hoàn tác được (`Draft → Active` khóa thêm bước; `Active → Inactive` không thể bật lại theo `BR-WF-16`).
   - **Căn lề & chống giật chuyển tab:** Giữ đồng nhất `mx-auto max-w-5xl space-y-6` và `WorkspaceHeader` (`sm:min-h-10`) giữa tất cả 3 tab `Tổng quan` | `Quy trình` | `Thành viên`.
3. **Phạm vi bất biến (`AGENTS.md`):** Không có nút sửa/xóa quy trình, không có nút sửa/xóa/kéo-thả đổi thứ tự bước (`BR-WF-16`, `OBS-WF-08`), không có nút kích hoạt lại quy trình `Inactive`, không gửi param lọc `status` lên server (`OBS-WF-06`).

---

## 2. Phạm vi màn hình & định tuyến

| Route / Vùng UI | Màn hình / Thành phần | Use Case | Ghi chú |
|---|---|---|---|
| `AppShell` Sidebar & `WorkspaceHeader` | Thêm mục **`Quy trình`** cạnh `Tổng quan` và `Thành viên` | `UC-WF-05` | Đồng bộ tiêu đề Topbar động tại `router.tsx` |
| `/` (`OnboardingHomeCard`) | Cập nhật bước `2. Workflow` thành **Đã sẵn sàng** (tick xanh) | Đồng bộ | Giữ nguyên bố cục `max-w-4xl` của trang chủ |
| `/workspaces/:workspaceId/workflows` | Danh sách Quy trình (`WorkflowListPage`) | `UC-WF-05`, `UC-WF-01` | Lọc trạng thái + tìm tên phía client, empty state nhúng form tạo, nút `+ Tạo quy trình` mở dialog |
| `/workspaces/:workspaceId/workflows/:workflowId` | Chi tiết Quy trình (`WorkflowDetailPage`) | `UC-WF-06`, `UC-WF-02`, `UC-WF-03`, `UC-WF-04` | Thông tin quy trình, danh sách bước tuần tự (`stepOrder` tăng dần), form thêm bước inline khi `Draft`, nút & dialog `Kích hoạt` / `Vô hiệu hóa` cho `O`/`A` |

---

## 3. ASCII / Text Wireframes

### 3.1 Danh sách Quy trình (`/workspaces/:workspaceId/workflows` — `UC-WF-05`, `UC-WF-01`)

```text
+----------------------------------------------------------------------------+
| <- Danh sách workspace                                                     |
| Phòng Kỹ thuật  [Vai trò: Chủ sở hữu]                  [ + Tạo quy trình ] |
|----------------------------------------------------------------------------|
| [ Tổng quan ]   [ Quy trình (Active) ]   [ Thành viên ]                    |
|----------------------------------------------------------------------------|
| +------------------------------------------------------------------------+ |
| | Quy trình phê duyệt (3)                                                | |
| | Danh sách quy trình trong workspace (mới nhất trước).                  | |
| |                                                                        | |
| | [Tất cả (3)] [Nháp (1)] [Hoạt động (1)] [Ngưng hoạt động (1)]          | |
| | [ Tìm nhanh theo tên hoặc mô tả quy trình... ]                         | |
| |------------------------------------------------------------------------| |
| | Tên quy trình & Mô tả             | Trạng thái      | Số bước | Thao tác| |
| |-----------------------------------|-----------------|---------|--------| |
| | Duyệt mua sắm thiết bị            | [Nháp]          | 2 bước  | Xem -> | |
| | Quy trình mua laptop & màn hình   |                 |         |        | |
| |-----------------------------------|-----------------|---------|--------| |
| | Duyệt nghỉ phép nội bộ            | [Hoạt động]     | 1 bước  | Xem -> | |
| | Áp dụng cho toàn phòng kỹ thuật   |                 |         |        | |
| |-----------------------------------|-----------------|---------|--------| |
| | Quy trình cũ 2025                 | [Ngưng hoạt động]| 2 bước | Xem -> | |
| +------------------------------------------------------------------------+ |
+----------------------------------------------------------------------------+

--- Empty State (UC-WF-05.A1 — nhúng form tạo ngay) ---
+----------------------------------------------------------------------------+
|                      [Icon GitBranch trong vòng nhạt]                      |
|                  Workspace này chưa có quy trình phê duyệt                 |
|   Tạo quy trình đầu tiên ở trạng thái Nháp, sau đó thêm các bước duyệt     |
|   tuần tự và nhờ Quản trị viên kích hoạt để bắt đầu nhận yêu cầu.          |
|                                                                            |
|   +--------------------------------------------------------------------+   |
|   | Tên quy trình *                                                    |   |
|   | [ Ví dụ: Phê duyệt mua sắm thiết bị                     ]   0/250  |   |
|   | Mô tả *                                                            |   |
|   | [ Mô tả ngắn mục đích và phạm vi áp dụng của quy trình...        ] |   |
|   |                                      [ Tạo quy trình đầu tiên ]    |   |
|   +--------------------------------------------------------------------+   |
+----------------------------------------------------------------------------+
```

*(Trên mobile `< 768px`, bảng chuyển thành danh sách thẻ dọc gọn để không tràn ngang).*

### 3.2 Hộp thoại Tạo Quy trình (`CreateWorkflowDialog` — `UC-WF-01`)

```text
+--------------------------------------------------------+
| Tạo quy trình phê duyệt mới                        [X] |
| Quy trình mới sẽ ở trạng thái Nháp (Draft).            |
|--------------------------------------------------------|
| [Alert lỗi 400 / 500 — ẩn mặc định]                    |
|                                                        |
| Tên quy trình *                                        |
| [ Phê duyệt tạm ứng công tác                         ] |
| Tên phải duy nhất trong workspace.              26/250 |
|                                                        |
| Mô tả *                                                |
| [ Quy trình phê duyệt chi phí đi lại và lưu trú...   ] |
|--------------------------------------------------------|
|                         [ Hủy ]  [ Tạo quy trình ]     |
+--------------------------------------------------------+
```

### 3.3 Chi tiết Quy trình (`/workspaces/:workspaceId/workflows/:workflowId` — `UC-WF-06`, `02`, `03`, `04`)

```text
+----------------------------------------------------------------------------+
| <- Danh sách quy trình                                                     |
| Duyệt mua sắm thiết bị   [Nháp]                      [ Kích hoạt quy trình]|
| *(Khi Active & O/A: nút đổi thành [ Vô hiệu hóa quy trình ])*              |
| *(Khi Member hoặc Inactive: không hiển thị nút hành động trạng thái)*      |
|----------------------------------------------------------------------------|
| [Banner thành công / lỗi trạng thái — chỉ hiện khi có phản hồi]            |
|                                                                            |
| +------------------------------------------------------------------------+ |
| | Thông tin quy trình                                                    | |
| | Mô tả: Quy trình mua laptop và màn hình cho nhân sự mới.               | |
| | Mã quy trình: 01a2...9c8d [Sao chép]  ·  Số bước: 2 bước               | |
| +------------------------------------------------------------------------+ |
|                                                                            |
| +------------------------------------------------------------------------+ |
| | Các bước phê duyệt tuần tự (2)                                         | |
| | Yêu cầu sẽ đi qua từng bước theo thứ tự từ 1 đến hết.                  | |
| |------------------------------------------------------------------------| |
| | (1) Trưởng nhóm kiểm tra ngân sách                                     | |
| |     Người duyệt: 01a2...766fd [Sao chép] [Chủ sở hữu] [Bạn]            | |
| |------------------------------------------------------------------------| |
| | (2) Giám đốc phê duyệt cuối                                            | |
| |     Người duyệt: 01a2...2c5e  [Sao chép] [Quản trị viên]               | |
| |------------------------------------------------------------------------| |
| | --- Thêm bước phê duyệt mới (chỉ hiện khi trạng thái = Nháp) ---       | |
| | Tên bước *                                                             | |
| | [ Kế toán xác nhận chứng từ                               ]   25/250   | |
| | Người phê duyệt (Thành viên Active của workspace) *                    | |
| | [ Chọn thành viên: 01a2...2c5e · Quản trị viên              v ]        | |
| | Lưu ý: Hiện chưa hỗ trợ sửa hoặc xóa bước sau khi thêm.                | |
| |                                                 [ + Thêm bước #3 ]     | |
| +------------------------------------------------------------------------+ |
+----------------------------------------------------------------------------+
```

### 3.4 Hộp thoại xác nhận Kích hoạt & Vô hiệu hóa (`UC-WF-03`, `UC-WF-04`)

```text
--- Xác nhận Kích hoạt (UC-WF-03) ---
+----------------------------------------------------------+
| Kích hoạt quy trình "Duyệt mua sắm thiết bị"?        [X] |
| Sau khi kích hoạt, quy trình sẽ sẵn sàng nhận yêu cầu    |
| mới và bạn không thể thêm bước phê duyệt nào nữa.        |
|                                                          |
|                     [ Hủy ]   [ Kích hoạt quy trình ]    |
+----------------------------------------------------------+

--- Xác nhận Vô hiệu hóa (UC-WF-04) ---
+----------------------------------------------------------+
| Vô hiệu hóa quy trình "Duyệt mua sắm thiết bị"?      [X] |
| Quy trình sau khi vô hiệu hóa sẽ không thể kích hoạt     |
| lại. Các yêu cầu Nháp sẽ không thể gửi duyệt; các yêu    |
| cầu đang chờ duyệt trước đó vẫn tiếp tục bình thường.    |
|                                                          |
|                     [ Hủy ]  [ Vô hiệu hóa quy trình ]   |
+----------------------------------------------------------+
```

---

## 4. Component Inventory & UI State Matrix

### 4.1 Component Inventory

| Component | Vai trò & Mục đích | Nguồn dữ liệu / Hook | Primitive dùng chung |
|---|---|---|---|
| `Textarea` *(primitive mới)* | Ô nhập mô tả nhiều dòng nhất quán style `Input` (`DESIGN.md`) | — | `src/components/ui/textarea.tsx` |
| `WorkflowStatusBadge` | Hiển thị badge trạng thái (`0` Nháp · amber, `1` Hoạt động · emerald, `2` Ngưng hoạt động · neutral) | `WorkflowStatus` (`0\|1\|2`) | `Badge` |
| `WorkflowCreateForm` & `CreateWorkflowDialog` | Form 2 trường (`name` ≤ 250, `description` bắt buộc), tái sử dụng cho cả empty state lẫn dialog (`UC-WF-01`) | `useCreateWorkflowMutation` | `Input`, `Textarea`, `Label`, `Alert`, `Dialog` |
| `WorkflowEmptyState` | Empty state `UC-WF-05.A1` nhúng trực tiếp `WorkflowCreateForm` | — | `Card`, `WorkflowCreateForm` |
| `WorkflowListPage` & `WorkflowListTable` | Danh sách quy trình kèm lọc status & tìm kiếm client-side (`UC-WF-05`) | `useWorkspaceWorkflowsQuery` + `useWorkspaceMembership` | `WorkspaceHeader`, `Card`, `Input`, `WorkflowStatusBadge` |
| `WorkflowDetailPage` | Điều phối chi tiết quy trình, banner kết quả, nút & dialog Activate/Deactivate | `useWorkflowDetailQuery`, `useWorkspaceMembership`, `useWorkspaceMembersQuery`, `useCurrentUserQuery` | `Card`, `Alert`, `CopyButton`, `WorkflowStatusBadge` |
| `WorkflowStepsCard` | Hiển thị danh sách bước theo `stepOrder` tăng dần + gắn role badge & `(Bạn)` từ danh sách thành viên workspace | `steps` + `members` (`UC-WS-05`) | `Card`, `Badge`, `CopyButton` |
| `AddWorkflowStepForm` | Form inline thêm bước tuần tự (`UC-WF-02`), chỉ hiện khi `Draft` | `useAddWorkflowStepMutation` + `members` Active | `Input`, `Label`, native `<select>`, `Alert`, `Button` |
| `WorkflowActionDialogs` | `ActivateWorkflowDialog` (`UC-WF-03`) & `DeactivateWorkflowDialog` (`UC-WF-04`) | `useActivateWorkflowMutation`, `useDeactivateWorkflowMutation` | `Dialog`, `Button`, `Alert` |

### 4.2 Ma trận trạng thái UI

| Luồng | Trạng thái | Hành vi UI & Thông báo (khớp 100% Gate 0) |
|---|---|---|
| `UC-WF-05` Danh sách | `Loading` | Card skeleton 4 hàng |
| | `Empty` (`A1`) | `WorkflowEmptyState` nhúng form tạo quy trình đầu tiên |
| | `Filter Empty` | `"Không tìm thấy quy trình phù hợp với bộ lọc."` + nút `"Xóa bộ lọc"` |
| | `Errors` (`E1/E2/500`) | `404`: `"Không tìm thấy không gian làm việc."` · `400`: `"Bạn không phải thành viên đang hoạt động của workspace này."` + nút quay lại `/workspaces` |
| `UC-WF-01` Tạo WF | `Validation` | Trống `name` / `description`: thông báo lỗi inline `role="alert"` |
| | `Submitting` | Disable form & nút, spinner `"Đang tạo..."` |
| | `Errors` (`E1..E4`) | `400 Invalid Workflow Creation` / `400 Validation` / `500` → đúng câu Gate 0 |
| | `Success` (`201`) | Invalidate danh sách workflow, điều hướng `/workspaces/:workspaceId/workflows/:workflowId` kèm banner `"Tạo quy trình phê duyệt thành công."` |
| `UC-WF-06` Chi tiết | `Loading` | 2 card skeleton (thông tin + danh sách bước) |
| | `Empty Steps` (`A1`) | Thông báo `"Quy trình chưa có bước phê duyệt nào."` + gợi ý thêm bước đầu tiên bên dưới (khi `Draft`) |
| | `Errors` (`E1/E2`) | `404`: `"Không tìm thấy quy trình phê duyệt."` · `400`: `"Bạn không có quyền xem quy trình phê duyệt này."` |
| `UC-WF-02` Thêm bước | `Validation` | Trống `name` hoặc chưa chọn `approvedUserId`: lỗi inline `role="alert"` |
| | `Submitting` | Disable form & nút, spinner `"Đang thêm bước..."` |
| | `Errors` (`E1..E6`) | Map đầy đủ `404`, `400 Invalid Workflow`, `400 Invalid Workflow Creation`, `400 Validation`, `500` |
| | `Success` (`201`) | Reset form (giữ focus thuận tiện thêm bước tiếp theo), invalidate detail & list, hiện banner `"Đã thêm bước phê duyệt vào quy trình."` |
| `UC-WF-03` Kích hoạt | `0 Steps Guard` | Khi `steps.length === 0`: disable nút `Kích hoạt quy trình` kèm chú thích rõ `"Cần thêm ít nhất 1 bước phê duyệt trước khi kích hoạt."` *(vẫn map lỗi `406` nếu server trả về)* |
| | `Confirm & Submit` | Dialog xác nhận → `200`: `"Đã kích hoạt quy trình phê duyệt."`, ẩn form thêm bước & đổi sang nút Vô hiệu hóa |
| `UC-WF-04` Vô hiệu hóa | `Confirm & Submit` | Dialog cảnh báo đỏ/amber rõ ràng không thể kích hoạt lại → `200`: `"Đã vô hiệu hóa quy trình phê duyệt."`, đổi sang trạng thái chỉ đọc `Ngưng hoạt động` |
| Chung (`401`) | `Session Expired` | Dọn cache phiên, chuyển `/login` với banner `"Phiên đăng nhập đã hết hạn. Vui lòng đăng nhập lại."` |

---

## 5. Tóm tắt chỉ dẫn Impeccable & Đồng bộ chéo với Cụm trước

- **Mode (`operate.md`):** Giữ đúng hệ màu & tỷ lệ hiện có (`#f8fafc`, `#ffffff`, `#f1f5f9`, `#0f172a`, indigo selection/focus). Không dùng thẻ lồng thẻ, không đặt eyebrow phía trên tiêu đề, dùng `tabular-nums` cho thứ tự bước và số lượng bước.
- **Onboard (`onboard.md`):** Trải nghiệm tạo quy trình đầu tiên mượt thành một dòng chảy liên tục: *Tạo Draft (inline) → Tự chuyển sang chi tiết → Thêm Bước #1 (inline) → Kích hoạt (1 xác nhận)*.
- **Clarify (`clarify.md`):**
  - Thống nhất thuật ngữ **"Quy trình"** (kèm làm rõ `(Draft)` / `(Active)` trong thông báo đối chiếu nghiệp vụ khi cần) xuyên suốt tab, sidebar, tiêu đề, nút bấm và dialog.
  - Cảnh báo trước rõ ràng tại 2 điểm không thể hoàn tác của backend: (1) chưa hỗ trợ sửa/xóa bước sau khi thêm (`OBS-WF-08`), và (2) không thể kích hoạt lại sau khi vô hiệu hóa (`BR-WF-16`).
- **Đồng bộ Cụm Auth + User & Workspace:**
  - `WorkspaceHeader.tsx`: thêm tab `Quy trình` vào thanh tab sẵn có.
  - `AppShell.tsx`: thêm link `Quy trình` trong nhóm `Trong workspace`.
  - `OnboardingHomeCard.tsx`: bật tick xanh hoàn thành cho bước `2. Workflow`.
  - `router.tsx`: thêm 2 route mới & tiêu đề Topbar động; giữ container `max-w-5xl` thống nhất 100% cho toàn bộ trang trong workspace.
  - `PRODUCT.md`: cập nhật phạm vi triển khai sang **Auth + User + Workspace + Workflow**.

---

**✅ Trạng thái Gate 2**: **APPROVED** — Đã mở khóa chuyển sang **Phase 8–9 ([03-implementation-plan.md](03-implementation-plan.md))**.
