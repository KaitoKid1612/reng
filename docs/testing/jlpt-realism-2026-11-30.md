# Đối chiếu đề thi thử với đề JLPT thật (30/11/2026)

Người dùng hỏi: cách chấm điểm, điểm liệt, phần nghe và cấu trúc đề đã giống đề thi thật chưa.

## Nguồn

Hôm nay jlpt.jp không truy cập được từ máy làm việc (kết nối quá giờ, cả HTTPS lẫn HTTP), nên con số được kiểm qua kết quả tìm kiếm trên chính jlpt.jp:

- [Scoring Sections, Pass or Fail, Score Report](https://www.jlpt.jp/e/guideline/results.html) và [Overall pass marks and sectional pass marks (N4-N5)](https://www.jlpt.jp/e/topics/201101311296451824.html): điểm đỗ N4 90/180, N5 80/180; sàn 38/120 và 19/60.
- [Composition of Test Sections and Items](https://www.jlpt.jp/e/guideline/testsections.html) và [Changes in test time and approximate number of test items for N4 and N5](https://www.jlpt.jp/e/topics/202009091599642827.html): giờ hiện nay N4 25/55/35, N5 20/40/30, từ kỳ thi 12/2020. Trước đó N4 30/60/35, N5 25/50/30.
- Số câu từng dạng: theo đề N4 thật trong repo (07/2024, 12/2024, 07/2025: 28/29/28) và `lib/jlpt-parts.ts`.

## Kết quả

| Mục | Reng | Đề thật | Kết luận |
| --- | --- | --- | --- |
| Phần tính điểm | Ngôn ngữ – đọc hiểu /120, nghe /60, tổng /180 | Như vậy | Đúng |
| Điểm liệt (sàn) | 38 và 19 | 38 và 19 | Đúng |
| Điểm đỗ | N5 80, N4 90, phải đạt cả ba | Như vậy | Đúng |
| Thiếu phần | Không ước tính điểm | Vắng một phần thì không đỗ | Đúng |
| Cách tính điểm | Tỉ lệ điểm đúng quy đổi | Điểm quy đổi theo độ khó từng câu (scaled score) | Chỉ là ước tính, trang kết quả ghi rõ |
| Giờ từng phần | 25/55/35 và 20/40/30 cho mọi đề | Như vậy cho đề từ 12/2020 | **Sai cho đề cũ, đã sửa** (xem dưới) |
| Số câu đề N4 thật, đề Reng | 85 (28/29/28), N5 67 (21/22/24), đúng thứ tự dạng | Như vậy | Đúng |
| Đề ghép từ ngân hàng thiếu dạng câu | 65 câu (N5) hoặc 70 câu (N4), vẫn đủ giờ và ước tính /180 | 67 hoặc 85 | **Khác; nay ghi rõ trên form, trang bắt đầu và phiếu điểm** |
| Nghe: phát một lần | Có, không tạm dừng, không tua | Như vậy | Đúng |
| 発話表現, 即時応答 | Đề chính thức, đề thật, đề Reng: chỉ ghi 1, 2, 3, câu trả lời chỉ có tiếng; 発話表現 có tranh | Như vậy | Đúng |
| 10 câu 発話表現/即時応答 của ngân hàng N4 hằng ngày | In sẵn câu trả lời, bản ghi chỉ đọc câu hỏi | Không in | **Sai, đã sửa** |
| Nhịp nghe | Học viên tự bấm phát từng câu, nghĩ bao lâu cũng được trong 35 phút | Phát liền một mạch, vài giây trả lời giữa các câu | **Khác, đã làm: phát liền một mạch** |

## Đã sửa

1. **Giờ của đề viết theo cấu trúc trước 12/2020.** Các đề này có nhiều câu hơn:
   - đề chính thức 2012, 2018: N4 97–98 câu (34–35/35/28), N5 89–91 câu (33–35/32/24);
   - hai đề sách tham khảo N4: 35/35.

   Nhưng Reng vẫn cho giờ mới, ít hơn: N4 115 phút cho 98 câu, đáng ra 125. Nay đề như vậy lấy giờ cũ:
   - N4 30/60/35 = 125 phút (chỉ phần chữ và đọc: 90);
   - N5 25/50/30 = 105 phút.

   Cách nhận ra (`isJlptTestBefore2020`): phần từ vựng hoặc phần ngữ pháp – đọc hiểu có nhiều câu hơn mức giữa của đề cũ và đề mới. Đề ghép từ ngân hàng (nhiều nhất 25 câu một phần) giữ giờ mới. Giờ cũ dùng cho đề mở mới, bản in và cách chia giờ từng phần. Đề cũ đã mở trước với 115 phút thì chia lại theo tỉ lệ 30:60:35 (28/55/32 phút).
2. **Câu nghe in sẵn câu trả lời không vào đề thi thử.** 10 câu `n4-mock-11` đến `n4-mock-20` (5 câu 発話表現, 5 câu 即時応答) trong `n4-daily-with-listening` in ba câu trả lời ra màn hình và không có tranh, nên dễ hơn đề thật. `listExamQuestions` lọc bỏ chúng (`asksLikeJlptTest`) ở mọi nơi ghép, đếm và in đề thi thử. Bài luyện hằng ngày vẫn dùng. Ngân hàng vẫn đủ câu cho đề 85 câu.

## Người dùng chọn làm thêm (cùng ngày)

3. **Ghi rõ đề không theo cấu trúc đề thật.** Đề vẫn ra được, vì lớp dùng ngân hàng nhỏ vẫn cần luyện. Form Thi thử JLPT, trang bắt đầu thi và phiếu điểm ghi "Đề này không theo đúng cấu trúc đề thật (65 câu, đề N5 thật có 67 câu), nên điểm /180 chỉ để tham khảo".
4. **Phần nghe phát liền một mạch** (`components/classroom/exam-listening-run.tsx`). Cách chạy ở [BD](../basic-design/exam-center.md#đối-chiếu-với-đề-thật--30112026).

## Kiểm thử

- `tests/jlpt-exam-realism.test.ts` (7 test):
  - câu in sẵn câu trả lời bị loại, các dạng nghe khác giữ nguyên;
  - ngân hàng N4 hằng ngày vẫn cho đề 28/29/28 không chứa 10 câu đó;
  - giờ đề cũ 125/105/90 và đề mới 115/90; chia giờ đề cũ 30/60/35;
  - thời gian chọn đáp án 12/10/8 giây theo もんだい (mặc định 10);
  - phát tiếp từ câu chưa nghe;
  - dòng "không theo cấu trúc": 65/67, 80/85; không hiện với đề đúng cấu trúc và đề cũ.
- `tests/jlpt-recorded-tests.test.ts`: hai đề sách N4 (35 câu từ vựng) nay 90 và 125 phút, các đề N4 thật giữ 115 phút.
- Trình duyệt (Supabase local, Playwright), "Đề luyện N4 – Đề 2" (98 câu):
  - Nộp sớm phần 1 và 2. Phần nghe tự phát "Đang phát câu 71 (1/28)". Hết bản ghi (45 giây) thì "Câu 71: còn 12 giây chọn đáp án, rồi sang câu 72", đếm ngược, rồi câu 72 tự phát và trang chuyển tới câu 72.
  - Tải lại trang (điện thoại 390): phát tiếp từ câu 73; database có `listens` của câu 71–73.
  - Giả lập trình duyệt chặn tự phát tiếng: hiện "Phần nghe dừng ở câu 75…" và nút "Phát tiếp từ câu 75"; bấm thì phát.
  - Thẻ câu không còn trình phát (0 nút Nghe, 28 dòng "Audio tự phát…/Đã phát").
  - Sau khi đổi sang một trình phát và tải trước (cùng ngày): phát nhanh 4 lần để xem nhiều câu, chỉ câu 71 có "Đang tải audio"; câu 72, 73 phát ngay sau thời gian chọn đáp án. Cả phần chỉ tạo 1 phần tử Audio. Giả lập bị chặn tự phát rồi tải lại: "Phát tiếp từ câu 74", bấm thì phát.
  - axe sạch (1280 tối, 1920 sáng), không cuộn ngang, không lỗi console. Lần chạy đầu có cảnh báo React "flushSync was called from inside a lifecycle method" khi phần nghe tự chuyển câu lúc vừa mở; đã sửa.
  - Phiếu điểm đề N4 07/2026 (70 câu) có dòng "không theo đúng cấu trúc đề thật (70 câu, đề N4 thật có 85 câu)". Đề sách Đề 1 (không có phần nghe) vẫn ghi "chưa ước tính được".
- `npm run check` đạt. `e2e-supabase/jlpt-mock-exam.spec.ts` đã sửa theo luồng mới. E2E chạy cuối đợt (30/11/2026 chiều): bộ Supabase 51/51 đạt; bộ thường 42/42 đạt sau khi sửa `e2e/jlpt-kanji.spec.ts` (thẻ trong nhóm một bộ không còn dòng "Bộ"; nút Luyện bộ này được kiểm tra trước khi đổi sang nhóm khác, vì nhóm bị ẩn thì không tìm thấy nút).
