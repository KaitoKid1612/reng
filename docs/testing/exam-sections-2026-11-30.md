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
- E2E chưa chạy (đang trong đợt làm tính năng).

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
