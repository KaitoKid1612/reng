# Từ vựng N4 dễ đọc hơn — 04/12/2026

Người dùng báo trang `/jlpt-vocab/n4` "nhiều chữ quá, khó đọc". Thiết kế: [BD](../basic-design/jlpt-vocab.md).

## Vấn đề thấy trên ảnh chụp

- Mỗi từ có 6–7 dòng (nghĩa kèm loại từ, Hán Việt, câu ví dụ, bản dịch, gần nghĩa, mẹo) gần cùng cỡ và độ đậm, không có điểm nhìn đầu tiên; câu ví dụ dính liền với ghi chú bên dưới.
- Ở 390px, 21 nút chủ đề xếp dọc chiếm trọn màn hình đầu: từ đầu tiên nằm dưới khoảng 1.600px.
- Không có cách lướt chỉ từ và nghĩa để ôn nhanh (kỳ thi 06/12/2026).

## Thay đổi

- Mỗi từ ba tầng (`components/vocab/jlpt-vocab-list.tsx`, `app/styles/jlpt-vocab.css`):
  1. Chữ 28px, cách đọc, thẻ **Đã ra đề**; nghĩa 18px đậm; loại từ và Hán Việt thành thẻ nhỏ thay cho câu chữ riêng.
  2. Câu ví dụ trong khung nền `--surface`, vạch trái `--primary`, bản dịch nhỏ hơn bên dưới.
  3. Gần nghĩa và Mẹo là danh sách có nhãn (`<dl>`), chữ 14px.
- Nút **Đầy đủ / Chỉ từ và nghĩa** (`components/vocab/vocab-view-switch.tsx`): chế độ gọn ẩn thẻ, câu ví dụ và ghi chú, xếp 3–4 từ một hàng trên PC. Lựa chọn lưu trong trình duyệt (`reng-vocab-view`); máy chủ và lần vẽ đầu dùng Đầy đủ.
- Dưới 640px hàng nút nhóm (`.kanji-group-nav`, dùng chung trang kanji, kanji theo bộ, hai trang luyện) là một dòng cuộn ngang, mép phải mờ dần, có chỗ cho viền focus; `GroupSwitcher` cuộn ngang nút đang chọn vào giữa mà không cuộn trang. Ở 390px từ đầu tiên lên khoảng 790px.

## Kiểm chứng

- Trình duyệt (dev server riêng): `/jlpt-vocab/n4` ở 1440 và 360/390px, nền sáng và tối, cả hai chế độ xem, `#tat-ca` và `#feelings` (nút Cảm xúc được cuộn vào giữa). axe WCAG 2 A/AA: 0 lỗi ở 5 tổ hợp; không tràn ngang; không lỗi console.
- `/jlpt-kanji/n5`, `/jlpt-kanji/n4/radicals`, `/jlpt-vocab/n4/practice`, `/jlpt-kanji/n5/practice` ở 360px: không tràn ngang, hàng nút cuộn ngang.
- `npm run check`: 586/586.
- `e2e/jlpt-vocab.spec.ts` thêm bước bấm **Chỉ từ và nghĩa** (ẩn câu ví dụ, nhớ sau khi tải lại). E2E chưa chạy: đợt này hoãn E2E tới khi xong cả loạt việc.
