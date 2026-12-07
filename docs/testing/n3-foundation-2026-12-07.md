# Kiểm chứng — Nền N3 và flashcard kanji (07/12/2026)

Phạm vi: [BD ôn JLPT N3](../basic-design/n3-course.md#phần-nền-n3-đã-làm--07122026), [flashcard kanji](../basic-design/kanji-practice.md#flashcard-và-lịch-ôn-kanji-theo-cấp--07122026). Chỉ kiểm tra local; hai migration chưa áp dụng production.

## Kết quả

- `npm run check`: format, ESLint, TypeScript và 595/595 test qua.
- **E2E chưa chạy** (theo cách làm của đợt tính năng này). Đã thêm `e2e/jlpt-kanji.spec.ts` "a guest turns the N4 kanji flashcards of one group from the kanji page".
- Mở tay trên dev server riêng (port 3031), Chromium 360×800:
  - `/jlpt-kanji/n4/cards?group=time-seasons` trả 200, tiêu đề "Flashcard kanji N4: Thời gian và bốn mùa", "Thẻ 1 / 13".
  - Lật thẻ 朝 hiện "チョウ・あさ | TRIỀU – buổi sáng | 朝ご飯（あさごはん） bữa sáng | 毎朝… | 今朝…".
  - Trang không cuộn ngang (`scrollWidth` 360). `/jlpt-kanji/n9/cards` trả 404. Trang `/jlpt-kanji/n4` có link Flashcard cho từng nhóm.
- Chưa kiểm tra bằng trình duyệt: chấm thẻ khi đã đăng nhập, thẻ kanji ở `/review`, phiếu điểm đề N3. Các phần này cần Supabase local; logic đã có test đơn vị và test migration bên dưới.

## Test thêm hoặc sửa

| Test | Kiểm tra |
|---|---|
| `tests/jlpt.test.ts` | Ước tính điểm theo dòng phần điểm của cấp; N3 ba phần /60 sàn 19, tổng 118 vẫn trượt khi đọc hiểu 15; N3 thiếu đọc hiểu thì không ước tính; phần tính điểm lấy từ dạng câu, rồi từ đoạn văn; đề N3 102 câu (35/39/28), 140 phút, không có "đề trước 2020" |
| `tests/jlpt-history.test.ts` | Câu "Chưa đỗ: đọc hiểu dưới điểm sàn" cho đề N3; các câu N4 cũ giữ nguyên |
| `tests/jlpt-daily-practice.test.ts` | Bài hằng ngày đủ đề N3 84 câu, có 長文 4 câu và 10 câu nghe; câu nghe N3 có thẻ `listening-summary` kèm `section:3` vẫn là 概要理解; bài N4 không có hai dạng mới |
| `tests/daily-practice-migration.test.ts` | `set_daily_practice` nhận 90, từ chối 91; nhận `jlpt-n3`, từ chối `jlpt-n2` |
| `tests/jlpt-exam-migration.test.ts`, `tests/jlpt-official-exams-migration.test.ts` | Đề thi thử từ chối N2; nhận 120 câu, từ chối 121; đề N3 102 câu có điểm đạt 53 và cấp N3 |
| `tests/kanji-review-cards-migration.test.ts` | Lần chấm đầu tạo thẻ kanji (revision 1), gửi lại cùng mã yêu cầu được nhận ra (duplicate), lần chấm sau lên revision 2; thẻ `mistake` vẫn không tự tạo được |
| `tests/jlpt-kanji.test.ts` | `jlpt-kanji-n4` ↔ cấp; mặt sau thẻ 朝; tập kanji các cấp dưới đọc theo thứ tự cấp |
| `tests/jlpt-exam-sets.test.ts`, `tests/jlpt-original-drafts.test.ts` | Cấp N3 chưa có bộ đề cố định hay bản nháp không làm hỏng các kiểm tra theo cấp |

## Điểm thi thử của cả lớp

Phạm vi: [BD](../basic-design/exam-center.md#điểm-thi-thử-của-cả-lớp--07122026).

- `npm run check`: 598/598 test qua.
- `tests/jlpt-class.test.ts`:
  - Đề N3 ba bạn: tổng 120, 135, 63. Kết quả: một bạn ước tính đỗ; trung bình từng phần 45/25/36; đọc hiểu 2 bạn dưới sàn, nghe hiểu 1 bạn; câu "đọc hiểu 2 bạn, nghe hiểu 1 bạn".
  - Đề N4 không có câu nghe: không ước tính, không có trung bình, không ai bị tính dưới sàn.
  - Thứ tự bảng: tổng thấp nhất lên đầu, sau đó lượt nộp chưa ước tính được, cuối cùng bạn chưa nộp.
- **Chưa mở bằng trình duyệt.** Mục cần lớp có đề thi thử và bài nộp trên Supabase local. **E2E chưa chạy.**

## Kanji N3

Phạm vi: [BD](../basic-design/kanji-practice.md#kanji-n3--07122026).

- `npm run check`: 598/598 test qua. `content/kanji/n3.json` qua Zod khi build: 335 chữ, 19 nhóm. Mọi bộ thủ có trong danh mục, danh mục không thừa bộ nào.
- `tests/jlpt-kanji.test.ts` thêm N3 vào các kiểm tra theo cấp:
  - từ ví dụ chỉ dùng chữ cấp mình hoặc cấp dưới;
  - chữ xếp theo thứ tự nhóm;
  - ghi chú chữ dễ nhầm bắt đầu bằng chính chữ đó;
  - N3 được dùng 292 chữ N5+N4;
  - `jlpt-kanji-n3` ↔ cấp N3.
- `tests/kanji-radicals.test.ts`: thêm 8 chữ N3 vào mẫu bộ thủ tra theo Unihan (勝 19, 戦 62, 解 148, 飛 183, 酒 164, 髪 190, 当 58, 処 16).
- Dữ liệu nháp đã chạy qua một script kiểm tra riêng (luật của schema cộng so sánh với Unihan). 31 cảnh báo còn lại đều do Unihan ghi âm Nôm hoặc cách viết khác (吸 cộp, 晴 tạnh, 冷 lạnh, 期 kì…), đã đối chiếu và giữ âm Hán Việt thông dụng.
- Mở tay trên dev server riêng (port 3031), Chromium 360×800:
  - `/jlpt-kanji/n3`, `/n3/radicals`, `/n3/cards`, `/n3/practice` trả 200; `/jlpt-kanji/n2` trả 404.
  - Trang không cuộn ngang (`scrollWidth` 360).
  - Hàng nút cấp có Kanji N3. Không có dòng "Đã ra đề". Ghi chú: "học sau 292 chữ N5 và N4".
  - Trang theo bộ ghi "Đã học ở N5 và N4"; link 働 trỏ tới `/jlpt-kanji/n4/radicals#kanji-働`.
  - Flashcard nhóm Thi đấu hiện "Thẻ 1 / 11".
- **E2E chưa chạy.** `e2e/jlpt-kanji.spec.ts` đã thêm N3 vào kiểm tra màn hình điện thoại; trang cấp không có giờ thử bằng `n2`.

## Lịch mở bài và sao N3

- `tests/course-map-weekly-board.test.ts` kiểm tra khóa `n3-unit` sinh thẻ `n3-unit-01` cho bài 1.
- `tests/daily-practice.test.ts` dùng hai bài và cùng một ngân hàng cho hai lớp có lịch mở khác nhau. Bài 2 được tính ngay khi tới giờ mở. Câu gắn cả hai bài chỉ xuất hiện khi cả hai mở. Nguồn chưa có bài mở cho tập câu rỗng.

## Thử luồng bài tuần 1

- `tests/japanese-lessons.test.ts` kiểm tra bài mẫu qua bộ kiểm tra xuất bản và so bản lưu với nội dung gốc. Các mẫu câu được đưa vào nhóm tra ngữ pháp và hình từ vựng dùng biểu tượng sẵn có.
- `e2e-supabase/n3-course.spec.ts` kiểm tra tạo và xuất bản một bài rồi ghim vào lớp dạy và lớp tự học. Hai lớp đều nhận 14 câu hằng ngày từ bài. Học viên lớp dạy mở flashcard, nộp bài luyện và thấy sao trên lộ trình. Giáo viên giao đề riêng 8 câu, học viên nộp được nhưng phiếu điểm vẫn ẩn trước hạn. Dữ liệu chạy trên Supabase local.
- Hai câu nghe chuyển tiếp lấy từ bộ ôn N4 của Reng. Chưa có bản thu mới dành riêng cho N3.

## Còn lại

- Đối chiếu số câu N3 với đề mẫu chính thức. Ngày kiểm tra, jlpt.jp chỉ trả trang bảo trì.
- Chạy E2E (`npm run test:e2e`, `npm run test:e2e:supabase`) trước khi push.
- Trước khi push: `npx supabase migration list --linked` (chỉ đọc) để chắc hai migration sắp sau migration mới nhất của production.
