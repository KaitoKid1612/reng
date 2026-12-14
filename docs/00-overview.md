# Tổng quan

## Hiện trạng — 14/12/2026

Reng chạy trên production thử (https://reng-class.vercel.app) từ 29/10/2026 cho lớp pilot. **Pilot ưu tiên dạy tiếng Nhật cho người Việt theo trình tự Minna no Nihongo**: giáo viên tạo bài từ bài mẫu tự biên soạn (không chép sách): Minna 1–50, 9 bộ ôn ngữ pháp N4 và 7 bộ mẹo làm đề N4, sửa trong trình soạn tiếng Nhật, trình chiếu qua Meet, giao bài, bật luyện tập hằng ngày và theo dõi lớp. Luồng Việt–Trung (trình soạn 5 bước, chấm pinyin và giản/phồn thể) vẫn giữ và chạy được; nền tảng giữ khả năng mở rộng sang môn khác. Luồng Nhật có thêm luyện đề N5/N4/N3 và học kanji/từ vựng. Nhập scan/OCR, TTS trên web và thanh toán vẫn nằm ngoài pilot. Tài liệu vận hành ghi cấu hình SMTP Gmail cho thư tài khoản; email nhắc học và báo cáo cần cấu hình gửi riêng. Chưa nghiệm thu đầy đủ với lớp thật. Tính năng theo giai đoạn và nhật ký thay đổi ở [README gốc](../README.md); mức đáp ứng yêu cầu dịch vụ ở [đối chiếu source](source-alignment.md).

## Định hướng dịch vụ — 29/10/2026

Reng là dịch vụ hỗ trợ giáo viên tổ chức lớp, soạn và chia sẻ học liệu, giao bài, chấm điểm và theo dõi học sinh. Giáo viên dạy trực tiếp hoặc qua Google Meet; Reng cung cấp slide và hoạt động học tập trước, trong và sau buổi học. Tiếng Nhật N5 là bộ nội dung đầu tiên đã có mã nguồn, không phải giới hạn của sản phẩm. Mốc dịch vụ đầu tiên ưu tiên dạy tiếng Trung cho người Việt (Việt–Trung): giao diện/hướng dẫn và nghĩa bằng tiếng Việt, nội dung học bằng tiếng Trung (cùng ngày, pilot đổi sang ưu tiên tiếng Nhật theo Minna; xem mục Hiện trạng). Nền tảng hướng tới nhiều môn và ngôn ngữ; chưa mở đồng thời tất cả trong MVP.

Ví dụ: một giáo viên tiếng Trung đăng ký tài khoản giáo viên, tạo lớp 10 học sinh, gửi lời mời vào lớp và lưu link Meet. Trong buổi học giáo viên mở slide Reng, chia sẻ tab trình chiếu qua Meet. Học sinh dùng tài khoản của mình để đọc bài được cấp quyền, làm bài trên điện thoại và xem kết quả theo chính sách bài giao. Giáo viên nhìn được ai chưa nộp, ai sai nhiều và ai cần nhắc.

## Vấn đề đang giải quyết

Slide, tài liệu scan, bài tập, điểm và nhắc học đang nằm ở nhiều công cụ. Giáo viên phải nhập lại nội dung và khó tái sử dụng bài của đồng nghiệp; học sinh thiếu một nơi theo dõi việc cần làm. Reng gom học liệu và hoạt động lớp, giữ liên kết phiên bản giữa bài dạy và bài giao.

## Mục tiêu

- Giáo viên tự đăng ký, tạo lớp và quản lý học sinh của mình.
- Soạn một nguồn nội dung để trình chiếu, đọc lại, ôn tập và tạo bài tập.
- Chia sẻ phiên bản slide cho giáo viên khác theo quyền xem hoặc sao chép.
- Giao bài có hạn, tự chấm câu có đáp án xác định, hỗ trợ giáo viên xử lý câu cần chấm tay.
- Theo dõi tiến độ và nhắc học theo lựa chọn nhận tin.
- Chuyển ảnh/PDF bài tập thành bản nháp tương tác có giáo viên duyệt.

## Người dùng và phạm vi

Giáo viên độc lập là chủ sở hữu lớp và học liệu của mình. Học sinh có thể tham gia nhiều lớp bằng lời mời/mã lớp và chủ yếu dùng điện thoại. Người vận hành xử lý hỗ trợ, lạm dụng và sự cố. Một tài khoản vừa dạy lớp của mình vừa học: trong lớp của giáo viên khác, hoặc trong lớp tự học của chính mình (chỉ chủ lớp là học viên). Giáo viên không vào lớp mình dạy với vai học viên, để báo cáo lớp chỉ phản ánh học viên ([Luồng 7](basic-design/teaching-service.md#luồng-7--vừa-dạy-vừa-học-lớp-tự-học-nhật-ký-buổi-dạy-và-cập-nhật-bài-mẫu-02112026)).

Dịch vụ bản đầu tập trung vào giáo viên cá nhân, không xây tổ chức/trung tâm nhiều cấp quản trị. Thu phí, gói dịch vụ và thanh toán chưa chốt, không mặc định 10 học sinh là một gói thương mại hoặc giới hạn chung.

## Nguyên tắc nền tảng

Nội dung tách khỏi giao diện; phiên bản xuất bản bất biến; bài giao giữ snapshot. Chia sẻ slide không chia sẻ danh sách học sinh, bài nộp, điểm, ghi chú riêng hoặc ngân hàng đề test. Giáo viên nhận bản sao chỉnh sửa độc lập, không ghi đè bài gốc. Tệp scan được lưu riêng tư và chỉ trở thành học liệu sau khi duyệt.

Google Meet đảm nhiệm âm thanh/video. Bản đầu chỉ lưu link cuộc họp và chia sẻ tab trình chiếu; chưa tích hợp tạo cuộc họp tự động, nhúng cuộc gọi hoặc đồng bộ slide tới thiết bị học sinh theo thời gian thực. Cửa sổ presenter hiện tại chỉ đồng bộ giữa các cửa sổ cùng trình duyệt, không phải phòng học online.

## Phạm vi và trạng thái

Đã có mã nguồn cho nền tiếng Nhật, lớp học/bài giao, editor, chấm khách quan, tiến độ và email; bằng chứng local xem checklist từng giai đoạn. Đã chạy trên production thử từ 29/10/2026 (Vercel Hobby, Supabase Free); chưa sẵn sàng thu phí hay nhận nhiều lớp thật ([kế hoạch POC](poc-setup.md)).

Đăng ký giáo viên (có quản trị viên duyệt), tiếng Trung, sức chứa lớp, link Meet và chia sẻ giữa giáo viên **đã triển khai** và chạy trên production thử từ 29/10/2026; nhập scan và TTS web **chưa triển khai**. [Basic Design dịch vụ](basic-design/teaching-service.md), [thiết kế kỹ thuật dự kiến](detail-design/teaching-service.md) và [tiêu chí nghiệm thu](testing/teaching-service.md) phân biệt phần có thể tái sử dụng và phần phải làm thêm.

Chưa làm: video call nội bộ, tự chấm mọi bài tự luận/viết tay, marketplace bán học liệu, thanh toán và ứng dụng di động riêng. Không dùng iframe Google Slides hay PPTX làm nguồn dữ liệu chính.

## Tiêu chí thành công

Với pilot Nhật, một giáo viên soạn hoặc sao chép bài Minna, trình chiếu qua Meet, giao bài; học viên nộp và xem phản hồi, giáo viên đối chiếu được điểm và xử lý đáp án hợp lệ bị chấm sai. Nghiệm thu cần chạy trọn luồng với lớp thật, gồm cả câu cho phép hiragana và câu yêu cầu kanji. Xem [rà soát hiện trạng](testing/pilot-review-2026-12-14.md).

Với phạm vi dịch vụ Việt–Trung, hai giáo viên độc lập, cùng dạy học sinh Việt Nam, vận hành lớp riêng, không đọc được dữ liệu lớp nhau. Một lớp giới hạn 10 chỗ nhận đủ 10 học sinh và chặn người thứ 11 đúng cả khi vào đồng thời. Giáo viên dạy bằng slide qua Meet, chia sẻ bản sao cho đồng nghiệp, giao bài có chấm/tiến độ/nhắc học. Ảnh bài tập thử được chuyển thành câu tương tác sau duyệt; đo thời gian sửa so với nhập tay trước khi mở OCR rộng rãi.

## Cách giáo viên chuẩn bị bài

Giáo viên tự soạn chuyên môn, Reng cung cấp mẫu bố cục và bộ bài minh họa nhỏ được giáo viên tiếng Trung duyệt. Luồng ưu tiên là chọn mẫu → nhập bảng chữ Hán/pinyin/nghĩa Việt → dựng slide → thêm/duyệt câu luyện → xem trước và giao lớp. Bắt đầu bằng một bài có mục tiêu nhỏ, dạy từ dễ đến khó theo lựa chọn giáo viên; thử dùng trong lớp trước khi làm nhiều mẫu hoặc OCR. [Quy trình biên soạn](content-authoring.md) mô tả các bước và trách nhiệm. Luồng 5 bước này đã có trong trình soạn bài Việt–Trung (schema v2); bài tiếng Nhật bắt đầu từ bài mẫu Minna rồi sửa trong trình soạn tiếng Nhật.
