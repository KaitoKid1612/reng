# Kiểm chứng: Học kanji từng lượt, thứ tự nét và tập viết (08/12/2026)

Thiết kế: [BD](../basic-design/kanji-practice.md#học-chữ-mới-từng-lượt-thứ-tự-nét-và-tập-viết--08122026).

## Dữ liệu

- KanjiVG bản r20260714 (`kanjivg-20260714.xml.gz` trên GitHub releases của KanjiVG) có đủ 628/628 chữ N5–N3; thứ tự nét `-s1…-sn` liên tục ở mọi chữ. Tổng 5 598 nét, file `content/kanji/strokes.json` khoảng 530 KB, chỉ đọc ở server.
- Số nét đối chiếu với chữ quen: 一 1, 二 2, 三 3, 土 3, 日 4, 学 8, 書 10.

## Kiểm thử tự động

- `tests/kanji-strokes.test.ts`: file nét có đúng các chữ của ba cấp, không thừa; số nét của các chữ trên; vị trí số nét lấy từ điểm đầu của path; script đọc nét theo số thứ tự, bỏ biến thể (`-Kaisho`) và báo lỗi khi thiếu chữ.
- `tests/kanji-learning.test.ts`: thứ tự học theo nhóm; lượt bỏ chữ đã học, đi tiếp từ `from`, quay về chữ bị bỏ sót khi phía sau đã học hết, cuối danh sách chỉ lấy chữ còn lại; mỗi chữ ba câu với 4 phương án khác nhau và đúng đáp án; câu chọn chữ có các chữ dễ nhầm (土: 士 工 上); câu sai quay lại sau 3 câu và được đếm; mức chấm đầu theo số lần sai.
- `npm run check`: format, lint, typecheck, 622 unit test đạt.
- E2E: chỉ chạy `e2e/jlpt-kanji.spec.ts` và `e2e/kanji.spec.ts`, 8/8 đạt. Thêm test khách học nhóm Cơ thể N5 (hoạt hình 口 3 nét, viết 2 nét được đếm "2/3", trả lời đúng 15 câu, focus về tiêu đề kết quả, link đăng nhập quay lại trang học). Sửa test cũ theo giao diện mới: "Luyện nhóm này" thành "Luyện đề"; link quy luật Hán Việt và trang theo bộ nằm trong mục gập. Các bộ E2E khác chưa chạy.

## Kiểm tra trên trình duyệt

Dev server local, Playwright, desktop 1280, 1440, 1920 và điện thoại 360, 390:

1. `/jlpt-kanji/n5` và `/n4`: nút Học chữ mới, Flashcard, Luyện dạng đề; mỗi nhóm có Học nhóm này. Thẻ chữ chỉ còn nghĩa, Hán Việt, từ, mẹo; Xem thêm mở ra âm On・Kun, bộ, chữ dễ nhầm.
2. `/jlpt-kanji/n5/learn`, khách: hoạt hình nét, nghĩa, mẹo, từ có nút Nghe; ô tập viết vẽ bằng chuột được đếm "Bạn viết 1/1 nét, đủ số nét"; So với chữ mẫu phủ chữ mẫu có số nét. Đi qua 5 chữ, làm kiểm tra (bấm sai được hỏi lại), màn kết quả có Học 5 chữ tiếp (`?from=5`).
3. Học viên đăng nhập (tài khoản tạm trên Supabase local, đã xoá sau khi thử bằng đúng luồng xoá tài khoản học viên): `/jlpt-kanji/n4/learn` từ "Đã học 0/187" → học 朝昼夕夜春 → "Đã lưu…" → 5 thẻ `kanji`/`jlpt-kanji-n4` trong `srs_cards`; chữ trả lời đúng ngay hẹn ôn muộn hơn chữ sai. Lượt sau "Đã học 5/187", ra 夏秋冬早去 kể cả khi mở `?from=0`.
4. axe (WCAG 2 A/AA): màn học sáng và tối, màn kết quả, trang N3 đã mở mục nhóm: không có lỗi. Không cuộn ngang ở 360/390/1280/1920; không có lỗi console.
5. Sửa trong lúc kiểm tra: trang học bị khung 560px ép (nút Xem lại nét viết bị bóp, cách đọc rớt dòng) nên đổi sang khung 880px; chữ hỏi trong bài kiểm tra phóng to; focus chuyển về tiêu đề kết quả khi xong bài; hàng 19 nhóm của N3 gập vào "Đang học: … Đổi nhóm" để phần học hiện ngay màn hình đầu.

## Số thứ tự nét (làm tiếp cùng ngày)

Đặt số ngay tại điểm đầu nét làm 432/628 chữ có hai số đứng sát nhau (dưới 7 đơn vị lưới, ví dụ 日 nét 1 và 2, 苦 nét 6 và 7). `strokeNumberPositions` nay đặt số phía sau điểm đầu, ngược hướng viết; số nào chạm số trước thì xoay quanh điểm đầu sang chỗ thoáng nhất. Kết quả: 0 chữ có hai số gần hơn 7 (gần nhất 7,5). Số có viền màu nền nên đọc được khi nằm trên nét khác. Test mới chặn mọi chữ có hai số gần hơn 7 hoặc số ra ngoài ô. Xem bằng mắt 日 苦 書 曜 四 何 聞 銀 働 験.

## Giao diện Flashcard kanji (làm tiếp cùng ngày)

Người dùng gửi ảnh `/jlpt-kanji/n5/cards` ở desktop. Kiểm tra local ở 1280, 1440, 1920, 360, 390, sáng và tối, lật thẻ bằng phím cách:

- Chữ mặt trước chỉ 44px, 一 trông như dấu gạch: thẻ kanji nay 96px (80px điện thoại), thẻ từ vựng giữ 44px.
- 11 nút nhóm chiếm 5 hàng, ở 1280×800 thẻ bắt đầu ở y=628 và nút Lật thẻ dưới mép màn hình: nhóm gập vào "Đổi nhóm chữ (11 nhóm)", thẻ bắt đầu ở y=423, nút Lật thẻ hiện ngay. Chọn nhóm xong mục gập tự đóng (trang Học chữ mới cũng vậy).
- Ghi chú đăng nhập dính mép thẻ, "Xem mẹo nhớ" dính dòng phím tắt: thêm khoảng cách.
- axe không lỗi, không cuộn ngang, không lỗi console ở mọi cỡ.

## Còn lại

- Chưa chạy toàn bộ E2E thường và E2E Supabase.
- Production cần deploy code; không có migration mới.
