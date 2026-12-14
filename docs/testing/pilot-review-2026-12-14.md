# Rà soát pilot và chấm bài cũ — 14/12/2026

## Mức đáp ứng mục tiêu

Mã nguồn tại `9a65840` đáp ứng luồng chính của pilot Nhật cho người Việt. Giáo viên có thể soạn hoặc sao chép bài Minna, trình chiếu qua Meet, giao bài và xem tiến độ. Học viên có thể nộp bài để hệ thống chấm tự động rồi ôn câu sai. Luyện từ, kanji và đề N5/N4/N3 bổ sung đường tự học. Luồng Việt–Trung giữ trình soạn 5 bước và quy tắc chấm chữ Hán/pinyin riêng. Bằng chứng cho các luồng đã đăng nhập nằm trong [đợt kiểm thử 11/12](review-fixes-2026-12-11.md).

Chưa đủ bằng chứng để kết luận nghiệm thu trọn luồng với lớp thật. Việc nhập scan/OCR, chấm tay tự luận và TTS trên web vẫn nằm trong phạm vi dịch vụ dự kiến. Thông báo trên thiết bị thật và gửi nhắc học trên production phụ thuộc cấu hình vận hành. Xem [hướng dẫn vận hành](../operations.md) và [nghiệm thu dịch vụ](teaching-service.md).

## Tình trạng tài liệu

| Nhóm | Kết quả |
|---|---|
| Tổng quan và mục lục | Đưa pilot Nhật lên đầu, bổ sung lộ trình N3 và phân biệt SMTP thư tài khoản với cấu hình gửi nhắc học. |
| Basic Design | Giữ luồng Việt–Trung và xác định rõ ưu tiên Minna của pilot hiện tại. |
| Detail Design | Đánh dấu phần mô tả mã nguồn trước khi triển khai, bổ sung hợp đồng chấm bài theo snapshot và dẫn đến quy tắc chấm lại. |
| Kiểm thử | Giữ kết quả cũ theo ngày. Ghi ca tái hiện hiragana và giới hạn đọc dữ liệu bài đã giao trong báo cáo này. |
| Đối chiếu yêu cầu | Gắn nhãn lịch sử cho ma trận 22 yêu cầu. Mốc khoảng 23% thuộc lần đối chiếu đầu, khoảng 70% thuộc trạng thái cuối đợt 29/10. |

Đã kiểm tra liên kết đến tệp và tiêu đề trong 148 tệp Markdown, gồm README và thư mục docs. Các tài liệu phase và báo cáo có ngày vẫn phản ánh mốc của chúng. Đợt này tập trung đối chiếu luồng chính, thiết kế dịch vụ và chấm điểm.

## Tái hiện chấm hiragana

- Khi snapshot chỉ lưu `行きます`, ô nhập hiragana vẫn chấm sai `いきます` dù `kanjiStrict = false`.
- Khi giáo viên chấp nhận `いきます`, phép thử chấm lại nhận `いきます。` và vẫn từ chối `いけます`.
- Khi bật `kanjiStrict` cho cùng câu đó, thao tác chấp nhận từ chối phương án toàn kana.
- Đợt [sửa điểm N5 ngày 01/11](grading-correction-2026-11-02.md) là tiền lệ đã ghi nhận. Bài cụ thể được báo lần này chưa xác định được từ tên bài, số câu hoặc liên kết kết quả.

Cách xử lý bài cũ được ghi ở [quy tắc chấm](../07-exercises-and-grading.md#giáo-viên-chấp-nhận-đáp-án-tương-đương-migration-202611030001). Dữ liệu bài đã nộp trong lần rà soát này chỉ được mô phỏng cục bộ.

## Kiểm chứng cục bộ

- `npm run check` đạt 666/666 khi chạy với quyền thực thi cục bộ. Phép thử audio riêng cũng đạt ở cùng môi trường.
- `npm run test:e2e` đạt 45/49 ở lần chạy bốn worker. Bốn ca giao diện JLPT hết thời gian khi chuyển trang hoặc kiểm tra URL không tồn tại. Chạy lại bốn ca đó với một worker, đạt 4/4.

## Đối chiếu lần hai

- Nộp tay và nộp tự động đều gọi `gradeAttempt` trên snapshot bài giao. Ôn câu sai gọi `gradeQuestion` trên snapshot của bài gắn với thẻ. Những đường này cùng dùng quy tắc so khớp đáp án đã khai báo.
- Đã tái hiện trên PGlite với migration của repo. Học viên gõ `いきます` trong nhiều bài luyện có cùng mã câu. Sau khi giáo viên chấp nhận phương án ở bài mới nhất, RPC sửa một lượt nộp và bổ sung phương án vào snapshot bài đó. Thẻ Sổ lỗi vẫn có `source_id` của bài cũ với đáp án duy nhất `行きます`, nên tiếp tục áp dụng đáp án cũ khi ôn. Đây là trường hợp khác với việc xem điểm bài mới vừa được chấm lại.
- Đã đối chiếu BD Luyện đề với bộ cấu hình điểm trong mã nguồn. Tài liệu chấm điểm nay ghi N3, tách cấu trúc đề theo dạng câu khỏi số câu dự phòng và làm rõ phần nhập scan đang ở thiết kế.
