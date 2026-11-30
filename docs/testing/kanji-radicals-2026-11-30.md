# Kiểm chứng — Kanji theo bộ thủ và chữ cùng phần âm (30/11/2026)

Thiết kế: [BD](../basic-design/kanji-practice.md#học-theo-bộ-thủ-và-chữ-cùng-phần-âm--30112026).

## Dữ liệu

- Bộ của 292 chữ (105 N5, 187 N4) tra từ trường `kRSUnicode` của Unihan (Unicode 16.0, tải từ unicode.org, chỉ dùng lúc soạn). Trường `kRSAdobe_Japan1_6` không dùng vì định dạng khác và cho số bộ không khớp (話 ra 135).
- 120 bộ được dùng, danh mục `radicals.json` có đúng 120 bộ (không thiếu, không thừa). 60 bộ có từ hai chữ, gom 232/292 chữ; N5 23 bộ (64 chữ), N4 42 bộ (138 chữ).
- Nhóm cùng phần âm: thử khoảng 40 ứng viên trên danh sách chữ thật, chỉ giữ 10 nhóm mà mọi chữ đều có âm On chung trong thẻ. Bỏ các nhóm chỉ giống phần chữ mà khác âm (待 特 với 持 時; 間 với 門 問 聞) hoặc chỉ gần âm (主 住 注).

## Kiểm thử tự động

- `tests/kanji-radicals.test.ts`: mọi chữ có bộ trong danh mục và danh mục không thừa bộ; 18 chữ mẫu giữ đúng số bộ đã tra (休 会 亻, 話 言, 飲 食, 間 門, 聞 耳, 社 示, 海 氵, 近 辶, 花 艹, 思 心, 持 扌, 朝 月, 学 子, 来 木, 医 匸, 都 邑, 院 阜); danh mục từ chối bộ trùng; nhóm theo bộ đặt bộ có nghĩa trước bộ tra từ điển và đếm đủ chữ; luyện theo bộ chỉ lấy chữ của bộ đó; nhóm cùng âm từ chối chữ không có âm chung hoặc không thuộc N5/N4.
- `npm run check`: format, lint, typecheck, toàn bộ unit test đạt.
- E2E chạy cuối đợt (30/11/2026 chiều): bộ Supabase 51/51 đạt; bộ thường 42/42 đạt sau khi sửa `e2e/jlpt-kanji.spec.ts` (thẻ trong nhóm một bộ không còn dòng "Bộ"; nút Luyện bộ này được kiểm tra trước khi đổi sang nhóm khác, vì nhóm bị ẩn thì không tìm thấy nút).

## Kiểm tra trên trình duyệt

Desktop 1280, 1440, 1920 và điện thoại 390, không đăng nhập (trang công khai):

1. `/jlpt-kanji/n4/radicals`: nút Theo chủ đề / Theo bộ, hàng nút bộ có cả dạng biến thể ("人・亻 Nhân (11)", "水・氵 Thủy (7)", "辵・辶 Sước (6)"), bộ Nhân mở đầu với 11 chữ và "Đã học ở N5: 今 何 人 会 休".
2. Bấm nút "雨 Vũ": địa chỉ đổi thành `#bo-173`, hiện đúng bộ Vũ.
3. `/jlpt-kanji/n5/radicals#bo-1`: bộ Nhất ghi "Bộ này chỉ để tra từ điển; các chữ dưới đây không cùng nghĩa", đứng sau các bộ có nghĩa. `#bo-khac` hiện 41 chữ có bộ riêng.
4. Thẻ chữ ở cả hai tab có dòng Bộ (人・亻 Nhân (người)) và dòng Cùng âm khi có (代: 貸 cùng đọc タイ).
5. `/jlpt-kanji/n4/practice?radical=9`: "Luyện kanji N4: bộ Nhân 人・亻", 21 từ.
6. `/jlpt-kanji/han-viet#cung-phan-am`: 10 thẻ nhóm, mỗi chữ kèm âm Hán Việt và âm On.
7. Không có cuộn ngang, không có lỗi console.

## Rà soát lại (cùng ngày)

- E2E mới (chưa chạy, theo quy định đợt làm tính năng): `e2e/jlpt-kanji.spec.ts` chuyển sang tab Theo bộ, kiểm tra bộ Nhân N4 (11 chữ, "Đã học ở N5" có 休), dòng Bộ và Cùng âm trên thẻ 代, nút 雨 Vũ đổi địa chỉ thành `#bo-173`, link Luyện bộ này, trang luyện `?radical=9`, bộ Nhất ghi "không cùng nghĩa", 10 nhóm cùng phần âm. Kiểm tra vừa màn hình 360 px có thêm hai trang `/radicals`.
- Thẻ Kanji N5–N4 ở trang Tự học ghi thêm "xếp theo chủ đề hoặc theo bộ thủ".
- axe (WCAG 2.1 AA), nền sáng và tối: `/jlpt-kanji/n4/radicals`, `/jlpt-kanji/n5/radicals#bo-khac`, `/jlpt-kanji/han-viet`, `/jlpt-kanji/n4/practice?radical=9`: không có lỗi.
