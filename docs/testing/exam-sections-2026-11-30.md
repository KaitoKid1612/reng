# Kiểm chứng — Đề thi thử theo từng phần, mở lại đề, phiếu điểm (30/11/2026)

Thiết kế: [BD](../basic-design/exam-center.md#giờ-từng-phần-làm-lại-và-phiếu-điểm--30112026), [DD](../detail-design/phase-3.md#giờ-từng-phần-mở-lại-đề-phiếu-điểm--30112026).

## Hiện trạng trước khi sửa

| Câu hỏi của người dùng | Trước 30/11/2026 |
| --- | --- |
| Đề đã ra có làm lại được không? | Không. Mỗi đề một lượt; Thư viện đề ẩn nút mở cho đề chính thức, đề cố định đã mở. Đề ghép từ ngân hàng chỉ mở được đề kế tiếp (câu khác). |
| Đề đang làm có làm tiếp được không? | Có: nút Làm tiếp, đồng hồ vẫn chạy khi đóng trang. Lỗi nhỏ: đề quá giờ mà chưa được nộp hộ vẫn hiện Làm tiếp. |
| Chấm điểm theo mức đỗ JLPT? | Có: quy đổi ngôn ngữ – đọc hiểu /120, nghe /60, đỗ khi tổng từ 80 (N5) / 90 (N4) và hai phần đạt sàn 38, 19. Trang kết quả chỉ ghi một đoạn văn. |
| Giờ và khoá giờ từng phần? | Không. Một đồng hồ chung; giờ từng phần chỉ là gợi ý, học viên quay lại phần nào cũng được. |

## Kiểm thử tự động

- `tests/exam-sections.test.ts` (11 test): lịch N4 25/55/35 nối tiếp; nộp sớm thì phần sau bắt đầu ngay với đủ giờ; mốc nộp sau giờ kết thúc không đổi gì; điền mốc cho phần hết giờ; server bỏ đáp án của phần chưa mở, giữ đáp án phần quá giờ sau 1 phút ân hạn (trong ân hạn vẫn nhận); phần đã nộp sớm không sửa được; mốc nộp không sửa lại được và mốc ở tương lai tính là lúc server nhận; đề không chia phần lưu nguyên; bản nháp chỉ ghi mốc khi có, mốc sai định dạng bị từ chối; tên đề làm lại "— lần k".
- `npm run check`: format, lint, typecheck, 555/555 unit test đạt.
- E2E chạy cuối đợt (30/11/2026 chiều): bộ Supabase 51/51 đạt; bộ thường 42/42 đạt sau khi sửa `e2e/jlpt-kanji.spec.ts` (thẻ trong nhóm một bộ không còn dòng "Bộ"; nút Luyện bộ này được kiểm tra trước khi đổi sang nhóm khác, vì nhóm bị ẩn thì không tìm thấy nút).

## Kiểm tra trên trình duyệt (Supabase local, dev server, Playwright)

Lớp tự học "Đề cố định N5", đề "Đề thi thử Reng N5 số 1" (67 câu), desktop 1440 và điện thoại 390.

1. Trang bắt đầu: "90 phút, chia 3 phần: Chữ Hán – từ vựng 20 phút, Ngữ pháp – đọc hiểu 40 phút, Nghe hiểu 30 phút…".
2. Bắt đầu thi: "Phần 1/3: Chữ Hán – từ vựng · câu 1–21", đúng 21 thẻ câu, danh sách câu 0/21, đồng hồ "Phần 1/3: còn 20:00".
3. Trả lời câu 1, Nộp phần này: hộp xác nhận "Còn 20 câu của phần này chưa trả lời…"; Nộp phần 1 → "Đã nộp phần 1. Bắt đầu phần 2…", câu 22–43, "còn 40:00". Tải lại trang vẫn ở phần 2. Database có `finishedSections` và đáp án câu 1.
4. Gửi thẳng tới API một bản nháp sửa câu 1, trả lời câu 22 và câu 50, mốc nộp phần 1 khác: server lưu câu 22, giữ câu 1 cũ, bỏ câu 50, giữ mốc cũ.
5. Lùi giờ lượt trong database để phần 2 còn 20 giây: trang tự chuyển "Hết giờ phần 2. Đã chuyển sang phần 3: Nghe hiểu", câu 44–67, "còn 30:00", nút đổi thành Nộp bài.
6. Nộp bài: phiếu điểm ba dòng (3/120 sàn 38, 0/60 sàn 19, 3/180 cần 80), mỗi dòng Chưa đạt.
7. Trang Luyện đề: Mở lại → "Đã mở đề mới.", dòng mới "Đề thi thử Reng N5 số 1 — lần 2" (Làm đề, hạn mới), dòng cũ giữ kết quả 3/180.
8. Điện thoại 390 với đề lần 2: không cuộn ngang; sang phần mới thì trang cuộn tới dòng báo và tên phần (lần đầu cuộn thẳng tới câu hỏi, dòng báo bị khuất, đã sửa).
9. Không có lỗi console trên các trang đã thử.

## Rà giao diện (cùng ngày)

Desktop 1280, 1440, 1920 (có nền tối ở 1280) và điện thoại 390, bấm thật: bắt đầu thi, trả lời, Nộp phần này, xem kết quả, trang Luyện đề.

| Chỗ | Trước | Sau |
| --- | --- | --- |
| Trang bắt đầu thi | Một đoạn văn ba dòng | Ba dòng phần thi (tên, số câu, số phút) và ba gạch đầu dòng quy tắc |
| Đề đã nộp | "Bạn đã dùng hết số lượt làm bài." | "Bạn đã nộp đề này.", chủ lớp tự học có nút Làm lại đề này |
| Lúc thi | Chỉ có tên phần; tiến độ "0/67" lệch với danh sách câu "0/21"; dòng dưới đồng hồ lặp tên phần; bốn ô thông tin đẩy câu đầu xuống (nhất là điện thoại) | Dải các phần (✓ đã khoá, đang làm, phần sau kèm số phút); "Phần này: đã trả lời 0/21"; "Hết giờ tự sang phần 3"; chỉ còn ô loại đề; "câu 22–43" không bị ngắt dòng |
| Kết quả | Bảng câu đúng đứng trước, tổng /180 trong thẻ có khoảng trống lớn, rồi thêm ô 1,5% như một điểm thứ hai | Tổng /180 và kết luận đầu tiên, ba thanh điểm có vạch mức cần đạt và Đạt/Chưa đạt thẳng hàng; một dòng giờ nộp, thời gian làm, số câu đúng; bỏ ô phần trăm |
| Câu đúng theo phần trên điện thoại | Bảng giãn thành 9 dòng | Danh sách 3 dòng |
| Xem lại từng câu | "Bạn trả lời" và "Đáp án" cùng chữ đậm đen, khó thấy khác nhau (ぜんしゅう / せんしゅう) | Đáp án sai tô đỏ như sổ lỗi |
| Trang Luyện đề | Mở lại hiện cả ở đề chưa làm | Chỉ hiện khi đã nộp, đã đóng hoặc hết giờ (lớp mình dạy: luôn hiện) |

Không có cuộn ngang và không có lỗi console ở mọi khổ đã thử.

Còn để lại, chưa sửa: ở trang Luyện đề, lý do chưa đỗ dài ("ngôn ngữ và đọc hiểu dưới điểm sàn, nghe hiểu dưới điểm sàn, tổng dưới 80") xuống ba dòng ở cột kết quả; cùng câu chữ đó dùng ở bảng lịch sử thi thử nên giữ nguyên.

## Rà soát lại cả đợt (cùng ngày)

- **E2E đã lỗi thời và đã sửa (chưa chạy, theo quy định đợt làm tính năng):** `e2e-supabase/jlpt-mock-exam.spec.ts` còn kiểm tra chữ cũ ("tính từ lúc bấm Bắt đầu thi", "Giờ đề thật: phần 1/3…", 20 trình phát nghe ngay từ đầu, bảng "Kết quả theo phần thi", "Bạn đã dùng hết số lượt làm bài"). Spec mới đi theo luồng mới: bảng 3 phần ở trang bắt đầu, đồng hồ "Phần 1/3: còn 20:00", 25 câu và không có trình phát nghe ở phần 1, tiến độ "Phần này: đã trả lời 1/25", Nộp phần 1 → phần 2 (40 phút) → phần 3 (30 phút, 20 trình phát nghe phát một lần), phiếu điểm 3 thanh, "Bạn đã nộp đề này.", học viên lớp dạy không có nút Làm lại đề này.
- **E2E mới:** `e2e-supabase/exam-center.spec.ts` có thêm luồng học viên lớp tự học làm đề Reng N5 từng phần (21 rồi 24 câu), nộp, bấm **Làm lại đề này**: dòng mới "Đề Reng N5 số 1 — lần 2", dòng cũ giữ kết quả và có nút Mở lại, ngân hàng vẫn mời "Đề Reng N5 số 2".
- **Trang giáo viên xem bài học viên** (`/teach/classes/[id]/students/[uid]`): câu trả lời sai tô đỏ như trang kết quả của học viên.
- **axe (WCAG 2.1 AA), nền sáng và tối:** trang bắt đầu, đang làm phần 1, hộp xác nhận nộp phần, phần 2 có dòng báo, kết quả, đề đã nộp, Luyện đề: không có lỗi. Quét ngay lúc chuyển phần thì axe báo độ tương phản ở câu đầu phần mới vì hiệu ứng mờ dần 220 ms; quét lại sau 1 giây thì sạch.
- **Đã xem xét, giữ nguyên:**
  - Nếu người học bấm Nộp phần rồi đóng tab ngay, trước khi bản lưu tới máy chủ: mở lại trên cùng máy thì bản lưu tạm trong trình duyệt gửi lại mốc nộp phần; mở trên máy khác thì phần đó còn mở tới hết giờ của nó.
  - Người học nộp sớm hết các phần nhưng không bấm Nộp bài rồi rời đi: trang Luyện đề vẫn ghi "Làm tiếp" tới hết 90/115 phút (trang chỉ biết giới hạn cả lượt); bấm vào thì trang tự nộp ngay các câu đã lưu.
