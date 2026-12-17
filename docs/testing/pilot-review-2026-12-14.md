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

- Khi snapshot chỉ lưu `行きます`, ô nhập hiragana vẫn chấm sai `いきます` dù `kanjiStrict = false`. Đã đổi ngày 15/12/2026: lượt chấm mới nhận cách đọc kana (xem [quy tắc chấm](../07-exercises-and-grading.md)).
- Khi giáo viên chấp nhận `いきます`, phép thử chấm lại nhận `いきます。` và vẫn từ chối `いけます`.
- Khi bật `kanjiStrict` cho cùng câu đó, thao tác chấp nhận từ chối phương án toàn kana.
- Đợt [sửa điểm N5 ngày 01/11](grading-correction-2026-11-02.md) là tiền lệ đã ghi nhận. Bài cụ thể được báo lần này chưa xác định được từ tên bài, số câu hoặc liên kết kết quả.

Cách xử lý bài cũ được ghi ở [quy tắc chấm](../07-exercises-and-grading.md#giáo-viên-chấp-nhận-đáp-án-tương-đương-migration-202611030001). Dữ liệu bài đã nộp trong lần rà soát này chỉ được mô phỏng cục bộ.

## Kiểm chứng cục bộ

- `npm run check` đạt 666/666 khi chạy với quyền thực thi cục bộ. Phép thử audio riêng cũng đạt ở cùng môi trường.
- `npm run test:e2e` đạt 45/49 ở lần chạy bốn worker. Bốn ca giao diện JLPT hết thời gian khi chuyển trang hoặc kiểm tra URL không tồn tại. Chạy lại bốn ca đó với một worker, đạt 4/4.

## Đối chiếu lần hai

- Nộp tay và nộp tự động đều gọi `gradeAttempt` trên snapshot bài giao. Ôn câu sai gọi `gradeQuestion` trên snapshot của bài gắn với thẻ. Những đường này cùng dùng quy tắc so khớp đáp án đã khai báo.
- Đã tái hiện trên PGlite với migration của repo. Học viên gõ `いきます` trong nhiều bài luyện có cùng mã câu. Sau khi giáo viên chấp nhận phương án ở bài mới nhất, RPC sửa một lượt nộp và bổ sung phương án vào snapshot bài đó. Thẻ Sổ lỗi vẫn có `source_id` của bài cũ với đáp án duy nhất `行きます`, nên tiếp tục áp dụng đáp án cũ khi ôn. Đây là trường hợp khác với việc xem điểm bài mới vừa được chấm lại. Đã sửa ngày 15/12/2026: thẻ của bài luyện nhận cả phương án đã duyệt ở bài khác cùng bài nguồn, và thao tác duyệt chỉ đóng thẻ khi mọi bài thẻ gộp đều đúng (`tests/answer-variants-migration.test.ts`, `e2e-supabase/answer-variants.spec.ts`).
- Đã đối chiếu BD Luyện đề với bộ cấu hình điểm trong mã nguồn. Tài liệu chấm điểm nay ghi N3, tách cấu trúc đề theo dạng câu khỏi số câu dự phòng và làm rõ phần nhập scan đang ở thiết kế.

## Đối chiếu lần ba

Hai ca dưới đây đã tái hiện bằng migration hiện tại trên PGlite.

| Tình huống | Kết quả |
|---|---|
| Nộp bài đồng thời với duyệt đáp án | Bắt đầu lượt nộp và chuẩn bị kết quả chấm theo đáp án cũ. Cho giáo viên duyệt phương án trên một lượt đã nộp rồi mới gửi kết quả đã chuẩn bị vào `submit_attempt`. RPC nhận lượt nộp và lưu câu sai dù snapshot lúc đó đã nhận phương án. Revision của lượt nộp theo dõi bản nháp, nên sửa đáp án bài giao không làm thay đổi revision này. |
| Thay đáp án gốc nhưng giữ nguyên đề | Sau khi duyệt thêm một phương án, xuất bản bản bài nguồn mới có cùng mã câu và `prompt` nhưng thay toàn bộ đáp án gốc. Bài luyện mới vẫn ghép phương án đã duyệt ở bản trước. Đổi `prompt` thì phương án cũ không đi theo. |

Các ca trên bổ sung vấn đề giữ snapshot cũ của Sổ lỗi đã ghi ở lần hai. Lần này cũng sửa phần mở đầu của tài liệu yêu cầu, thiết kế màn hình và UI để thống nhất ưu tiên pilot Nhật. Kết quả là kiểm chứng cục bộ trên dữ liệu mô phỏng.

`npm run validate:data` đạt cho 208 mục kana và danh mục 5 bài. Lệnh cũng báo manifest kana có 0 MP3. Nút Nghe của phần kana vì vậy phụ thuộc giọng tiếng Nhật trên thiết bị với bản dữ liệu trong repo. Audio bài học và đề nghe có manifest riêng. Đã cập nhật [tài liệu audio](../06-audio.md) về phạm vi này và pipeline Việt–Trung.

## Đối chiếu lần bốn

- **Nhập Sheet có thể gắn nhầm yêu cầu kanji.** Đề mô phỏng “Điền từ, không cần viết kanji” được `importDailySheet` gắn `kanjiStrict = true` do trùng cụm “viết kanji”. Nếu chỉ khai báo `学校` thì nhập thành công nhưng `がっこう` bị chấm sai. Nếu cột **Chấp nhận thêm** có `がっこう`, trình nhập từ chối câu vì cờ bắt buộc vừa được suy ra. Cùng đáp án đó với đề “Điền từ” nhập và chấm đúng. Đã sửa ngày 15/12/2026: đề phủ định không còn bị đánh dấu, câu có phương án kana nhập như câu thường, và `がっこう` được chấm đúng theo cách đọc (`tests/daily-sheet-import.test.ts`).
- **Câu kiểm tra riêng có thể hiển thị một đáp án nhưng chấm một chuỗi khác.** Bước Xem lại trên trang giao bài và `toTestQuestions` đều nhận đáp án `{学校|がっこう}`. Kết quả hiển thị `学校` kèm furigana, còn bộ chấm từ chối cả `学校` và `がっこう` vì khóa chấm chứa chuỗi đánh dấu đầy đủ. Trình xuất bản bài luyện có kiểm tra furigana trong đáp án gõ. Kiểm tra JSON trong `content/` không tìm thấy đáp án gõ có furigana, nên ca này xác nhận lỗ hổng lúc soạn câu kiểm tra riêng và chưa xác định bài lớp nào bị ảnh hưởng.

Đã chạy lại hai ca mô phỏng bằng chính bộ nhập, bộ tạo câu kiểm tra và bộ chấm trong repo. Xem [cách kiểm tra trước khi giao](../07-exercises-and-grading.md#kiểm-tra-câu-gõ-chữ-trước-khi-giao).

## Đối chiếu lần năm

- **Ca từng ảnh hưởng đến điểm thật.** Chạy bộ chấm hiện tại trên 14 cặp câu trả lời và khóa đáp án lưu trong migration sửa bài N5 ngày 01/11. Cả 14 đều sai với khóa cũ và đúng khi ghép phương án đã duyệt. Riêng câu 42 có khóa viết `7じ` hoặc `七時`, trong khi người học dùng `しちじ`. Bộ chấm dựa vào khóa lưu nên câu trả lời cần phương án tương đương. Đây là một trong 14 câu đã được xử lý và ghi nhận điểm từ 23/60 lên 37/60 trong [biên bản sửa điểm](grading-correction-2026-11-02.md). Đối chiếu này chỉ dùng dữ liệu lịch sử đã ghi trong repo.
- **Giới hạn của thông báo sau khi duyệt đáp án.** Trên PGlite, đổi chữ của câu trong một bài luyện đã giao bằng RPC sửa hiển thị, rồi chấp nhận thêm phương án từ lượt nộp. Lượt nộp được cộng điểm và bản chụp bài đó có phương án mới. Giao bài luyện mới từ cùng bản ngân hàng thì phương án vắng mặt, dù giao diện báo các bài luyện sau cũng chấp nhận. RPC chấp nhận lưu `prompt` đã sửa trên bài giao, còn bài luyện sau tìm theo `prompt` trong ngân hàng. Kết quả vẫn xảy ra khi chỉ thêm furigana, giữ nguyên chữ đề. Phương án từng duyệt trước khi sửa chữ vẫn xuất hiện ở bài giao sau. Đã sửa ngày 17/12/2026 (migration `20261217080000`, `tests/answer-variants-migration.test.ts`).

## Rà soát luồng và độ dài trang

Đo bằng Chromium trên Supabase local với lớp thử có một giáo viên, một học viên và 14 bài luyện. Trong đó 12 bài đã nộp, mỗi bài 30 câu sai để kiểm tra tình huống lọc hàng loạt. Kích thước màn hình điện thoại là 390 × 844 px. Số đo là chiều cao toàn trang, đã làm tròn.

| Màn hình | Kết quả | Nguyên nhân hoặc hành vi quan trọng |
|---|---:|---|
| Chi tiết học viên, vừa mở | 12.600 px | Một bài mở sẵn, nhưng server tải các lượt nộp mới nhất của tất cả bài và dựng đủ 360 dòng kết quả. |
| Chi tiết học viên, lọc Sai | 131.400 px | Cả 12 bài có câu sai cùng mở. Trên desktop 1440 × 900 px vẫn dài khoảng 100.000 px. |
| Quản lý lớp giáo viên | 8.300 px | 10 mục cùng trang. Bài đã giao bắt đầu khoảng pixel 3.560. Mục lục dính đầu trang giúp nhảy mục, còn bảng báo cáo, lịch, nhật ký và cài đặt cùng kéo dài trang. |
| Giao bài | 6.000 px | Cùng trang có quản lý nội dung lớp, giao bài và thi thử JLPT. Nút Giao bài từ trang lớp đã nhảy thẳng đến form; đánh giá chiều dài tính cả ba khối. |
| Trang lớp, làm bài, kết quả của học viên | Khoảng 1.900 / 1.100 / 1.500 px | Bài cần làm ở gần đầu. Trang làm bài và kết quả mặc định hiển thị từng câu, giúp giới hạn chiều dài trong fixture 30 câu. |

Các màn đã đo không tràn ngang ở 390 px. Vấn đề tập trung ở việc mở và tải quá nhiều kết quả cùng lúc phía giáo viên. Cấu trúc hợp lý cho trang chi tiết học viên là xem danh sách bài với điểm và số câu sai, rồi mở một bài để đọc câu trả lời. Bộ lọc đúng/sai có thể dùng trên một bài đang mở hoặc lọc danh sách bài theo số câu khớp. Tải kết quả của bài được chọn sẽ xử lý cả độ dài và lượng dữ liệu. Trang quản lý lớp và trang giao bài cần giữ các liên kết thẳng đến tác vụ nếu tổ chức lại nội dung.

Đối chiếu mã nguồn cũng thấy trang Giao bài đã có danh sách phiên bản được ghim nhưng vẫn truy vấn lại bản ghim và tải câu hỏi của từng bài, ngay trước khi giáo viên chọn bài. Đây là chi phí theo số bài nguồn. Số đo trên chỉ dùng một bài nguồn và chưa đo độ trễ khi lớp đã ghim cả giáo trình. Đã bỏ truy vấn lặp ngày 17/12/2026: trang dùng luôn phiên bản đã có trong danh sách bài của lớp, bớt một truy vấn cho mỗi bài. Câu hỏi của từng bài vẫn được tải ngay khi mở trang.

Chạy Playwright trên Supabase local tại cổng web 3218, đạt 6/6 trong `minna-teaching.spec.ts` và `answer-variants.spec.ts`. Kịch bản bao gồm soạn bài Minna 11, trình chiếu, ghim bài, giao luyện, học viên vào lớp và nộp, giáo viên xem kết quả và duyệt phương án tương đương. Dùng tài khoản sinh riêng cho từng lượt kiểm thử và bỏ bước đặt lại tài khoản giáo viên mặc định.


## Điều chỉnh trang chi tiết và khóa đáp án

Trang chỉ dựng câu trả lời của bài đang chọn, tối đa 10 câu mỗi trang và giữ số thứ tự gốc. Bộ lọc giữ bài hoặc ngày đang xem, kể cả khi số câu khớp bằng 0. Liên kết từ lịch luyện ngày và bảng điểm JLPT mở bài tương ứng. Danh sách vẫn hiện số câu sai từ lượt mới nhất và gập các bài cũ.

Câu kiểm tra riêng từ chối khóa đáp án có furigana tại form và schema xuất bản. Phép thử xác nhận khóa kanji và hiragana khai báo riêng vẫn dùng được.

Đo lại trên cùng cấu hình 12 bài nộp, mỗi bài 30 câu sai. Trang lọc Sai ở 390 px giảm từ khoảng 131.400 px xuống 5.300 px, từ 360 xuống 10 dòng câu trả lời. Trang 2 giữ bộ lọc và bắt đầu ở câu 11. `npm run check` đạt 666/666, E2E không dịch vụ đạt 49/49. Sáu ca Supabase local trong `minna-teaching.spec.ts` và `answer-variants.spec.ts` đạt 6/6 trên bản cuối.
