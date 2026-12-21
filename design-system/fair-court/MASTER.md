# Design System Master File — Trip Money

> **LOGIC:** Khi làm một màn hình, đọc `design-system/trip-money/pages/[page-name].md` trước.
> Nếu file đó tồn tại, quy tắc trong đó **ghi đè** file này. Nếu không, theo đúng file này.

**Project:** Trip Money — webapp chia tiền đi chơi nhóm (VNĐ), mobile-first, khách không cần đăng nhập + admin
**Stack:** Next.js 16 App Router · Tailwind v4 · shadcn/ui (`radix-nova`) · lucide-react
**Hướng thiết kế:** dashboard du lịch theo Figma "Interactive Travel Dashboard UI" ([file](https://www.figma.com/design/rcBlWWxlTmlnSKNcjsUXmM/), node `2033:2`): nền trắng, khung làm việc xanh bạc hà bo 44px, thẻ trắng bo 26px, xanh lá làm màu thương hiệu, cam làm điểm nhấn, một thẻ navy nổi bật mỗi màn hình.
**Token thật:** `src/app/globals.css` · **Xem trước:** `/` (trang chủ) và `/t/ha-giang-2026` (màn hình mẫu)

---

## 1. Nguyên tắc

1. **Bố cục trải hết chiều ngang.** Không khoá nội dung vào một cột hẹp ở giữa; khung giữa co giãn theo màn hình, bên trong dùng container query (`@container`, `@3xl:`, `@4xl:`) thay vì breakpoint theo viewport.
2. **Thẻ thay cho đường kẻ.** Mỗi nhóm thông tin là một thẻ trắng (`rounded-[26px] border bg-card`) đặt trên khung `bg-panel`.
3. **Một điểm nhấn mỗi màn hình:** thẻ navy (`bg-inverse`) cho hành động quan trọng nhất (Tất toán, Sổ chung). Số tiền lớn vẫn là chữ to nhất.
4. **Chữ viết như người nói:** câu ngắn, không VIẾT HOA nhãn, không nối thông tin bằng dấu "·".

## 2. Màu

Chỉ dùng class theo token (`bg-primary`, `bg-panel`, `text-positive`…). Mã hex chỉ được dùng cho chữ đặt trên ảnh hoặc trên nền xanh `brand` (vì nền đó không đổi theo theme).

Mặc định là giao diện sáng, không tự theo cài đặt của máy. Người dùng bấm nút mặt trăng/mặt trời (`ThemeToggle`: sidebar, thanh trên điện thoại/tablet, đầu trang Tổng quan) để đổi; lựa chọn được nhớ trên từng máy (`next-themes`, class `.dark`).

| Tên | Token | Light | Dark | Dùng cho |
|---|---|---|---|---|
| Nền trang | `background` | `#FFFFFF` | `#0E1412` | Sidebar, cột phải |
| Khung làm việc | `panel` | `#F4F8F7` | `#141C19` | Khung giữa bo 44px |
| Thẻ | `card` | `#FFFFFF` | `#1A2420` | Mọi thẻ, ô nhập |
| Chữ | `foreground` | `#111312` | `#E8EEEC` | Chữ chính |
| Chữ phụ | `muted-foreground` | `#5E5E5E` | `#9AA8A3` | Mô tả, nhãn |
| Nút chính | `primary` | `#0B7F59` (chữ trắng, 5:1) | `#17C58B` (chữ `#06291C`) | Nút, mục menu đang chọn |
| Xanh thương hiệu | `brand` / `brand-soft` / `brand-mint` | `#17C58B` / `#E3F8F0` / `#B9F4E0` | `#17C58B` / `#143A2C` / `#1C4A39` | Vạch lịch, ô icon, thẻ "Ghi khoản mới" |
| Điểm nhấn | `orange` | `#FF8142` | `#FF8142` | Nút tròn mũi tên, chữ nhấn (không đặt chữ nhỏ lên nền cam) |
| Thẻ nổi bật | `inverse` | `#2C2946` | `#2C2946` | Thẻ navy |
| Viền | `border` | `#E5E5E5` | `#26322E` | |
| Nhận lại / Đóng thêm / Chờ | `positive` / `negative` / `warning` | `#0B7F59` / `#C62D22` / `#9A4A12` | `#4FD9A8` / `#F08A80` / `#FFB07F` | Số dư, trạng thái |

Xanh `#17C58B` của Figma chỉ đạt 2,2:1 khi đặt chữ trắng lên, nên nút có chữ dùng `primary` đậm hơn; `brand` để cho mảng trang trí.

**Quy tắc tiền:** luôn có dấu `+`/`−` **và** chữ (Nhận lại / Đóng thêm / Đã đủ).

## 3. Chữ

Một họ chữ: **Noto Sans** (subset `vietnamese`, 400–700) qua `next/font`. `font-heading` cũng trỏ về Noto Sans.

| Vai trò | Cỡ |
|---|---|
| Lời chào / tiêu đề trang | 30–36px, 600 |
| Số tiền chính | 48px (`text-5xl`), 700 |
| Tiêu đề mục | 20px, 600 |
| Tên trong thẻ ảnh | 20px, 600, chữ trắng có bóng |
| Nội dung | 16px |
| Chữ phụ | 14px, 500–600 |
| Nhỏ nhất | 12px |

Số tiền luôn qua `MoneyAmount` (`tabular`, không xuống dòng).

## 4. Bố cục

| Khổ | Điều hướng | Nội dung |
|---|---|---|
| < 768px | Thanh dưới đáy + nút "Thêm khoản tôi đã trả" | 1 cột, khung `bg-panel` tràn màn hình |
| 768–1023px | Thanh trên cùng | 1 cột |
| ≥ 1024px | Sidebar trái `w-72` (logo, menu, thẻ bạc hà "Ghi khoản mới", sáng/tối, đổi người) | Khung giữa bo 44px |
| ≥ 1440px | + cột phải `w-[22rem]`: hồ sơ, lịch tháng tô khoảng ngày chuyến đi, "Cả nhóm" | |

- Trang chủ, trang trip và admin dùng cùng khung. Trang chọn tên, PIN, đăng nhập dùng `GateFrame` (thẻ trắng giữa nền `panel`).
- Bo góc: khung giữa 44px, thẻ 26px, ô icon/ảnh nhỏ 14px, nút 10–12px, menu 14px.
- Ảnh bìa trip (`trip_covers`, admin tải lên ở trang quản lý trip) hiện trong `TripCoverCard`; chưa có ảnh thì dùng nền xanh chuyển màu.
- Danh sách khoản chi: ô icon theo danh mục (`CategoryIcon`) thay cho ảnh vuông 90px của Figma.

## 5. Component

| Thành phần | Quy định |
|---|---|
| Nút | Mobile dùng `size="touch"` (44px). Nút chính `primary` (xanh); còn lại `outline`/`ghost`. |
| Ô nhập tiền | `inputMode="decimal"`, `h-11 text-base tabular`, nhãn phía trên, gợi ý `150k`, `1tr2` bên dưới; parse bằng `parseMoneyInput`. |
| Chọn ngày | Luôn dùng `DatePicker` (`src/components/date-picker.tsx`), không dùng `<input type="date">` của trình duyệt. Lịch tiếng Việt, tuần bắt đầu Thứ Hai, ô ngày 44px trên điện thoại và 36px từ `md`, ngày trong chuyến in đậm, có nút "Hôm nay" và "Ngày đầu chuyến". |
| Form thêm/sửa | Mở bằng intercepting route vào slot `@modal`: tấm trượt từ dưới lên trên điện thoại, dialog giữa màn hình từ `md` (`RouteModal`). Mở bằng link trực tiếp thì là trang đầy đủ. Lưu trong popup thì đóng popup, ở lại trang cũ và báo bằng toast. |
| Nút xoá | `ConfirmSubmitButton`: bấm lần đầu chỉ đổi chữ thành "Bấm lần nữa…", lần hai mới gửi form. |
| Dòng khoản chi | Trái: tên + "X trả, chia N người". Phải: số tiền + "Phần bạn …" / "Bạn không chia". |
| Trạng thái | `Badge` viền `warning/40`, nền `warning-soft`, chữ `warning`. |
| Icon | lucide-react, `size-5`, `aria-hidden` khi có chữ đi kèm; nút chỉ có icon phải có `aria-label`. Không emoji. |

## 6. Chuyển động

Chỉ phản hồi thao tác: đổi màu 150ms, sheet mở 200–250ms, ảnh bìa phóng nhẹ 3% khi hover. Không hiệu ứng xuất hiện khi cuộn. `prefers-reduced-motion` đã tắt animation toàn cục.

Hiệu ứng từ [Animate UI](https://animate-ui.com) (thêm bằng `npx shadcn@latest add @animate-ui/<tên>`, code nằm trong `src/components/animate-ui/`):

| Chỗ dùng | Component | Ghi chú |
|---|---|---|
| Số tiền lớn ở Tổng quan và Quỹ | `AnimatedMoney` (bọc `SlidingNumber`) | Chỉ chạy số khi giá trị đổi, lần đầu hiện tĩnh; trình đọc màn hình đọc số đầy đủ |
| Thanh tab dưới đáy, ô chọn cách chia | `Highlight` + `HighlightItem` | Nền của mục đang chọn trượt sang mục mới |
| Checkbox chọn người cùng chia | `Checkbox` (radix) | Dấu tick vẽ ra khi bấm, đổi màu 150ms |

- `MotionProvider` (`reducedMotion="user"`) ở layout gốc tắt các chuyển động này khi máy bật giảm chuyển động.
- Chỉ thêm hiệu ứng khi nó báo cho người dùng biết điều gì vừa thay đổi; không dùng nền động, chữ chạy, hiệu ứng trang trí.

## 7. Không dùng

- ❌ Khoá nội dung trong một cột hẹp giữa màn hình rộng
- ❌ Chữ trắng trên `brand` `#17C58B`, chữ nhỏ trên nền cam
- ❌ Nhãn VIẾT HOA, chuỗi "A · B · C", emoji làm icon
- ❌ Placeholder thay label, chữ < 12px, vùng bấm < 44px, ẩn focus ring
- ❌ Chỉ dùng màu để phân biệt nợ/có

## Checklist trước khi giao

- [ ] Chỉ dùng token; số tiền qua `MoneyAmount`
- [ ] Một thẻ navy nổi bật mỗi màn hình
- [ ] Vùng bấm ≥ 44px, focus thấy rõ
- [ ] Tương phản ≥ 4.5:1 (light và dark)
- [ ] 375 / 768 / 1024 / 1440 / 1920px không cuộn ngang, không bị thanh dưới che
- [ ] Không gãy dòng trong số tiền và nhãn trạng thái
