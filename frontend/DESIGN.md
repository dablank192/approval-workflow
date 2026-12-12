---
name: Approval Workflow
description: Hệ thống quản trị quy trình phê duyệt nội bộ theo không gian làm việc
colors:
  canvas: "#f8fafc"
  surface: "#ffffff"
  rail: "#f1f5f9"
  ink: "#0f172a"
  ink-muted: "#475569"
  border: "#e2e8f0"
  border-strong: "#cbd5e1"
  accent: "#1e293b"
  accent-hover: "#0f172a"
  accent-tint: "#eef2ff"
  accent-ink: "#3730a3"
  selection-bg: "#c7d2fe"
  focus-ring: "#4338ca"
  danger: "#b91c1c"
  danger-bg: "#fef2f2"
  danger-border: "#fecaca"
  warning: "#b45309"
  warning-bg: "#fffbeb"
  warning-border: "#fde68a"
  success: "#15803d"
  success-bg: "#f0fdf4"
  success-border: "#bbf7d0"
  info: "#1d4ed8"
  info-bg: "#eff6ff"
  info-border: "#bfdbfe"
typography:
  title:
    fontFamily: "Inter, Segoe UI, system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "1.25rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.015em"
  body:
    fontFamily: "Inter, Segoe UI, system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
  label:
    fontFamily: "Inter, Segoe UI, system-ui, -apple-system, BlinkMacSystemFont, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 500
    lineHeight: 1.25
    letterSpacing: "normal"
  mono:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
    letterSpacing: "normal"
rounded:
  md: "6px"
  lg: "8px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.accent-hover}"
    textColor: "{colors.surface}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    height: "40px"
  button-outline:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.md}"
    padding: "8px 16px"
    height: "40px"
  card-default:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "24px"
---

## Overview

Approval Workflow sử dụng giao diện SaaS vận hành nội bộ theo chế độ **Operate** (sáng, độ tương phản cao, tập trung vào biểu mẫu, trạng thái phê duyệt và thao tác rõ ràng). Toàn bộ giao diện hiển thị bằng tiếng Việt, ưu tiên tính nhất quán, khả năng truy cập bàn phím và độ tin cậy của dữ liệu từ API.

## Colors

Hệ màu sử dụng nền xám lạnh nhẹ (`#f8fafc`) cho vùng làm việc, bề mặt trắng (`#ffffff`) cho thẻ nội dung/top bar, thanh bên `#f1f5f9`, chữ chính `#0f172a`, và slate đậm `#0f172a` / `#1e293b` cho hành động chính. Màu indigo (`#eef2ff` / `#3730a3`) được dùng tiết chế cho trạng thái điều hướng đang chọn, con trỏ nhập liệu và viền focus (`:focus-visible`). Các trạng thái phản hồi sử dụng hệ màu ngữ nghĩa cố định (`danger`, `warning`, `success`, `info`) kèm khung viền nhẹ để giữ tương phản đạt chuẩn.

## Typography

- **Font chính (`--font-sans`)**: `"Inter", "Segoe UI", system-ui, -apple-system, BlinkMacSystemFont, sans-serif`.
- **Font kỹ thuật (`--font-mono`)**: dùng riêng cho mã định danh (`User ID`, ID kỹ thuật) kết hợp `tabular-nums`.
- **Phân cấp**: mỗi màn hình chỉ có một `<h1>` (`20px`, `font-semibold`, `tracking-tight`); tiêu đề phụ trong thẻ dùng `<h2>` (`as="h2"` trên `CardTitle`) hoặc `text-sm font-semibold`.

## Layout

- **AuthLayout**: bố cục một cột căn giữa (`max-w-[420px]`), khoảng đệm `px-4 py-10`, brand header gọn phía trên và `Card` biểu mẫu ở trung tâm. Không dùng trang trí thừa.
- **AppShell**: sidebar cố định rộng `240px` (`w-60`) ở breakpoint `>= md` (thu gọn thành drawer `w-64` trên mobile, hỗ trợ phím `Escape`), thanh header `h-14` (`56px`) dính phía trên chứa tiêu đề trang và `AccountMenu`, vùng `<main>` có khoảng đệm `p-4 sm:p-6 lg:p-8` và container nội dung `max-w-2xl` (hồ sơ) hoặc `max-w-4xl` (tổng quan).

## Elevation & Depth

Phân tách lớp chủ yếu bằng đường viền `1px` (`--color-border` `#e2e8f0`) và chênh lệch nền (`canvas` -> `rail` -> `surface`), kết hợp `shadow-xs` nhẹ cho nút và thẻ, `shadow-md` cho dropdown menu và `shadow-lg` cho mobile drawer. Tránh bóng đổ nặng hoặc hiệu ứng glassmorphism.

## Shapes

Bo góc giữ ở mức gọn, kỹ thuật: `rounded-md` (`6px`) cho nút, input, alert và mục điều hướng; `rounded-lg` (`8px`) cho `Card`; `rounded-full` cho avatar chữ cái đầu và huy hiệu số bước quy trình.

## Components

- **Button (`src/components/ui/button.tsx`)**: biến thể `default`, `outline`, `ghost`, `destructive`; kích thước `default` (`h-10`), `sm` (`h-8`), `icon` (`h-9 w-9`).
- **Input & Label (`src/components/ui/input.tsx`, `label.tsx`)**: ô nhập `h-10`, viền `--color-border-strong` (`#cbd5e1`), trạng thái lỗi đổi viền `border-red-600` và gắn `aria-invalid`, `aria-describedby`.
- **Card (`src/components/ui/card.tsx`)**: hỗ trợ `CardTitle as="h1" | "h2" | "h3"` để bảo toàn thứ bậc heading.
- **Alert (`src/components/ui/alert.tsx`)**: biến thể `error` (`role="alert"`), `warning`, `success`, `info`.
- **DropdownMenu (`src/components/ui/dropdown-menu.tsx`)**: nền tảng `@radix-ui/react-dropdown-menu` cho `AccountMenu`.

## Do's and Don'ts

- **Nên**: tái sử dụng primitive trong `src/components/ui/`, giữ tối đa một `<h1>` mỗi trang, dùng đường viền `border-slate-200` nhất quán, và đảm bảo mọi lỗi backend được ánh xạ sang thông báo tiếng Việt thân thiện.
- **Không nên**: thêm thư viện state toàn cục ngoài TanStack Query/RHF/Router, tạo biến thể gradient/glassmorphism, dùng emoji làm icon (luôn dùng `lucide-react`), hoặc tự bịa trường/nút nghiệp vụ chưa có trong BA & OpenAPI.
