# Trang Luyện đề, đồng hồ JLPT và nộp bài cùng lúc chấp nhận đáp án — 17/12/2026

## Nộp bài cùng lúc giáo viên chấp nhận đáp án

Trước đây máy chủ đọc đáp án, chấm, rồi lưu; giáo viên chấp nhận đáp án mới ở giữa hai bước thì bài giữ điểm sai và có thẻ sổ lỗi thừa, vì lượt chấm lại chỉ thấy bài đã nộp.

Thử trên PostgreSQL local với hai phiên song song, mỗi phiên giữ giao dịch 3 giây:

| Tình huống | Kết quả |
| --- | --- |
| Chấp nhận trước rồi hoàn tác, bài chấm bằng đáp án cũ tới giữa chừng | bài chờ, rồi nộp được |
| Chấp nhận trước rồi lưu, bài chấm bằng đáp án cũ tới giữa chừng | `answers_changed`, không lưu gì |
| Nộp trước, chấp nhận tới giữa chừng | chấp nhận chờ; lượt đọc thứ hai tìm thấy bài và sửa điểm 0 thành 1 |

Test tự động: `tests/answer-variants-migration.test.ts` (nộp thường, tự nộp khi hết hạn, và bản app cũ không gửi `answer_count`). App mới chạy được với database chưa có migration, nên đẩy code và chạy migration theo thứ tự nào cũng được; lỗi chỉ hết hẳn khi có cả hai.

## Trang Luyện đề

Giáo viên local có hai lớp (một lớp tự học, một lớp dạy), số màn hình phải cuộn:

| | Trước | Sau |
| --- | --- | --- |
| 1440×900 | 4,2 | 1,2–1,3 |
| 390×844 | 7,0 | 1,7–2,1 |

Số sau đo trên từng tab, với 5 đề đã mở (trước khi sửa chưa có đề nào mở). axe không báo lỗi ở ba tab, nền sáng và tối; không tràn ngang từ 320 tới 1920px.

Trang chỉ đọc thư viện đề của lớp đang mở. Bản build thật trên máy local: giáo viên 2 lớp tải 0,14–0,18 giây, chuyển tab 0,1–0,2 giây; tài khoản thử có 513 lớp (do các bộ E2E tạo) tải 0,3–0,4 giây.

**Lỗi tìm thấy khi thử:** thanh tab tự cuộn về tab đang mở lúc script bắt đầu chạy, kể cả khi người dùng đã vuốt thanh, nên cú bấm rơi ra ngoài liên kết. Đã sửa ở `components/ui/use-current-in-sight.ts`, dùng chung cho tab Luyện đề, tab trong trang và thanh mục Tự học.

## Đồng hồ JLPT

Một dòng dưới thanh đầu trang: "JLPT 07/2027", số ngày, giờ, phút, giây và dấu × để ẩn. Trình đọc màn hình đọc một câu đầy đủ, không đọc từng giây. Không hiện ở trang làm bài. Câu đếm ngày ở bảng lịch sử thi thử đã bỏ vì trùng.

Đồng hồ còn dư ít nhất 17px từ 320 tới 600px, kể cả khi chưa tải được font web.

## Kiểm thử

`npm run check` đạt 695 bài, E2E thường 51/51, E2E Supabase 57/57. Chưa thử trên điện thoại thật.
