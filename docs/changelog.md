# Nhật ký thay đổi

Những thay đổi chính theo ngày, mới nhất ở trên. Báo cáo kiểm thử và rà soát đầy đủ ở [mục lục tài liệu](README.md#báo-cáo-kiểm-thử-và-rà-soát).

### 31/12/2026

- **Khoá tiếng Trung HSK 1:** 15 bài mẫu dạy đủ 300 từ HSK 1, kèm hội thoại, slide và 600 câu luyện. Lớp tiếng Trung giản thể thêm cả khoá bằng một nút như lớp tiếng Nhật ([thiết kế](basic-design/hsk1-course.md)).
- **Trang Từ vựng HSK 1** (`/hsk-vocab/1`): 300 từ kèm pinyin, âm Hán Việt, câu ví dụ và bài luyện, không cần tài khoản.
- **Trang đọc bài tiếng Trung gọn hơn:** câu ví dụ nằm ngay dưới từ, danh sách từ chia trang và có ô tìm; ví dụ mẫu câu xếp hai cột trên máy tính.
- Lớp tiếng Trung không còn link **Tra ngữ pháp** dẫn tới trang trống.
- **Bài hằng ngày N3 bớt lặp:** ngân hàng riêng cho bài tuần 1–5 có thêm 300 câu mới, tổng 549 câu. Trước đây lớp chỉ luyện 49–55 câu của một bài tuần nên câu lặp lại từ ngày thứ ba ([kết quả](testing/n3-daily-bank-2026-12-31.md)). Đã nạp vào hai lớp N3 trên production.
- **Bài hằng ngày N3 theo tiến độ lớp:** lớp mở sẵn cả khoá chỉ nhận câu tới bài đã học, không trộn câu của các bài sau.
- **Đăng nhập khi mất kết nối** báo chưa kết nối được, không còn báo sai mật khẩu.
- Cập nhật các gói phát triển `js-yaml`, `minimatch` và `@isaacs/nonrecursive-glob-match` để hết cảnh báo bảo mật; bản chạy trên web không dùng các gói này.

### 30/12/2026

- **Hai đề Reng N3 mở được trong lớp:** nạp được ngân hàng đề N3, thư viện đề có đủ đề số 1 và số 2, mỗi đề 102 câu, 140 phút ([kết quả](testing/exam-and-daily-fixes-2026-12-30.md)).
- **Bài luyện hằng ngày không lấy câu của đề thi** khi để Tự động; muốn luyện bằng đề thì chọn đề ở ô Lấy câu từ. Lớp chỉ có đề thì trang lớp nói rõ.
- **Xóa bài hôm nay rồi giao lại được:** bấm Giao bài hôm nay ngay là có bài mới. Cần migration `20261230044551_replace_trashed_daily_set`.

### 28/12/2026

- **Giao diện gọn và rõ hơn:** số thứ tự nét không đè nhau; thanh tab báo còn tab bị che; thông báo bảng tuần và cảnh báo ở Luyện đề không lặp lại ([kết quả](testing/ui-check-2026-12-28.md)).
- **Slide dễ đọc hơn:** giải thích mẫu câu chia từng ý, lựa chọn trắc nghiệm có số, nút Nghe to hơn, từ vựng thẳng lề; trên điện thoại dấu câu không rớt xuống một dòng riêng.

### 25/12/2026

- **Các trang bên trong cùng phong cách với trang chủ:** buổi học online thành khung màu chàm có nút vàng ở trang lớp (học viên và giáo viên); lớp, ô thống kê và số liệu Quản trị có biểu tượng màu; Đăng nhập và Tạo tài khoản có hình một ngày học bên cạnh trên máy tính; chủ đề ngữ pháp nằm trong một khung ([kết quả](testing/inner-pages-2026-12-25.md)).
- **Giảng dạy gọn hơn:** mỗi bài còn Soạn bài, Trình chiếu và nút ba chấm cho Chia sẻ, Tạo bản sao, Lưu trữ; ngày trống có gợi ý việc tiếp theo; bấm cả dòng để mở lớp.
- **Tạo lớp, Giao bài dễ điền hơn:** form chia phần, chọn loại bài bằng thẻ, đặt hạn nộp bằng một chạm.
- **Bấm Tạo lớp khi trang chưa tải xong** không còn mất chữ đã nhập; lưu xong trang không nhảy sang tab khác.
- **Trang lớp của học viên** có thanh số bài đã nộp và lời mời ôn tập khi làm hết bài.
- **Thanh dưới đáy trên điện thoại:** mục đang mở lại có vạch thẳng ở trên, không còn ô nền bo góc lẫn từ menu máy tính; chạm sang mục khác không để lại vệt sáng.
- **Đề mở từ thư viện không còn hạn:** học viên làm lúc nào cũng được. Đề giáo viên giao với ô Mở đến vẫn theo giờ đã chọn.
- **Bớt chú thích:** bỏ "vẫn nộp được", "nộp muộn" ở bài luyện, "(bạn)" ở bảng tuần (dòng của mình đã có nền riêng), các phần trong ngoặc ở Tài khoản, Nhắc học, Luyện đề và kết quả thi thử.

### 24/12/2026

- **Mục tiêu mỗi ngày và huy chương:** học viên chọn số câu muốn làm trong ngày; Tiến độ có sáu loại huy chương bốn bậc ([kết quả](testing/learner-experience-2026-12-24.md)).
- **Luôn có việc tiếp theo:** hết bài, hết thẻ ôn hay xem xong kết quả đều có nút đi tiếp; học một lượt chữ mới là có dấu hôm nay.
- **Học kanji mới:** cuối lượt hiện đã học bao nhiêu chữ của cấp và đóng dấu ngày học.
- **Kết quả đề thi thử** nói còn thiếu bao nhiêu điểm để đỗ, có thanh so các phần.
- **Mạng chập chờn:** trang chủ tự thử lại, có nút Thử lại, không còn hiện nhầm như chưa đăng nhập.
- **Tự học và trang chủ mới:** điểm bắt đầu, Kanji hôm nay, ô nhập mã lớp ngay trang chủ, một buổi học bằng hình; trang Cho giáo viên có thẻ tính năng.
- **Bài luyện dễ nhìn hơn trên điện thoại:** cả câu hỏi và đáp án nằm trong một màn hình; lời giải dùng chung một kiểu khung.

### 23/12/2026

- **Danh sách gọn và cùng một kiểu:** lớp, bài học, bài tập, tài khoản và bảng học viên nằm trên một tấm nền, tên ở trái, việc làm được ở phải; trạng thái là nhãn nền nhạt nên không lẫn với nút ([kết quả](testing/lists-2026-12-23.md)).
- **Hạn nộp dễ đọc:** "hôm nay, 23:59", "ngày mai, 08:00", ngày xa ghi đủ ngày giờ.
- **Danh mục chủ đề kanji và từ vựng** trên máy tính là lưới cột đều, số lượng thẳng hàng.
- **Lộ trình lớp N3** hiện số bài thay cho dấu chấm.
- **Menu máy tính của học viên** có thêm Tiến độ.
- **Đồng hồ JLPT trên máy tính** nằm cùng hàng với menu, không chiếm thêm một hàng.

### 21/12/2026

- **Nhanh hơn khi chuyển trang:** header không hỏi lại máy chủ "ai đang đăng nhập" ở mỗi trang nữa; trang chủ tải việc hôm nay song song với tài khoản; trang lớp, Lớp của tôi, Tiến độ đọc dữ liệu ít hơn (trang lớp từ 36 xuống 21 lượt, không còn tải toàn văn mọi bài chỉ để lấy mẫu ngữ pháp); trang không trình chiếu không tải CSS của slide ([số đo](testing/ui-and-speed-2026-12-21.md)).
- **Trang chủ trên điện thoại:** nút của việc chính nằm ngay màn hình đầu; thẻ chuyên cần xếp sau Hôm nay học gì; lời chào gọn hơn.
- **Máy tính:** nút "Làm tiếp" không còn bị bẻ hai dòng; ngày không dính tiêu đề; nút ở đầu trang lớp của giáo viên nằm một hàng.
- **Furigana không đè chữ** ở đề in và sổ lỗi.
- **Liên kết phụ** (Hướng dẫn, Tài khoản, Đăng xuất, Cài đặt nhắc học) gom thành một hàng cuối trang ở Lớp của tôi, Giảng dạy và Tiến độ.
- **Từ vựng và Kanji JLPT mỗi nhóm một trang:** trang nhẹ đi 6–13 lần (Kanji N3 từ 2,1 MB còn 159 KB), mỗi chủ đề có địa chỉ riêng; link cũ tới một nhóm hay một chữ vẫn mở đúng chỗ.
- **Font viết tay Klee One** chỉ tải ở trang kana và kanji: các trang khác bớt 34 KB CSS.
- **Làm bài từng câu** chỉ vẽ câu đang làm: đề 98 câu không còn vẽ lại cả đề mỗi lần gõ phím.
- **Ít JavaScript hơn:** trang chủ, Lớp của tôi, Tiến độ, Giảng dạy, Tài khoản, kana, tra ngữ pháp, luyện từ vựng và học/ghép kanji không còn tải thư viện kiểm tra dữ liệu Zod (khoảng 33 KB nén mỗi trang).
- **CSS font gọn một nửa:** Noto Sans JP hai độ đậm và Be Vietnam Pro nạp chung một file, mỗi trang bớt khoảng 28 KB và hai request ở lần mở đầu.
- **Hôm nay học gì chỉ ở trang chủ:** học viên đăng nhập xong về trang chủ, bấm **Xem thêm** để mở các việc còn lại; Lớp của tôi gồm các lớp và mọi bài tập đang chờ.

### 18/12/2026

- **Nhiều lớp, nhiều học viên vẫn gọn trên điện thoại:** Lớp của tôi, Giảng dạy, Lớp học và bảng học viên chia trang, có ô tìm. Tài khoản ở 216 lớp: Lớp của tôi còn 4,9 màn hình (trước 41,5); giáo viên 513 lớp: Giảng dạy 4,5 (trước 67), Lớp học 3,3 (trước 82) ([kết quả](testing/many-items-phone-2026-12-18.md)).
- **Một bài trong nhiều lớp tự học** chỉ hiện một lần ở Hôm nay học gì, kèm tên lớp.
- **Đáp án câu ghép** hiện mỗi cặp một dòng ở kết quả, sổ lỗi và trang học viên của giáo viên.
- **Ô điểm ở trang kết quả** không còn bị ép hẹp trên điện thoại 360px.
- **Mở lại bài đang làm dở trên điện thoại** thấy câu hỏi ngay: đầu trang chỉ còn số câu, hạn nộp và link tra ngữ pháp; tên lớp gọn một dòng.
- **Trang một học viên của giáo viên** mở ra gọn (bài mới nhất gập lại, bấm mới mở), giải thích nút Chấp nhận câu trả lời này chỉ hiện một lần.
- **Ôn tập trên điện thoại:** nút Trả lời và Bỏ qua câu này luôn nằm ở đáy màn hình, trên thanh điều hướng (câu nghe dài trước phải cuộn gần hai màn hình mới tới); dòng "Thẻ 1 / 8" không còn bị bẻ đôi, tên bài nguồn dài gọn một dòng.

### 17/12/2026

- **Sửa và xóa bài đã giao ngay trên trang lớp:** đổi tên, hạn nộp, cho nộp muộn, đóng và mở lại; bài xóa vào Thùng rác và khôi phục được cùng bài nộp, điểm.
- **Trang quản trị đủ dùng, không cần SQL:** tìm và sửa lớp, bài tập, tài khoản; khóa tài khoản; mọi thao tác ghi vào nhật ký.
- **Trang chính mới:** thẻ chuyên cần đóng dấu hoa đỏ mỗi ngày học, một việc chính thật rõ, thanh mục dưới đáy trên điện thoại, dấu hoa ở kết quả đạt.
- **Nhanh hơn:** Lớp của tôi, Ôn tập, Sổ lỗi đọc dữ liệu ít hơn 5–18 lần; trang chủ không còn giật khi tải ([số đo](testing/manage-and-engage-2026-12-17.md)).
- **Dễ dùng hơn trên điện thoại:** bấm Bắt đầu làm bài là câu đầu tiên lên màn hình; nút flashcard luôn trong tầm tay; nút và liên kết dễ bấm hơn; không trang nào tràn ngang từ 320px; quản trị viên có mục Quản trị ở thanh dưới đáy ([rà soát](testing/ui-review-2026-12-17.md)).
- **Nhật ký quản trị** có ô tìm và chia trang; hạn thuê, ghi chú của giáo viên gập gọn.
- **Luyện đề ngắn lại:** mỗi lớp một tab, đề chia trang và có ô tìm, đề đã mở không lặp lại trong thư viện. Trang của giáo viên hai lớp còn 1,3 màn hình trên máy tính (trước 4,2) và 1,9 trên điện thoại (trước 7) ([chi tiết](testing/exam-page-and-submit-race-2026-12-17.md)).
- **Đồng hồ tới kỳ thi JLPT** thay dòng chữ đếm ngày; ẩn khi đang làm bài.
- **Nộp bài đúng lúc giáo viên chấp nhận đáp án** không còn bị giữ điểm sai: bài được chấm lại với đáp án mới.
- **Quyền riêng tư:** cập nhật việc quản trị viên xem được email tài khoản, khóa tài khoản và Thùng rác.
- **Trang ngắn lại, tìm bài bằng ô tìm kiếm:** trang lớp, Giao bài, Tiến độ, Tạo bài mới, Hướng dẫn và trang đọc bài chia tab; danh sách bài học, bài giao, sổ lỗi, từ vựng, kanji chia trang và có ô tìm không cần gõ dấu. Trang Bài học trên điện thoại còn 3,6 màn hình (trước 27), trang đọc bài N3 còn 3,9 (trước 35). Chi tiết ở [báo cáo](testing/shorter-pages-2026-12-17.md).
- **Bớt chữ lặp:** Lớp của tôi không liệt kê hai lần một bài tập; Hướng dẫn và trang Sửa lỗi hiển thị bỏ các đoạn giải thích trùng.

### 11/12/2026

- **Rà soát toàn dự án và sửa:**
  - Nhắc học qua thông báo chỉ gửi tới dịch vụ push của trình duyệt, có giới hạn thời gian, nên một thiết bị lỗi không còn chặn email nhắc học của cả hệ thống.
  - Tóm tắt lớp cho giáo viên không lỗi khi lớp có nhiều bài.
  - Trang Luyện đề, trang kết quả đề JLPT và trang chi tiết học viên đọc ít truy vấn hơn; trang Bài học công khai dùng bản đã cache.
  - Ảnh đề nhẹ còn một nửa.
  - Build dừng nếu audio chưa có trên bucket.
  - Có test cho RLS và quyền của mọi bảng; CI chạy thêm E2E.
  - Chi tiết và các mục cần quyết định ở [báo cáo](testing/review-fixes-2026-12-11.md).

### 09/12/2026

- **Bớt chú thích:** các trang tự học và bài học bỏ dòng ghi nguồn (KanjiVG, "Reng tự biên soạn"), mục Về danh sách này, đoạn hướng dẫn hiển nhiên và dòng gợi ý phím; nguồn xem ở trang Nguồn dữ liệu, phím tắt ở Hướng dẫn. Câu lấy từ đề jlpt.jp vẫn ghi nguồn. Đợt 2 rút gọn ghi chú ở khu Giảng dạy, bỏ phần trùng Hướng dẫn (cách chọn câu hằng ngày, mẹo dạy qua Meet) ([chi tiết](testing/fewer-notes-2026-12-09.md)).
- **Soát lần hai nội dung N3:** sửa câu có hai đáp án ở đề thi thử và từ vựng N3, thay phương án sai quá lộ trong 118 câu từ vựng, cập nhật câu nghe về thẻ bảo hiểm (保険証 → 資格確認書). Luyện từ gần nghĩa không còn đưa ra phương án mà nghĩa chồng lên đáp án ([kết quả](testing/n3-second-review-2026-12-09.md)).
- **Từ vựng N3:** trang `/jlpt-vocab/n3` có 555 từ N3 thường gặp chưa có trong 16 bài N3 hay bài Minna, chia 24 chủ đề. Mỗi từ có nghĩa, âm Hán Việt, câu ví dụ viết như đề N3 (không dấu cách), từ gần nghĩa và mẹo; luyện như phần Từ vựng của đề (問題1, 3, 4). Hai trang từ vựng có nút chuyển N4 / N3 ([thiết kế](basic-design/jlpt-vocab.md#từ-vựng-n3-bổ-sung--09122026), [kiểm chứng](testing/n3-vocab-2026-12-09.md)).
- **Đề thi thử Reng N3:** hai đề N3 đủ cấu trúc đề thật (102 câu, 140 phút mỗi đề, 56 câu nghe có audio), in được ở trang Luyện đề (**Đề thi thử Reng N3 số 1/2**); lớp làm trực tuyến sau khi nạp ngân hàng `n3-jlpt-mock-standard` vào lớp ([soạn nội dung](content-authoring.md#đề-reng-n3-chuẩn--09122026), [kiểm chứng](testing/n3-reng-exams-2026-12-09.md)).
- **N3 bài 15–16, đủ 16 bài:** "Quy định và thủ tục (ôn tập 1)" và "Tổng ôn và chiến lược thi". Mỗi bài 6 mẫu, 14 kanji, có câu ôn mẫu của các bài trước (thẻ `review`); bài 16 thêm 4 slide chiến lược thi (cấu trúc đề 102 câu, điểm đỗ, chia giờ từng もんだい) và một bài đọc dài (長文). Khung N3 giờ đủ 1.534 từ mới, 336 kanji, 124 mẫu. Giáo viên tạo từ **Tạo bài N3 · 15/16 từ mẫu**.
- **N3 bài 12–14:** "Môi trường và thiên nhiên", "Tin tức và xã hội" và "Cảm xúc và ý kiến", cùng cỡ với bài 6–11. Giáo viên tạo từ **Tạo bài N3 · 12/13/14 từ mẫu**.
- **N3 bài 9–11:** "Giao tiếp và phép lịch sự", "Gia đình và các mối quan hệ" và "Công nghệ và internet", cùng cỡ với bài 6–8 (40–42 slide). Giáo viên tạo từ **Tạo bài N3 · 9/10/11 từ mẫu**.
- **N3 bài 6–8:** "Công việc và nơi làm việc", "Du lịch và sự kiện" và "Sở thích và thời gian rảnh", cùng cỡ với bài 2–5 (96 từ, 22 kanji, 8 mẫu, 41 slide, 46 câu luyện, 4 câu nghe có audio). Giáo viên tạo từ **Tạo bài N3 · 6/7/8 từ mẫu**.

### 08/12/2026

- **Học kanji như app:** nút **Học chữ mới** ở trang Kanji N5–N3 và **Học nhóm này** ở mỗi nhóm. Mỗi lượt 5 chữ, từng chữ một: hoạt hình thứ tự nét (KanjiVG), nghĩa, âm Hán Việt, mẹo nhớ, nghe từ ví dụ, ô tập viết bằng ngón tay hoặc chuột. Xong lượt có kiểm tra nhanh (nghĩa, cách đọc, chọn đúng chữ giữa các chữ dễ nhầm), câu sai hỏi lại đến khi đúng. Học viên đã đăng nhập được lưu lịch ôn tự động và thấy "Đã học x/105 chữ". Thẻ chữ gọn lại: âm On・Kun, bộ, chữ dễ nhầm vào **Xem thêm**; link tra theo bộ thủ chuyển vào mục gập ([thiết kế](basic-design/kanji-practice.md#học-chữ-mới-từng-lượt-thứ-tự-nét-và-tập-viết--08122026), [kiểm chứng](testing/kanji-learn-2026-12-08.md)).
- **N3 bài 4–5:** "Giao thông và đi lại" và "Sức khỏe và bệnh viện", cùng cỡ với bài 2–3. Giáo viên tạo từ **Tạo bài N3 · 4/5 từ mẫu**.
- **N3 bài 2–3:** "Nhà ở và sinh hoạt" và "Mua sắm và tiền bạc", cùng cỡ với bài 1 (96 từ, 22 kanji, 8 mẫu, 41 slide, 46 câu luyện, 4 câu nghe có audio). Giáo viên tạo từ **Tạo bài N3 · 2/3 từ mẫu**.
- **N3 theo bài:** khung 16 bài (`content/n3-syllabus.json`: chủ đề, 124 mẫu ngữ pháp không trùng N4, 336 kanji chia đủ mỗi chữ một bài, nhóm từ, bài đọc, câu nghe). Bài tuần 1 viết lại bản đầy đủ làm mẫu cho bài 2–16: 96 từ, 22 kanji, 8 mẫu, 40 slide, 43 câu luyện theo もんだい của đề, 6 câu nghe (4 câu N3 mới, audio Unreal Speech trong `content/listening/n3-units.json`). Một agent soạn, một agent khác soát ([thiết kế](basic-design/n3-course.md#khung-16-bài--08122026)).

- **Lớp tự học:** trang lớp phía học viên có link **Giao bài cho mình** và **Quản lý lớp**, để chủ lớp đang học không phải tự tìm sang mục Giảng dạy.
- **Bài làm không mất câu vừa gõ khi tải lại trang ngay lúc đang lưu:** trước đây trang mới có thể hiện bản lưu cũ hơn và báo "Có bản lưu mới hơn từ tab hoặc thiết bị khác". Nay trang tải lại bản mới nhất và giữ câu trả lời chưa kịp lưu (lỗi ghi ở [rà soát 26/11](testing/review-2026-11-26.md)).
- **Sửa nhỏ sau rà soát đợt N3:** mục Câu cần chữa lại của thi đấu không còn tính bạn vào giữa chừng là chưa đúng các câu trước đó. Ô số câu bài hằng ngày chỉ hiện mức "đủ đề" của cấp đang chọn (N3 84 câu chỉ hiện với cách chia N3). Mục Thi thử JLPT ở trang lớp ghi đúng điểm sàn từng phần của đề N5/N4 (38 và 19). Form thi thử ghi giờ đề thật N3 140 phút.

### 07/12/2026

- **Rà soát N3:** sửa câu 6 đề kiểm tra tuần 1 (có hai đáp án), phương án không thể có và phương án vô nghĩa trong bài tuần 1, thêm furigana cho chữ ngoài danh sách N5–N3; sửa bộ thủ, âm đọc và ghi chú phân biệt của vài chữ kanji N3, thêm chữ 無 (336 chữ). Thi thử JLPT ở trang Giao bài mở ở cấp của bài nguồn (bài N3 → N3) ([kiểm chứng](testing/n3-review-2026-12-07.md)).
- **Thi đấu cả lớp:** màn kết quả của giáo viên có mục **Câu cần chữa lại** (tối đa 3 câu nhiều bạn chưa đúng nhất, kèm đáp án và phương án sai được chọn nhiều nhất). Bài có ít câu hơn 10 hay 15 không còn hiện hai nút cùng số câu ([thiết kế](basic-design/teaching-service.md#thi-đấu-cả-lớp--18112026)).
- **Ôn JLPT N3 trên Reng:** lộ trình 30 tuần tới kỳ thi 04/07/2027 (4 tuần tổng ôn N4, sang N3 khi một đề N4 chưa làm đạt từ 120/180), tổ chức hai lớp chạy cùng nhịp (lớp dạy cho cả nhóm, lớp tự học của chủ lớp), cấu trúc nội dung N3 và các việc còn chờ ([thiết kế](basic-design/n3-course.md)).
- **Cấp N3 trong đề thi thử và bài hằng ngày:** đề N3 102 câu, giờ 30/70/40 phút, thêm dạng 内容理解（長文） và 概要理解. Điểm chấm ba phần (kiến thức ngôn ngữ, đọc hiểu, nghe hiểu), mỗi phần /60 sàn 19, tổng đỗ từ 95. Bài hằng ngày có cách chia "Theo cấu trúc đề JLPT N3"; giới hạn bài hằng ngày nâng lên 90 câu, đề thi thử lên 120 câu. Cần migration `20261207090000_jlpt_n3` ([kiểm chứng](testing/n3-foundation-2026-12-07.md)).
- **Kanji N3:** 336 chữ, 19 nhóm chủ đề ở `/jlpt-kanji/n3`, có flashcard kèm lịch ôn, luyện theo dạng đề và xem theo bộ thủ như N5/N4. Âm Hán Việt, từ ví dụ (chỉ dùng chữ N5–N3), mẹo nhớ và chữ dễ nhầm do Reng soạn; bộ thủ tra theo Unihan ([thiết kế](basic-design/kanji-practice.md#kanji-n3--07122026)).
- **Điểm thi thử của cả lớp:** trang theo dõi lớp có mục Thi thử JLPT. Mục này có một dòng tóm tắt đề mới nhất (số bạn đã nộp, số bạn ước tính đỗ, số bạn dưới điểm sàn ở từng phần), bảng từng học viên với điểm từng phần (bạn yếu nhất đứng đầu) và điểm trung bình lớp của các đề trước. Với N3, giáo viên thấy ngay phần đọc hiểu, phần tính điểm riêng, đang kéo bao nhiêu bạn xuống ([thiết kế](basic-design/exam-center.md#điểm-thi-thử-của-cả-lớp--07122026)).
- **Flashcard kanji có lịch ôn:** `/jlpt-kanji/n4/cards` (và N5), theo cả cấp hoặc từng nhóm. Chấm Quên/Khó/Nhớ/Dễ thì Reng hẹn ngày ôn, thẻ đến hạn hiện ở Ôn tập cùng thẻ từ vựng. Dùng cho 2 tuần ôn N4 trước khi học N3. Cần migration `20261207090100_kanji_review_cards`.

### 04/12/2026

- **Luyện từ vựng N4 thêm dạng câu:** chọn cách đọc chữ Hán (もんだい1, 330/356 từ có chữ Hán), chọn từ tiếng Nhật theo nghĩa. Mặc định **Như đề JLPT**: đọc chữ Hán, điền từ, từ gần nghĩa theo tỉ lệ 9 : 10 : 5 và thứ tự của đề; **Tự chọn dạng câu** giữ cách cũ ([kiểm chứng](testing/jlpt-vocab-practice-kinds-2026-12-04.md)).
- **Từ vựng N4 dễ đọc hơn:** mỗi từ chia tầng (chữ và nghĩa lớn; loại từ, Hán Việt thành thẻ nhỏ; câu ví dụ trong khung riêng; Gần nghĩa, Mẹo có nhãn). Nút **Chỉ từ và nghĩa** để lướt nhanh một chủ đề trước kỳ thi. Trên điện thoại hàng chủ đề cuộn ngang, từ đầu tiên hiện ngay màn hình đầu ([kiểm chứng](testing/jlpt-vocab-readability-2026-12-04.md)).

### 03/12/2026

- **Xem lại kết quả từng câu:** trang kết quả và lịch sử bài hằng ngày hiện từng câu một, mở ở câu sai đầu tiên, với Danh sách câu ✓/✗ theo phần, Câu sai tiếp/trước, phím ← →, link `#result-q58` mở đúng câu; nút Cả bài giữ danh sách dài ([thiết kế](basic-design/exam-center.md#xem-lại-kết-quả-từng-câu--03122026)).
- **Tạm dừng đề thi thử:** nút Tạm dừng cạnh đồng hồ; đồng hồ dừng tại chỗ, câu hỏi được ẩn, Làm tiếp thì chạy tiếp đúng số giây còn lại. Giờ đóng đề của lớp không dừng. Phần nghe không tạm dừng được (nút ẩn, máy chủ cũng từ chối), như phòng thi; luyện hằng ngày không có tạm dừng; hộp "Nộp phần 2?" báo trước khi phần sau là phần nghe. Cần migration `20261203090000_exam_pause` ([BD](basic-design/exam-center.md#tạm-dừng-đề-và-nghe-lại-ở-kết-quả--03122026)).
- **Nghe lại ở trang kết quả và Sổ lỗi:** mỗi câu nghe có nút Nghe lại (Lùi 5 giây, Chậm 0,75x) ngay dưới câu hỏi; dòng Nghe hiểu trong bảng điểm có link Nghe lại từng câu.

### 01/12/2026

- **Đề JLPT N5 tháng 07/2024:** đề thật trọn bộ 67 câu.
  - Phần chữ và đọc (文字・語彙 21, 文法・読解 22) từ file người dùng gửi; đáp án Reng giải lại, khớp cả 43 câu.
  - Phần nghe 24 câu theo script người dùng gửi, đọc bằng giọng máy; 15 hình phương án do Reng vẽ theo lời thoại.
  - Lời giải thích tiếng Việt. Chủ lớp N5 thêm đề ở trang Luyện đề → Thêm đề có sẵn của Reng ([soạn nội dung](content-authoring.md#đề-jlpt-n5-tháng-072024-01122026)).

- **Thêm từ vựng còn thiếu so với đề thật:** 6 từ N4 (空, 折る, 種類, メニュー, 進む, 地理) vào danh sách Từ vựng N4 và 9 câu vào bài hằng ngày của Việt; 5 từ N5 (後, 空, 質問, 拭く, 同じ) thành 10 câu trong ngân hàng của Nguyên. Đối chiếu với các đề thật, Reng có 160/166 từ N4 và 53/58 từ N5 đã được hỏi; phần thiếu đã bù ([kiểm chứng](testing/n4-difficulty-2026-12-01.md#từ-vựng-n5-và-n4-cùng-ngày)).

- **Thêm 60 câu đọc cho bài luyện hằng ngày của Việt:** 15 bài đọc ngắn, 5 bài đọc trung bình (15 câu), 5 trang tìm thông tin (10 câu), 5 bài 文章の文法 (20 câu). Ngân hàng lên 539 câu; trần ngân hàng nâng từ 500 lên 600 câu, 768 KB theo lựa chọn của người dùng. Từ 01/12 tới 05/12 mỗi ngày đều gặp bài đọc mới ([kiểm chứng](testing/n4-difficulty-2026-12-01.md#bài-đọc-và-ngân-hàng-của-việt-cùng-ngày)).

- **Bổ sung phạm vi N5** ([kiểm chứng](testing/n5-coverage-2026-12-01.md)): 148 câu N5 theo dạng đề (chữ Hán, từ vựng, ngữ pháp Minna 1–25) trong `content/review-banks/n5-coverage.json`, để giao thêm cho lớp N5; các ngân hàng N5 nay cùng hỏi đủ 105 chữ Hán N5. Chưa nạp lên production. N4 không thêm vì kho đã dư.
- **Rà giao diện giáo viên** ([kiểm chứng](testing/ui-check-2026-12-01.md)): dòng hướng dẫn もんだい có furigana không còn bị furigana dòng dưới chạm vào chữ dòng trên (thấy ở trang Ôn tập hôm nay); các trang giáo viên và học viên khác ở 390, 1280, 1920 không có lỗi cuộn ngang, console hay axe.

### 01/12/2026

- **Đề N4 của Reng so với đề thật:** chấm 340 câu của bốn đề Reng N4 (hai ngân hàng chuẩn và nâng cao) so với 7 đề thật và chính thức. Đề chuẩn có 8% câu dễ hơn, đề nâng cao 1% dễ hơn và 9% khó hơn; không câu nào sai đáp án ([kiểm chứng](testing/n4-difficulty-2026-12-01.md)).
  - **Chênh lệch lớn nhất đã sửa:** phần nghe của đề thi thử in sẵn câu hỏi. Giờ phần nghe in như tờ đề thật ("もんだい１　１ばん" và lời hướng dẫn), câu hỏi chỉ có trong bản ghi; bản in cũng vậy.
  - 10 câu nghe cũ mà bản ghi không đọc câu hỏi không còn vào đề thi thử.

- **Soát kỹ cuối ngày** ([kiểm chứng](testing/ui-check-2026-11-30.md#soát-kỹ-thêm-tối-30112026)):
  - Phần nghe có nút Bỏ qua câu này khi một file audio không tải được, và phát tiếp được khi nộp bài thất bại.
  - Đề mở với thời gian ngắn hơn giờ chính thức vẫn để phần nghe đủ phút.
  - Mở lại đề cũ ra đúng 125 phút, và không còn báo lỗi với đề có câu nghe vừa bị loại.
  - Bắt đầu thi sát hạn thì trang nói rõ phần nào không kịp làm.
  - Focus đi theo câu đang phát.

- **Rà giao diện học viên:**
  - Kết quả thi thử viết gọn ("Chưa đỗ: hai phần dưới điểm sàn, tổng dưới 90"). Đề không ước tính được /180 thì nói rõ thiếu phần nào và ghi số câu đúng.
  - Trang Tiến độ ghi đề thi thử theo /180 thay vì phần trăm.
  - Kanji theo bộ bỏ dòng "Bộ" lặp lại trên mỗi thẻ của nhóm ([kiểm chứng](testing/ui-check-2026-11-30.md)).

- **Đề thi thử sát đề thật hơn:** đối chiếu cách chấm, điểm liệt, phần nghe và cấu trúc với jlpt.jp ([kiểm chứng](testing/jlpt-realism-2026-11-30.md)). Điểm, sàn và mức đỗ đã đúng từ trước. Hai chỗ đã sửa:
  - Đề chính thức 2012/2018 và hai đề sách N4 viết theo cấu trúc trước 12/2020 (nhiều câu hơn), nay được giờ của đề cũ: N4 125 phút (30/60/35), N5 105 phút (25/50/30), thay vì 115 và 90.
  - 10 câu nghe N4 in sẵn câu trả lời không còn vào đề thi thử.
  - Theo lựa chọn của người dùng: phần nghe phát liền một mạch như phòng thi. Mỗi câu một lần, sau đó 8–12 giây chọn đáp án như bản ghi đề thật rồi tự sang câu sau; tải lại trang thì phát tiếp từ câu chưa nghe.
  - Đề không theo cấu trúc đề thật (ngân hàng thiếu dạng câu, đề còn thiếu câu) vẫn ra được nhưng ghi rõ, điểm /180 chỉ để tham khảo.

- **Làm bài hứng thú hơn:** bài luyện của lớp khen khi đúng từ 3 câu liên tiếp và đếm "Đúng x/y câu đã kiểm tra" ở thanh dưới. Trang kết quả nói thẳng "Đạt rồi!" hoặc "Còn N điểm nữa là đạt" thay cho số phần trăm lặp lại, kèm "Tăng/Giảm N điểm so với lượt trước". Kết quả đề thi thử so tổng /180 với lần thi thử trước ([kiểm chứng](testing/learner-motivation-2026-11-30.md)).

- **Sửa lỗi:** đề hết giờ mà chưa bấm Nộp bài thì lần đầu mở trang kết quả báo "Bạn chưa nộp lượt nào", tải lại mới thấy điểm. Reng đã nộp hộ nhưng trang đọc lại danh sách lượt cũ do Next.js ghi nhớ lần đọc trước; bài quá hạn không nhận nộp muộn cũng bị ([chi tiết](testing/learner-motivation-2026-11-30.md#hiện-trạng-trước-khi-sửa)).

- **Thêm đề có sẵn ngay trên web:** Thư viện đề của lớp có mục **Thêm đề có sẵn của Reng**, liệt kê đề jlpt.jp và đề N4 thật mà lớp chưa có, kèm Bản in và nút **Thêm vào thư viện**. Đề mới đẩy lên là chủ lớp tự thêm được, không phải chạy lệnh SQL theo email và tên lớp nữa ([BD](basic-design/exam-center.md), [DD](detail-design/phase-3.md#thêm-đề-có-sẵn-từ-thư-viện-đề--30112026)).

- **Kanji theo bộ thủ:** trang Kanji N5/N4 có thêm tab **Theo bộ** cạnh Theo chủ đề: mỗi bộ có tên Hán Việt, nghĩa, các chữ cùng bộ, ở N4 kèm chữ N5 đã học, và nút Luyện bộ này. Thẻ chữ ghi bộ và chữ cùng phần âm. Trang Đoán âm On có mục **Chữ cùng phần âm** (門問聞 モン, 持時 ジ, 代貸 タイ…). Bộ của 292 chữ tra theo Unicode Unihan ([BD](basic-design/kanji-practice.md#học-theo-bộ-thủ-và-chữ-cùng-phần-âm--30112026)).

- **Rà giao diện đề thi thử:** trang bắt đầu liệt kê từng phần (số câu, số phút) và quy tắc thành gạch đầu dòng; lúc thi có dải các phần (✓ phần đã khoá, phần đang làm, phần sau kèm số phút) và tiến độ tính theo phần; kết quả mở đầu bằng tổng /180 cạnh ba thanh điểm có vạch mức cần đạt, bỏ ô phần trăm trùng lặp; đáp án sai tô đỏ; đề đã nộp ghi "Bạn đã nộp đề này" và chủ lớp tự học có nút Làm lại đề này; nút Mở lại ở trang Luyện đề chỉ hiện khi đã làm xong đề ([BD](basic-design/exam-center.md#giờ-từng-phần-làm-lại-và-phiếu-điểm--30112026)).

- **Đề thi thử chạy như kỳ thi thật:** mỗi phần một giờ riêng (N4 25/55/35, N5 20/40/30 phút), trang chỉ hiện câu của phần đang làm; hết giờ phần nào thì phần đó khoá và tự sang phần sau, nộp sớm bằng **Nộp phần này** thì sang phần sau ngay với đủ giờ; không quay lại phần đã qua, server cũng không nhận đáp án cho phần đã khoá. Chủ lớp có nút **Mở lại** cạnh mọi đề đã mở để làm lại cùng đề ("… — lần 2"), kết quả lần trước giữ nguyên. Kết quả trình bày như phiếu điểm JLPT (ngôn ngữ – đọc hiểu /120 sàn 38, nghe /60 sàn 19, tổng /180, mỗi dòng Đạt/Chưa đạt). Đề đã hết giờ mà chưa nộp ở trang Luyện đề hiện "Hết giờ, xem kết quả" ([BD](basic-design/exam-center.md#giờ-từng-phần-làm-lại-và-phiếu-điểm--30112026)).

- **Đề JLPT N4 tháng 07/2024:** đề thi thật trọn bộ 85 câu từ bản đánh máy lại và bản ghi nghe người dùng gửi; nghe phát bản ghi gốc cắt theo câu, tắt mọi tiếng bíp (bản ghi không đọc đáp án). Đáp án do Reng tự giải; một số lỗi gõ của bản đánh máy đã sửa ([soạn nội dung](content-authoring.md#đề-jlpt-n4-tháng-072024-30112026)).

- **Đề JLPT N4 tháng 12/2024:** đề thi thật trọn bộ 85 câu (文字・語彙 28, 文法・読解 29, 聴解 28) từ PDF và bản ghi nghe người dùng gửi; nghe phát bản ghi gốc cắt theo câu, bỏ các tiếng bíp chen giữa (bản ghi không đọc đáp án). Đáp án do Reng tự giải vì đề không kèm đáp án ([soạn nội dung](content-authoring.md#đề-jlpt-n4-tháng-122024-30112026)).

### 27/11/2026

- **Rà giao diện làm đề (desktop 1280/1440/1920, điện thoại 390):** câu có tranh xếp tranh bên trái, lựa chọn bên phải trên desktop, tranh không cao quá màn hình; chạm vào tranh để mở cỡ lớn (điện thoại có dòng nhắc); đồng hồ thi trên điện thoại gộp "Phần 1/3, còn …" cùng dòng với thời gian; trình phát một lần không lặp chữ "Đang phát"; Thư viện đề ghi "Đã mở cho lớp"; đề không có phần nghe không còn tập "Lời thoại nghe"; tranh trong bản in nhỏ lại (tối đa 80 mm); sổ lỗi giữ xuống dòng hội thoại và ghi "Bỏ trống" cho câu bỏ trống.

- **Đề JLPT N4 tháng 07/2026:** đề thi thật, bản hiện có 70 câu (từ vựng, ngữ pháp, nghe もんだい１・３・４ với bản ghi âm gốc); còn thiếu đọc hiểu và nghe もんだい２. Hai đề sách đổi tên thành "Đề luyện N4 (sách tham khảo) – Đề 1/Đề 2" ([soạn nội dung](content-authoring.md#đề-jlpt-n4-tháng-072026-27112026)).

- **Đề tham khảo JLPT N4 tháng 07/2026 – Đề 2:** 98 câu đủ ba phần, phần nghe đọc lời thoại của sách bằng giọng máy; đáp án khớp sách 98/98. Đề trước đổi tên thành "– Đề 1". Cả hai là đề tham khảo của sách, không phải đề chính thức ([soạn nội dung](content-authoring.md#đề-luyện-n4-sách-tham-khảo--đề-2-27112026)).

- **Đề tham khảo JLPT N4 tháng 07/2026:** 70 câu phần chữ và đọc (chưa có phần nghe), đáp án khớp bảng đáp án của sách. Đề trọn bộ giờ tính thời gian theo các phần có trong đề (đề này 80 phút) ([soạn nội dung](content-authoring.md#đề-luyện-n4-sách-tham-khảo--đề-1-27112026)).

- **Audio bài học chuyển sang Supabase Storage:** 520 file MP3 (97 MB) nằm ở bucket công khai `lesson-audio`; bản deploy trên Vercel không còn mang theo thư mục này. Thêm audio mới thì chạy `npm run audio:upload` trước khi đẩy code ([soạn nội dung](content-authoring.md#audio-cho-bài-học)).

- **Đề nào cũng có bản in:** hai đề N4 trọn bộ vào danh sách Bản in đề JLPT; Thư viện đề có link Bản in cho đề jlpt.jp và đề trọn bộ; mọi đề đã mở cho lớp (kể cả đề ghép từ ngân hàng) in được đúng các câu đã ra. Bỏ mục "Đề mẫu chính thức trên mạng".

- **Đề JLPT N4 tháng 07/2025:** đề trọn bộ cho lớp N4, phần nghe phát bản ghi âm gốc cắt theo từng câu. Thư viện đề gọi đề bằng tên riêng thay vì "Đề chính thức JLPT" ([soạn nội dung](content-authoring.md#đề-jlpt-n4-tháng-072025-27112026)).
- **Đề JLPT N4 tháng 12/2025:** 80 câu, phần nghe cắt từ bản ghi gốc; thiếu 文字・語彙 câu 6–10 vì ảnh đề không có trang đó ([soạn nội dung](content-authoring.md#đề-jlpt-n4-tháng-122025-27112026)).

### 26/11/2026

- **Quyết định sau rà soát** ([chi tiết](testing/review-2026-11-26.md#quyết-định-của-người-dùng-26112026-và-việc-đã-làm)):
  - Thư đặt lại mật khẩu và xác nhận email gửi qua Gmail, mẫu thư tiếng Việt.
  - Bảng xếp hạng tuần không liệt kê người 0 điểm.
  - Đếm ngược JLPT chỉ cho tài khoản có lớp tiếng Nhật.
  - Bài giao trước ngày vào lớp không còn là việc cần làm của học viên mới.
  - Lớp đã lưu trữ vẫn giữ điểm ở trang Tiến độ, ghi "Lớp đã kết thúc".
- **Rà soát giao diện, dữ liệu, logic và câu chữ** ([chi tiết](testing/review-2026-11-26.md)):
  - **Link mời vào lớp:** hiện tên lớp và giáo viên; khách có nút "Tạo tài khoản để vào lớp" thay vì bị đưa tới đăng nhập.
  - **Hôm nay học gì:** có cả bài hạn trong 7 ngày tới và bài không hạn, nên đề thi thử mở cả tuần hiện từ ngày đầu.
  - **Bài làm dở quá hạn:** Reng nộp các câu đã lưu ngay khi học viên mở lại bài, không phải chờ 6:00 sáng.
  - **Ôn tập:** phiên 50 thẻ có nút Ôn tiếp khi còn thẻ.
  - **Bài luyện chưa đạt:** ghi "Chưa đạt" thay nhãn xanh "Đã nộp".
  - **Duyệt giáo viên:** thông báo hiện ở đầu trang.
  - **Gõ "wa" cho は:** lời nhắc hiện cả ở kết quả và sổ lỗi.
  - **Mở trong Zalo/Messenger:** nhắc mở bằng Chrome/Safari để dùng nút Google.
  - **Câu chữ:** sửa khoảng 190 chỗ (bỏ từ kỹ thuật và tiếng Anh, sửa câu nói sai chức năng, thống nhất tên gọi). Ví dụ: "Hạn bắt đầu" của đề thi thử thành "Đóng lúc", nhãn "Bỏ bài" thành "Lỡ 2 bài gần nhất".

### 25/11/2026

- **Trang làm bài trên điện thoại:** mở bài là thấy câu đầu. Thẻ thông tin gọn hơn, thanh Nộp bài từ 3 hàng còn 2 hàng, nút âm thanh chung hàng với Danh sách câu ([chi tiết](testing/ui-check-2026-11-25.md)).
- **Ngân hàng N5 hằng ngày:** đáp án đúng không còn hay nằm ở lựa chọn đầu tiên (trước đây 52/100 câu), qua migration `20261125125418_spread_n5_bank_answer_positions` ([chi tiết](testing/deep-review-2026-11-25.md)).
- **Rà soát sâu, đã sửa** ([chi tiết](testing/deep-review-2026-11-25.md)):
  - **Dữ liệu và quyền:**
    - Điểm bài kiểm tra chưa công bố không còn lộ qua bảng xếp hạng tuần và tệp tải dữ liệu.
    - Bài hằng ngày, lịch sử đề và số thẻ ôn đọc đủ khi quá 1000 dòng.
    - Đổi mật khẩu phải nhập mật khẩu đang dùng.
    - Xóa tài khoản xóa cả lịch sử nhập theo email chưa gắn.
    - Câu sai lại trong cùng bài nguồn mở lại thẻ ôn cũ thay vì thêm thẻ trùng.
  - **Học viên:**
    - Bấm Back không còn làm mất câu trả lời.
    - Enter sau "n" romaji chấm đúng; bàn phím Nhật trên iPhone không chốt câu sớm.
    - Mỗi lúc chỉ phát một đoạn nghe.
    - Hạn nộp tính theo giờ máy chủ.
    - Lời nhắc khi gõ trợ từ は/へ/を theo cách đọc.
    - "hoà" = "hòa" khi chấm.
    - Ngân hàng câu không còn bị gợi ý "Đọc bài".
    - Bài luyện chưa đạt còn lượt ở lại "Bài tập cần làm".
    - Kết quả đề thi thử mở đầu bằng điểm /180.
    - Luyện kanji nhận 静か［な］ và các cách đọc khác.
  - **Giáo viên:**
    - Trình soạn không quay về bản cũ khi bấm Back.
    - Sáu form không bị đặt lại sau khi gửi.
    - Phòng thi đấu không mất khi đóng khung.
    - Presenter không còn đầu trang và ghi chú nằm trong màn hình.
    - Trang Giao bài chia ngân hàng lớn theo nhóm, có thanh đếm câu dính và tiêu đề điền sẵn.
    - Link Meet thiếu https:// được nhận.
    - Trang quản trị giáo viên gọn hơn.
  - Mọi trang nhẹ hơn khoảng 45 KB vì không tải zod để đếm ngược kỳ thi.
- **Kiểm tra giao diện, đã sửa** ([chi tiết](testing/ui-check-2026-11-25.md)): bấm Esc trên slide lại thấy lưới đủ nội dung mọi slide; link trong đoạn văn có gạch chân; trình soạn bài không còn nhảy xuống khi gõ phím đầu tiên; form Giao bài báo lỗi thì đưa con trỏ về đúng ô; form Thi thử JLPT báo đúng tên ô Mở đến; mở bản in đáp án khi chưa đăng nhập thì đăng nhập xong quay lại đúng tập; ô tick Lớp tự học cách chữ; tên nút Chấp nhận câu trả lời khớp chữ trên nút; trang Hướng dẫn đổi tên hai mục "Giao đề thi thử JLPT" và "Làm đề thi thử JLPT".
- **Bản in đề JLPT:** tiêu đề trang in chỉ ghi tên đề (như "Đề thi thử Reng N5 số 1"), không kèm "Đề N" của danh sách nên không còn hai con số cho một đề. Đoạn đọc vừa một trang giữ cả các câu hỏi của nó trên cùng trang.
- **Làm bài trên điện thoại:** nút chuyển **Từng câu / Cả bài** ẩn hẳn trên màn hình ≤ 600px (điện thoại luôn hiện từng câu); trước đây quy tắc ẩn bị quy tắc sau ghi đè nên nút vẫn hiện mà bấm không có tác dụng.
- Đề thi thử N4 số 2 cùng 28 câu từ vựng mới và hồ sơ nguồn đề ngày 25/11 được thêm rồi gỡ lại trong ngày (c93b1c1); thư viện đề giữ như ngày 23/11.
- **Tài liệu:** thêm mục [nội dung trong repo và trong database](02-architecture.md#nội-dung-trong-repo-và-trong-database) (file JSON nào web đọc trực tiếp, file nào là nguồn nạp vào database); cập nhật danh sách bảng và migration tới 20/11, màn hình mới (bản in đề, thi đấu cả lớp, đã xóa tài khoản), lệnh npm còn thiếu, các mục "chưa làm" đã làm xong.

### 23/11/2026

- **Bài mẫu Minna 29–50:** đủ toàn bộ Sơ cấp II; mỗi bài đối chiếu với sách bản 2 ([bài 29](testing/minna-lesson-29-coverage.md) … [bài 50](testing/minna-lesson-50-coverage.md)).
- **Tra ngữ pháp** (/grammar): người đã đăng nhập tra được mẫu câu trong bài của các lớp mình học hoặc dạy và bài mình soạn, không chỉ bài công khai ([kiểm chứng](testing/teaching-service.md#tra-ngữ-pháp-cho-người-đã-đăng-nhập-23112026)).
- **Đề thi thử Reng cố định:** "Đề thi thử Reng N5 số 1" và "N4 số 1" vào thư viện đề của lớp, đúng số phần và số câu đề thật, không lấy câu của ngân hàng bài hằng ngày; mỗi lớp mở mỗi đề một lần ([biên soạn](content-authoring.md#đề-thi-thử-reng-cố-định-và-bản-in-23112026)).
- **Bản in A4** (/exams/print, chỉ giáo viên và chủ lớp): mỗi đề N5/N4 in 4 tập: đề và phiếu tô đáp án cho học viên, đáp án kèm giải thích và lời thoại bài nghe cho giáo viên; câu nghe có mã QR tới file MP3 ([kiểm chứng](testing/jlpt-exam-sets-2026-11-23.md)).
- Sửa các câu sai trong ngân hàng đề Reng N5 và N4 chuẩn phát hiện khi soát đề; kiểm tra lại nguồn đề N5/N4 trên mạng và sửa link chết trong `content/jlpt/source-registry.json`; thêm [prompt bộ đề JLPT](prompts/jlpt-exam-sets.md).

### 20/11/2026

- **Bài mẫu Minna 27 và 28:** nút **Tạo bài 27/28 từ mẫu** ở trang Tạo bài mới, cùng cấu trúc bài 26.
- **Trang Giảng dạy, danh sách bài:** bài chia nhóm theo khóa có tiêu đề và số bài (Minna no Nihongo Sơ cấp I, Sơ cấp II, JLPT N5, JLPT N4, Tổng ôn ngữ pháp N4, Mẹo làm đề N4…). **Soạn bài** là nút chính; Trình chiếu, Chia sẻ, Tạo bản sao, Lưu trữ cùng một kiểu chữ như link. Đã bấm thử lọc, soạn, trình chiếu, chia sẻ, tạo bản sao (mã dễ đọc), lưu trữ và đưa trở lại ở 1280/1440/1920/390.
- **Không còn số phiên bản trên giao diện:** danh sách bài của lớp, trang Giao bài, ô chọn bài, nhật ký buổi dạy, thư viện bài được chia sẻ và trang Giảng dạy bỏ chữ "(phiên bản N)". Chỗ cần chọn giữa các bản ghi "Bản xuất bản <ngày giờ> (mới nhất)"; trạng thái lớp ghi "Đang dùng bản mới nhất" hoặc "Đang dùng bản cũ, đã có bản mới hơn", nút "Cập nhật lên bản mới nhất".
- **Bài Minna 1–26 đủ như sách bản 2:** đối chiếu từng bài với danh sách từ của sách (MinnaNoDS và langoal, bỏ từ chỉ có ở bản 1) và mục lục ngữ pháp; bổ sung từ còn thiếu (bài 16: 35 từ, bài 5: 19 từ, bài 8 trong lớp Nguyên: 24 từ), bảng tên riêng sách dùng, bảng từ tham khảo theo đúng chủ đề sách và ghi chú văn hoá cho bài 1–25, slide mẫu ngữ pháp nhỏ, 3 mẫu ngữ pháp và hội thoại ATM của bài 16. Chữ Nhật trên mọi slide chỉ xuống dòng giữa các cụm. Bản trong lớp Nguyên (bài 1–17) cần nạp lại lên production. Xem [đối chiếu](testing/minna-coverage-2026-11-20.md).
- **Lộ trình khóa học** trên trang lớp của học viên: các bài dạy thành chặng nối nhau (✓ đã học, nút sáng là bài học tiếp, 🔒 sắp mở), thanh "Đã học X/Y bài" và 0–3 sao độ thuộc bài từ câu trả lời 30 ngày qua. Ngân hàng ôn, đề, bộ nghe chuyển sang mục **Tài liệu ôn tập**. Bài coi là đã học khi học viên đánh dấu đọc xong hoặc nhật ký buổi dạy cho thấy lớp đã đi qua. Xem [thiết kế](basic-design/learner-motivation.md).
- **Bảng xếp hạng tuần:** giáo viên bật cho từng lớp ở Cài đặt lớp; học viên các lớp đã bật của cùng giáo viên xếp hạng chung theo số câu đúng trong tuần (mỗi bài tính lần làm cao nhất). Bảng đầy đủ ở Tiến độ, một dòng tóm tắt ở Lớp của tôi; ai cũng tự ẩn mình được ở Cài đặt → Tài khoản. Cần migration `20261120090000_weekly_board.sql`. Trang Quyền riêng tư đã ghi thêm.
- **Không còn mã bài trên giao diện:** form **Soạn bài tiếng Nhật từ đầu** bỏ ô Mã bài; nhật ký hoạt động của admin ghi tên bài, bài tập, lớp hoặc người thay cho mã. Bài mới (tạo từ mẫu, bản sao, bài theo mẫu hay tạo từ đầu) có mã dễ đọc trong đường dẫn, ví dụ `minna-1-18-a8e144` thay cho `lesson-` + 32 ký tự. Bài cũ giữ mã cũ để link đã gửi vẫn mở được. Cần áp migration `20261120050000_readable_lesson_ids.sql` trước khi mã mới có hiệu lực cho bài tạo từ mẫu và bản sao. Xem [kiểm chứng](testing/lesson-ids-order-2026-11-20.md).
- **Danh sách bài của giáo viên xếp theo khóa:** Minna Sơ cấp I, Sơ cấp II, rồi tài liệu N5, N4 (ngân hàng ôn và đề trước, ngữ pháp, mẹo sau), rồi các khóa khác; trong mỗi khóa theo thứ tự bài rồi tiêu đề. Trước đây chỉ xếp theo số thứ tự nên "Bài 1", "Mẹo N4 · 1" và ngân hàng ôn số 1 xen nhau. Ô chọn bài ở trang Giao bài và Nhập CSV cũng theo thứ tự này.

### 19/11/2026

- **Bài mẫu Minna 26** (bài đầu Sơ cấp II, N4): nút **Tạo bài 26 từ mẫu** ở trang Tạo bài mới. Bài có 40 từ, 6 mẫu câu (〜んです, 〜て いただけませんか, 〜たら いいですか, đối tượng làm chủ đề bằng は), 38 slide, 3 hội thoại tự viết và 50 câu luyện. Mọi slide đã đo ở khung 1280×720. Xem [kiểm chứng](testing/teaching-service.md#bài-mẫu-minna-26--19112026).
- **Luyện đề, kiểm tra UI:** bấm đúp **Mở đề này** không còn mở 2 đề. Mở xong, trang dừng ở đúng lớp với thông báo và dòng đề mới tô nền. Bảng thẳng cột giữa các lớp, điểm /180 in đậm. Trên điện thoại có dòng "Loại · số phút · Hạn bắt đầu". Xem [kiểm chứng](testing/exam-center-2026-11-19.md#kiểm-tra-uiux-lần-hai-chiều-19112026).
- **4 đề Reng N4 mới:** 2 đề chuẩn (như đề chính thức) và 2 đề nâng cao (vẫn N4: từ ít gặp, ngữ pháp hay nhầm, đọc suy luận, nghe đổi ý giữa chừng), mỗi đề 85 câu đúng cấu trúc đề thật, nội dung không trùng đề cũ, 112 câu nghe mới có audio. Hai ngân hàng riêng, mở ở thư viện của trang Luyện đề với tên "Đề Reng N4 chuẩn/nâng cao số k". N4 nay có 8 đề. Xem [kiểm chứng](testing/n4-reng-exams-2026-11-19.md).
- **Luyện đề JLPT** (mục Luyện đề ở thanh đầu trang): mỗi lớp liệt kê đề đã mở kèm trạng thái và điểm ước tính /180; lớp mình làm chủ có **thư viện đề**, mở đề chính thức 2012/2018 hoặc đề Reng bằng một nút. Đề Reng từ ngân hàng viết theo dạng đề nay đúng số câu và thứ tự đề thật (N4 85 câu, N5 67 câu). Thêm **3 đề Reng N5** (ngân hàng 201 câu, 32 câu nghe mới có audio). Hiện có N4: 2 đề chính thức + 2 đề Reng; N5: 2 đề chính thức + 3 đề Reng. Xem [thiết kế](basic-design/exam-center.md) và [kiểm chứng](testing/exam-center-2026-11-19.md).
- **Kiểm tra ngân hàng đề N4** (bài 67 câu hằng ngày): 419 câu chữ đúng định dạng 11 dạng đề, đủ 7–8 bài không lặp, đoạn đọc hiểu đúng độ dài đề N4. Đã sửa 20 câu nghe đợt cũ (đề và phương án tiếng Việt → tiếng Nhật như đề thật, もんだい3–4 còn 3 phương án, giải thích tiếng Việt) và thêm 261 furigana cho kanji vượt N4 như đề chính thức. Lệnh mới `npm run audit:jlpt-bank`. Cần nạp lại ngân hàng lên production. Xem [báo cáo](testing/n4-bank-audit-2026-11-19.md).
- **Học trên máy tính:** trang luyện kanji và từ vựng xếp đề bên trái, phương án bên phải, nên cả câu vừa màn laptop 1366×768 không phải cuộn. Phím 1–4 chọn phương án (đánh số như đề), Enter để kiểm tra và sang câu tiếp. Flashcard: phím cách lật thẻ, ← → chuyển thẻ, 1–4 chấm Quên/Khó/Được/Dễ; Ôn tập có phím cách và 1–4 cho thẻ từ vựng. Xem [kiểm tra](testing/site-ui-audit-2026-11-18.md#học-trên-máy-tính--19112026).
- **Từ vựng N4 theo chủ đề** trong Tự học › Tiếng Nhật (không cần tài khoản): 388 từ, 20 chủ đề. Mỗi từ có nghĩa, loại từ, âm Hán Việt (từ gốc Hán), câu ví dụ viết như phần điền từ của đề, từ gần nghĩa, mẹo. Thẻ **Đã ra đề** đánh dấu 38 từ đề mẫu N4 2012 và 2018 đã hỏi. **Luyện chủ đề này** có dạng điền từ vào câu (phương án sai cùng loại từ và cùng cách chia, như もんだい3), chọn từ gần nghĩa (như もんだい4) và chọn nghĩa. Xem [thiết kế](basic-design/jlpt-vocab.md) và [kiểm chứng](testing/jlpt-vocab-2026-11-19.md).

### 18/11/2026

- **Giao diện "ô tập viết":** chữ Nhật đem ra để học (thẻ kanji, đề luyện kanji, biểu tượng công cụ Tự học, cùng bảng kana và ba bước trang chủ vốn đã có) nằm trong ô vuông có chữ thập đứt như vở tập viết, viết bằng font nét sách giáo khoa Klee One. Bỏ dòng chữ nhỏ thừa trên tiêu đề trang chủ và trang giáo viên, và hiệu ứng nảy khi rê chuột ở card Tự học. Màu và font giao diện giữ nguyên. Xem [thiết kế](12-ui-design.md#ô-tập-viết--nét-nhận-diện-18112026) và [kiểm tra](testing/site-ui-audit-2026-11-18.md#áp-dụng-ô-tập-viết--18112026).
- Kiểm tra giao diện toàn site (452 lượt xem trang ở 4 khổ màn hình, E2E 39/39 và 47/47). Đã sửa furigana đè lên dòng trên ở Sổ lỗi, Kết quả bài tập và Chi tiết học viên, và khoảng cách hàng nút lọc ở trang sửa câu bài giao. Xem [báo cáo](testing/site-ui-audit-2026-11-18.md).
- Trang luyện kanji: sau khi bấm Kiểm tra, đáp án đúng được tô xanh (✓) và lựa chọn sai tô đỏ (✗) ngay trên danh sách. Logo đầu trang có nhãn khớp chữ hiển thị cho trình đọc màn hình và điều khiển bằng giọng nói (WCAG 2.5.3). Xem [kiểm tra giao diện](testing/jlpt-kanji-2026-11-18.md#kiểm-tra-giao-diện-kỹ--18112026).
- **Học kanji dễ hơn:**
  - Trang **Đoán âm On từ âm Hán Việt** có bảng quy luật âm cuối (-c → く/き 29/29, -ng/-nh → trường âm 39/39, -n/-m → ん 68/68…) và phụ âm đầu (đ → hàng た 30/30…), kèm tỉ lệ đúng và mọi ngoại lệ trên 292 chữ.
  - Thẻ chữ có mục **Dễ nhầm với** (236 chữ, 387 cặp, có đủ các cặp đề mẫu từng dùng).
  - Trang luyện mặc định chọn hai dạng giống đề: **Chọn cách đọc** với bẫy đục/trong, trường âm, っ (như ふべん/ぶべん/ふへん/ぶへん) và **Nhận mặt chữ** với chữ trông giống (学校/宇校/学枚).
  - Xem [kiểm chứng](testing/jlpt-kanji-2026-11-18.md#quy-luật-hán-việt-chữ-dễ-nhầm-bẫy-cách-đọc--18112026).
- **Kanji N5–N4** trong Tự học › Tiếng Nhật (không cần tài khoản): 105 chữ N5 và 187 chữ N4 chia theo nhóm. Mỗi chữ có âm Hán Việt, nghĩa, âm On/Kun, từ ví dụ chỉ dùng chữ đã học và mẹo nhớ Reng tự viết. Thẻ **Đã ra đề** đánh dấu các chữ mà phần chữ Hán của đề mẫu chính thức 2012 và 2018 đã hỏi, kèm từ và năm. **Luyện nhóm này** luyện đọc chữ và chọn mặt chữ giống もんだい1–2. Xem [thiết kế](basic-design/kanji-practice.md#kanji-n5n4-theo-cấp--18112026) và [kiểm chứng](testing/jlpt-kanji-2026-11-18.md).
- **Mẫu ngữ pháp hay sai** ở trang lớp của học viên: tối đa 8 mẫu trả lời sai trong 30 ngày qua (chỉ bài đã xem được kết quả), mẫu còn sai ở lần làm gần nhất đứng đầu, kèm số lần sai và link **Ôn lại mẫu**. Dùng thẻ `grammar:` đã gắn trong ngân hàng N4, nên lớp Ôn JLPT N4 – Việt thấy ngay khi có bài tổng ôn ngữ pháp. Xem [kiểm chứng](testing/teaching-service.md#mẫu-ngữ-pháp-hay-sai--18112026).
- **Thi đấu cả lớp:** khi trình chiếu từ trang lớp, nút **Thi đấu** mở một lượt 5–15 câu chọn của bài, 10–30 giây mỗi câu, ngay trên slide đang chia sẻ. Học viên quét mã vào phòng và trả lời bằng điện thoại; đúng và nhanh được nhiều điểm hơn (500–1000). Đáp án tự hiện khi hết giờ hoặc cả phòng đã trả lời, kèm số người chọn mỗi phương án và bảng xếp hạng. Giờ và điểm do database tính. Chính sách quyền riêng tư cập nhật (có hiệu lực 18/11/2026): tên người vào phòng và người dẫn đầu hiện cho cả lớp. Migration `20261118040000_live_quizzes.sql` đã áp production ngày 18/11/2026. Xem [thiết kế](basic-design/teaching-service.md#thi-đấu-cả-lớp--18112026) và [kiểm chứng](testing/teaching-service.md#thi-đấu-cả-lớp--18112026).
- **Mã QR trên slide:** khi trình chiếu từ trang lớp, nút **Mã QR** (phím Q) hiện mã to trên slide đang chia sẻ để học viên quét bằng điện thoại: bài tập còn hạn của bài đang dạy, bài học, và lời mời vào lớp kèm mã lớp. Chỉ chủ lớp thấy nút; quét mã vẫn cần đăng nhập và quyền trong lớp. Xem [thiết kế](05-slide-engine.md#mã-qr-trên-slide--đã-làm-18112026) và [kiểm chứng](testing/teaching-service.md#mã-qr-trên-slide--18112026).
- Ngân hàng ôn của lớp Nguyên nay phủ **Minna bài 1–25** (toàn bộ phạm vi N5) để ôn cho kỳ JLPT N5 ngày 06/12/2026: "Ôn Minna 1–25 – Nguyên", vẫn 500 câu. Bài 17–25 có 18 câu luyện mỗi bài cùng câu ghép từ, câu sắp xếp và 4 đoạn đọc mới; bài 1–16 giữ 13–14 câu mỗi bài, rải đều theo các mẫu câu. Đã nạp lên production ngày 18/11/2026. Xem [hướng dẫn nội dung](content-authoring.md#ngân-hàng-minna-125-cho-lớp-đang-học-theo-bài) và [kiểm chứng](testing/jlpt-daily-format-2026-11-13.md#mở-rộng-ngân-hàng-minna-ra-bài-125--18112026).

### 17/11/2026

- **Đếm ngược kỳ thi JLPT trên mọi trang:** dưới đầu trang, mọi người (kể cả khách chưa đăng nhập) thấy "Còn N ngày tới kỳ thi JLPT · Chủ nhật dd/mm/yyyy". Ngày thi tính theo giờ Việt Nam. Hôm thi thanh ghi "Hôm nay thi JLPT. Chúc bạn thi tốt!", sang hôm sau thì tự đếm tới kỳ kế tiếp (sau kỳ tháng 12 là kỳ tháng 7 năm sau). Mỗi kỳ tự tính là Chủ nhật đầu tháng 7 hoặc tháng 12 và ghi "(dự kiến)" cho tới khi được đưa vào danh sách ngày đã công bố. Bấm **Ẩn** thì thanh ẩn tới hết kỳ đó, kỳ sau hiện lại. Thanh ẩn theo đầu trang khi trình chiếu slide hoặc in.

- **Đồng hồ cho bài luyện theo cấu trúc đề JLPT:** ở lớp chia câu "Theo cấu trúc đề JLPT N4/N5", bài luyện (kể cả bài hằng ngày) có đồng hồ đếm lên, so với giờ đề thật cho cùng số câu. Ví dụ bài 67 câu N4: từ vựng 25 phút, ngữ pháp – đọc 55 phút, 10 câu nghe 13 phút, tổng 93 phút. Đồng hồ cho biết đang ở phần nào theo giờ thật và báo khi quá giờ, nhưng không tự nộp; bấm **Ẩn đồng hồ** để tắt (máy nhớ lựa chọn). Trên điện thoại chỉ hiện một dòng. Trang kết quả và trang luyện tập hằng ngày ghi "làm trong X phút (đề thật khoảng Y phút)". Lượt quá 6 giờ hoặc do Reng tự nộp thì không ghi thời gian.

- Bộ **Mẹo học và thi JLPT N4** được soát độc lập từng bài (sửa 3–18 chỗ mỗi bài):
  - Câu có phương án sai mà vẫn đúng (かぜを もらう).
  - Câu ★ xếp được hai cách.
  - Slide để lộ đáp án câu luyện ngay sau nó.
  - Quy định bút chì sửa theo hướng dẫn dự thi 2026 (No.2, HB, B hoặc 2B).
  - Lịch ôn bắt đầu từ 17/11.
  - Bài đã tạo từ mẫu cần **so sánh và cập nhật từ mẫu** để nhận bản sửa.
- Slide câu luyện: đề và phương án tiếng Nhật chỉ xuống dòng ở dấu cách giữa các cụm từ, không ngắt giữa từ (trước đây có 「痛／いです」); chữ lớn trên slide tránh để một mẩu lẻ ở dòng cuối.

### 16/11/2026

- Bộ **Mẹo học và thi JLPT N4** ở trang Tạo bài mới, tách khỏi tổng ôn ngữ pháp: 7 bài (cách làm đề, học kanji, từ vựng, ngữ pháp và câu ★, đọc hiểu, nghe hiểu, ngày thi và lịch ôn 3 tuần đến 06/12), mỗi bài 26–31 slide và 20 câu luyện áp dụng mẹo. Số liệu đề thi và quy định ngày thi đối chiếu trang chính thức JLPT và hướng dẫn dự thi 2026, ví dụ: từ kỳ 7/2026 đến muộn là không được vào thi phần đó. Xem [hướng dẫn nội dung](content-authoring.md#mẹo-học-và-thi-jlpt-n4) và [kiểm chứng](testing/teaching-service.md#mẹo-học-và-thi-jlpt-n4--16112026).
- Bản đồ ngữ pháp N4: sửa hàng tra "Vない". ずに và ければ không gắn sau nguyên dạng ない, nên tách sang hàng "Vない bỏ い / ない".
- Bộ **Tổng ôn ngữ pháp N4** ở trang Tạo bài mới: một bài bản đồ (111 mẫu trên 8 bảng, cùng bảng tra theo dạng đứng trước chỗ trống) và 8 bài theo chủ đề (nối câu; ý chí, mục đích; khả năng, trạng thái; điều kiện, thời gian; suy đoán, truyền đạt; bị động, sai khiến; cho nhận, kính ngữ; trợ từ, danh từ hóa). Mỗi bài gom các mẫu dễ nhầm cạnh nhau, có bảng phân biệt, ví dụ và 40 câu luyện kiểu đề JLPT tự biên soạn. Xem [hướng dẫn nội dung](content-authoring.md#tổng-ôn-ngữ-pháp-n4) và [kiểm chứng](testing/teaching-service.md#tổng-ôn-ngữ-pháp-n4--16112026).
- Quên mẫu khi làm bài: trang làm bài và trang lớp có link **Tra ngữ pháp của lớp** (`/grammar?class=…`, chỉ thành viên lớp mở được), tìm trong mọi bài lớp đã mở. Sau khi kiểm tra hoặc nộp, câu có thẻ `grammar:<mã mẫu>` hiện link **Ôn lại mẫu** tới đúng mẫu trong bài của lớp. Bài thi thử JLPT tính giờ không có link. 105/160 câu ngữ pháp của ngân hàng N4 hằng ngày đã gắn thẻ mẫu.
- Đủ bài mẫu Minna Sơ cấp I: **Tạo bài 18 từ mẫu** đến **Tạo bài 25 từ mẫu** (thể từ điển, thể た, thể thường, と おもいます／と いいます, mệnh đề bổ nghĩa, とき／と, cho và nhận, たら／ても). Mỗi bài có từ vựng, 5–6 mẫu câu, 35–38 slide với 3 hội thoại tự viết và 50 câu luyện. Xem [hướng dẫn nội dung](content-authoring.md) và [kiểm chứng](testing/teaching-service.md#bài-mẫu-minna-1825--16112026).
- Chữ Nhật lẫn trong câu tiếng Việt (nghĩa từ vựng, nghĩa mẫu câu, câu dịch, tiêu đề và tóm tắt bài) nay hiển thị bằng font tiếng Nhật trên slide, trang đọc bài và trang tra ngữ pháp. Trước đây phần này dùng font tiếng Việt, nên trình duyệt phải mượn font hệ thống.
- Đáp án đúng không còn dồn vào một phương án: bài mẫu 1, 2, 12 và 16 (bài 16 có 23/40 câu chọn đúng ở phương án thứ hai và không câu nào ở phương án thứ tư) và ngân hàng "Ôn Minna 1–16 – Nguyên" (109/312 câu ở phương án thứ hai) được cân lại, mỗi vị trí khoảng một phần tư. Mỗi câu sửa chỉ đổi chỗ đáp án đúng với một phương án sai; nội dung câu giữ nguyên. Test bài mẫu và ngân hàng nay kiểm tra mỗi vị trí chiếm 18–32% như ngân hàng N4. Xem [kiểm chứng](testing/jlpt-daily-format-2026-11-13.md#cân-lại-vị-trí-đáp-án--16112026).
- Bài mẫu Minna bài 17 (thể ない): **Tạo bài 17 từ mẫu** ở trang Tạo bài mới cho 40 từ, 6 mẫu câu (Vないで ください, Vなければ なりません, Vなくても いいです, tân ngữ làm chủ đề, までに), 37 slide với ba hội thoại ở phòng khám và 50 câu luyện. Xem [hướng dẫn nội dung](content-authoring.md) và [kiểm chứng](testing/teaching-service.md#bài-mẫu-minna-17--16112026).

### 13/11/2026

- Bài hằng ngày theo cấu trúc đề JLPT: ô **Cách chia câu** ở trang lớp cho lấy mỗi もんだい đúng số câu và thứ tự của đề N4 hoặc N5, phần nghe ở cuối. Ô số câu thêm 67 câu (đủ đề N4 cùng 10 câu nghe) và 53 câu (N5). Trang lớp có bảng số câu từng もんだい và số ngày trước khi câu quay lại. Trần câu mỗi bài tăng lên 500. Migration `20261113032756_daily_practice_format` đã áp trên production ngày 13/11/2026. Xem [thiết kế](basic-design/teaching-service.md#bài-hằng-ngày-theo-cấu-trúc-đề-jlpt--13112026).
- Lớp Nguyên có ngân hàng ôn mới "Ôn Minna 1–16 – Nguyên", 500 câu: câu luyện của 16 bài mẫu Minna (bài 11–16 nhiều hơn), ghép từ với nghĩa, sắp xếp câu và đọc đoạn ngắn. Ngân hàng đủ 8 ngày không lặp ở 60 câu mỗi ngày; ngân hàng cũ chỉ có 84 câu thường nên câu lặp hằng ngày. Xem [hướng dẫn nội dung](content-authoring.md#ngân-hàng-minna-125-cho-lớp-đang-học-theo-bài).
- Sửa bộ chọn câu hằng ngày: dạng câu nhỏ hơn một suất mỗi ngày (ví dụ 2 câu ghép đôi trong 500 câu) trước đây không bao giờ được chọn; nay suất dư đi tới dạng thiếu lượt nhất trong 14 ngày gần đây. `bank:sql --class <lớp> --daily-source` tạo ngân hàng mới cho lớp. Không cần migration. Xem [thiết kế](detail-design/teaching-service.md#chia-phần-dư-theo-lượt-và-tạo-ngân-hàng-mới-bằng-banksql--13112026).
- Ngân hàng ôn N4 của lớp Việt viết lại theo cấu trúc đề: 479 câu trắc nghiệm theo 15 もんだい, thêm 用法, 文章の文法, 情報検索 và đoạn đọc hiểu dài khoảng 450 chữ. Câu gõ đáp án chuyển thành câu chọn, mỗi phần đủ khoảng 7 ngày không lặp. Ba agent độc lập soát và sửa 69 câu. Cần nạp bằng `npm run bank:sql` rồi đặt lớp sang "Theo cấu trúc đề JLPT N4", 67 câu. Xem [hướng dẫn nội dung](content-authoring.md#ngân-hàng-n4-theo-cấu-trúc-đề--13112026).

### 12/11/2026

- Câu ghép đôi trên trình soạn tiếng Trung: nút **Thêm câu ghép đôi** ở bước Câu luyện, gõ hai cột như trình soạn tiếng Nhật; slide câu luyện hiện hai cột (trái đánh số, phải đánh chữ cái, đã xáo) và nút Hiện đáp án cho các cặp; giao được trong bài luyện, bài kiểm tra và bài hằng ngày. Không cần migration. Xem [thiết kế](detail-design/teaching-service.md#câu-ghép-đôi-trên-trình-soạn-tiếng-trung--12112026).
- Tải dữ liệu của tôi: trang Tài khoản có nút tải một tệp JSON gồm mọi dữ liệu Reng lưu về người đó (tài khoản, lớp, lượt làm bài, đọc bài, thẻ và lịch sử ôn, điểm danh, lịch sử nhập từ Sheet, cài đặt và nhật ký nhắc học, lần nhập mã lớp, bài được chia sẻ, bài và lớp mình dạy). Bài kiểm tra chưa tới giờ công bố chỉ có thời điểm nộp, như trang kết quả. Chính sách quyền riêng tư và Hướng dẫn nhắc tới nút này. Không cần migration. Xem [thiết kế](basic-design/teaching-service.md#tải-dữ-liệu-của-tôi--12112026).
- Sửa bài E2E chập chờn ở bảng chữ kana: trong bản dev, Strict Mode gắn `AudioProvider` hai lần, và một cú bấm được phát lại lúc trang đang gắn tạo trình phát rồi bị dọn ngay, khiến trạng thái kẹt ở "Đang chuẩn bị" và mọi lần bấm sau không có tác dụng. Provider nay bỏ trình phát đã dọn và trạng thái của nó; bài test bấm lại tới khi trạng thái phản hồi. Production không bị ảnh hưởng.
- Công bố Chính sách quyền riêng tư (`/privacy`) và Điều khoản sử dụng (`/terms`): người vận hành Beto, liên hệ leviet1612@gmail.com, trả lời yêu cầu về dữ liệu trong 30 ngày, không giới hạn tuổi, không giữ bản sao lưu riêng. Link ở chân mọi trang, trong sitemap và dưới form đăng ký. Nội dung đối chiếu lại với mã hiện tại (thêm thông báo trình duyệt, điểm danh, thi thử JLPT, Unreal Speech). E2E xóa tài khoản nay kiểm thêm thiết bị nhận thông báo và nhật ký nhắc đã gửi cũng bị xóa. Người dùng quyết định không sao lưu dữ liệu production; 8 file sao lưu cũ ngày 02–03/11 trên máy người vận hành đã xóa. Không cần migration. Xem [thiết kế](basic-design/teaching-service.md#chính-sách-quyền-riêng-tư-và-điều-khoản--12112026).
- Trang Hướng dẫn dễ đọc hơn: ba thẻ chọn phần và bốn mẹo thay cho đoạn mở đầu dài; mục lục thành cột luôn trong tầm nhìn và đánh dấu mục đang đọc (trên điện thoại là thanh dính đầu cửa sổ ghi mục đang đọc, bấm để mở danh sách); mỗi mục là một thẻ có biểu tượng, các bước có vòng số, ghi chú thành ô nổi bật, câu hỏi thường gặp thành thẻ mở từng câu. Nội dung giữ nguyên. Xem [thiết kế](basic-design/teaching-service.md#trang-hướng-dẫn-dễ-đọc-hơn--12112026).

### 11/11/2026

- Làm tiếp sáu đề xuất giao diện: trang chủ giáo viên có Hôm nay dạy gì; Lớp của tôi hiện số bài đã nộp của từng lớp; làm bài trên PC mặc định từng câu, có nút Từng câu / Cả bài; Ôn tập một bộ đếm có thanh tiến độ và màn kết thúc mới; Tiến độ có chuỗi ngày, mốc và lịch 12 tuần, thanh phần trăm theo dạng câu; trang chủ có thẻ chuỗi ngày (mục tiêu mỗi ngày là giữ chuỗi); âm thanh đúng/sai có nút tắt. Không cần migration. Xem [thiết kế](basic-design/teaching-service.md#làm-tiếp-các-đề-xuất-giao-diện--11112026-chiều).
- Giao diện dễ dùng và sinh động hơn: người đã đăng nhập có trang chủ riêng (lời chào, Hôm nay học gì, thẻ Đi nhanh tới), không còn thấy phần giới thiệu cho khách; trang lớp của giáo viên có thanh mục lục dính đầu cửa sổ; thanh nộp bài hiện số câu đã trả lời; luyện tập có hiệu ứng đúng/sai, chuỗi câu đúng liên tiếp, vòng điểm và pháo giấy khi đúng hết; trang Tự học thành thẻ có chữ minh họa; nút và thẻ phản hồi khi rê, bấm. Chuyển động tắt khi thiết bị bật giảm chuyển động. Xem [báo cáo](testing/ui-polish-2026-11-11.md).
- Câu ghép đôi: giáo viên soạn hai cột (mỗi dòng một cặp, 2–8 cặp) ở trình soạn tiếng Nhật và câu kiểm tra riêng ở trang Giao bài; học viên chọn chữ cái của mục hợp với từng mục bên trái, dùng được trên điện thoại và bằng bàn phím. Giao được trong bài luyện, bài kiểm tra và bài hằng ngày. Chưa có ở trình soạn tiếng Trung. Không cần migration.
- Database giới hạn họ tên 200 ký tự (migration `20261111090926_profile_name_length`, người dùng đã áp trên production ngày 11/11/2026). Hết cảnh báo React về thẻ `<script>` khi mở trang không có quyền xem.
- Trang soạn bài: mục Dùng bài trong lớp gập thành một dòng khi mọi lớp đã dùng bản mới nhất, mở lại sau khi xuất bản; tiêu đề bỏ mã bài; ô quyền đọc chuyển xuống dưới phần xem trước; trang đọc dữ liệu song song (khoảng 3 lượt gọi database thay vì 6). Tra tài khoản Auth đọc mọi trang (trước chỉ 1000 người đầu), sửa E2E local và trang quản trị. Xem [báo cáo](testing/cleanup-2026-11-11.md#trang-soạn-bài-cùng-ngày-sau-khi-người-dùng-xem-lại).
- Thi thử JLPT: trang Tiến độ của học viên và trang chi tiết học viên của giáo viên có bảng mọi đề thi thử đã nộp, mới nhất ở trên: ngôn ngữ và đọc hiểu /120, nghe hiểu /60, tổng /180 kèm tăng giảm so với lần trước cùng cấp, và ước tính đỗ hoặc phần còn thiếu. Học viên chỉ thấy đề đã công bố điểm. Xem [thiết kế](detail-design/phase-3.md#lịch-sử-thi-thử-jlpt--11112026).
- Phiên bản bài gọn hơn: ô chọn phiên bản cho lớp và cho chia sẻ chỉ hiện bản mới nhất và bản đang dùng, bản cũ hiện khi đánh dấu Hiện N phiên bản cũ. Phiên bản không xóa được vì bài giao và bài nộp vẫn trỏ tới. Trình soạn ghi "Đã xuất bản N lần; mỗi lần là một phiên bản."
- Cập nhật từ mẫu: link chỉ hiện ở đầu trình soạn khi bản nháp khác bài mẫu mới nhất; trang so sánh ghi từng phần (từ vựng, mẫu câu, slide, câu luyện, hình) giống hay khác mẫu.
- Dọn mã: xóa `lib/learning-history.ts` còn sót và 4 hàm không ai gọi, bỏ `export` của 56 hằng/hàm chỉ dùng trong file, `@aws-sdk/client-s3` thành devDependency. Không có file backup hay TODO bỏ dở. Xem [báo cáo](testing/cleanup-2026-11-11.md).
- Đề chính thức JLPT: nhập đề N5 (91 câu) và N4 (98 câu) của 公式問題集 第二集 (2018) đăng miễn phí trên jlpt.jp, làm bài nguồn của đề thi thử. Đáp án khớp 正答表, có ghi nguồn theo chính sách trang, không gắn tháng/năm vì sách không ghi kỳ thi. Rà soát khoảng 40 nguồn "đề tháng/năm" trên mạng: đều là bản chép lại không chính thức, không dùng ([báo cáo](testing/jlpt-official-sources-2026-11-11.md)).
- Thêm bộ đề chính thức 2012 (公式問題集): N5 89 câu, N4 97 câu, cùng cách làm như bộ 2018. Đề scan được đọc theo ảnh từng trang; đáp án khớp 正答表; số điện thoại trong lời nghe đọc từng chữ số.
- Câu hỏi có tiêu đề nhóm (もんだい), hình (tranh lựa chọn của câu nghe, tờ thông tin), chữ gạch chân `[[…]]` và dòng ghi nguồn. Lời nghe ở trang kết quả tách theo từng người nói. Trang kết quả có link bản ghi âm gốc trên jlpt.jp; phần nghe trong đề đọc lại nguyên văn script bằng giọng máy.
- Đề thi thử từ đề chính thức lấy đủ mọi câu theo thứ tự sách. Migration `20261111042428_jlpt_official_exams`: đề thi thử tới 100 câu, và mở ngay khi giao dù bài nguồn còn đóng, để học viên không xem trước câu hỏi. Script `npm run official:sql` nạp đề cho giáo viên và lớp.
- Thêm 40 câu nghe N5 theo bốn phần của đề thật (`content/listening/n5-viet-listening-mock-40.json`: 課題理解 12, ポイント理解 10, 発話表現 8, 即時応答 10), từ và mẫu câu Minna 1–25, mọi chữ Hán có furigana; gộp vào ngân hàng N5 (184 câu, 118 câu nghe). Người dùng duyệt không nghe; agent soát cả 40 câu (đáp án đều đúng), sửa furigana 出す và 10 lời thoại, sinh lại 10 file audio; tốc độ đọc 40 file đều nhau.
- Đề thi thử JLPT chỉ lấy câu nghe viết theo dạng đề (nhãn `jlpt:n5`, `jlpt:n4`) khi ngân hàng có đủ một phần nghe, và xếp theo thứ tự bốn phần như đề thật; câu nghe rồi gõ của bài hằng ngày không vào đề nữa.
- Production: áp migration xóa tài khoản và Web Push, thêm khóa VAPID, deploy `31f13dd`; người dùng đã duyệt 40 câu nghe N4 mới.

### 10/11/2026

- Nhắc học bằng thông báo trình duyệt: trang Cài đặt › Nhắc học có mục bật thông báo trên từng thiết bị (Gửi thử, Tắt); job 20:00 gửi một thông báo khi có bài cần làm hoặc thẻ cần ôn, chạy cả khi chưa có email; cài được Reng lên màn hình chính (bắt buộc với iPhone). Cần khóa VAPID trên Vercel và migration `20261110112415_web_push`. Xem [thông báo](08-notifications.md#web-push).
- Học viên tự xóa tài khoản ở trang Tài khoản (gõ XÓA để xác nhận): xóa họ tên, email, đăng nhập, nhắc học; bài đã nộp và lịch sử học ở lại trong thống kê lớp dưới tên "Học viên đã xóa". Tài khoản giáo viên và quản trị viên vẫn cần quản trị viên xử lý. Cần áp migration `20261110111047_learner_account_deletion`. Xem [thiết kế](basic-design/teaching-service.md#học-viên-tự-xóa-tài-khoản--10112026).
- Thi thử JLPT có giờ gợi ý từng phần như đề thật (N4 25/55/35 phút, N5 20/40/30 phút): dưới đồng hồ hiện phần đang đến giờ làm, thời gian còn lại của phần và nút Đến câu … để sang phần sau. Chỉ gợi ý, không khóa phần đã qua. Xem [thiết kế](detail-design/phase-3.md#thi-thử-jlpt--09112026).
- Thêm 40 câu nghe N4 theo bốn phần của đề thật (`content/listening/n4-viet-listening-mock-21-60.json`): người dẫn đọc câu hỏi tiếng Nhật; phần 発話表現 và 即時応答 đọc ba câu đáp trong audio, đề chỉ in 1, 2, 3. Gộp vào ngân hàng N4 (390 câu, 80 câu nghe). Chờ người dùng nghe duyệt trước khi push và nạp lên production. Xem [hướng dẫn nội dung](content-authoring.md#nguồn-đề-jlpt-và-câu-tự-biên-soạn).
- Thi thử JLPT nghe một lần như đề thật: mỗi câu nghe trong đề thi thử chỉ phát một lần, không dừng, lùi hay nghe chậm; trang đề, form giao đề và trang Hướng dẫn ghi rõ. Áp cho mọi đề thi thử, kể cả đề đã giao; bài luyện tập và bài hằng ngày không đổi. Xem [thiết kế](detail-design/phase-3.md#thi-thử-jlpt--09112026).
- Thi thử JLPT: chạy trọn luồng đề N4 trên bản local với ngân hàng mới (tạo đề bằng form, 70 câu theo ba phần, phát audio, nộp, kết quả và ước tính thang 180), không có lỗi console hay lỗi tải. Sửa bảng điểm theo phần trên điện thoại: tên phần nay xếp thành khối như các ô số, đường kẻ chạy hết dòng (áp dụng cho mọi bảng có tiêu đề dòng). Tạo đề "Thi thử JLPT N4 — 10/11" cho lớp Ôn JLPT N4 – Việt trên production theo yêu cầu người dùng.
- Bảo mật: giáo viên đăng nhập không còn ghi thẳng bảng `lessons` qua Data API (trước đây vượt được chốt chặn của web, ví dụ công khai bản sao bài được chia sẻ). Cần áp migration `20261110085351_lessons_server_writes_only` trên production; web không đổi nên áp trước hay sau deploy đều được. Test: `tests/lessons-server-writes-migration.test.ts`.
- Chuẩn bị JLPT 06/12: ngân hàng ôn N4 thêm 20 câu nghe đề mô phỏng và 6 câu JLPT tự biên soạn đã duyệt (350 câu, 40 câu nghe); ngân hàng N5 thêm 6 câu JLPT (144 câu). Đề thi thử lấy đủ số câu mỗi phần ở cả hai cấp (N4 25/25/20, N5 25/20/20). `npm run bank:sql` và trình soạn tự đăng ký audio của mọi bộ đề nghe đi kèm web. Cần chạy file SQL của hai ngân hàng trên production. Xem [hướng dẫn nội dung](content-authoring.md#quản-lý-và-nâng-cấp-bài-cho-lớp-nhậttrung).
- Làm đẹp giao diện trên PC: nút chọn giao diện thành ba nút biểu tượng; trang Tài khoản và Email nhắc học có tab chung, hai thẻ form cạnh nhau và lối tắt tới Tiến độ, Sổ lỗi; các trang một cột (đăng nhập, đăng ký, vào lớp, ôn tập, flashcard…) nằm giữa màn hình; Tạo bài mới có lưới bài mẫu và hai form soạn cạnh nhau; Bài được chia sẻ và Chia sẻ bài dùng bố cục rộng. Xem [báo cáo](testing/code-review-2026-11-10.md#làm-đẹp-giao-diện-trên-pc).
- Rà soát quy ước mã nguồn và tài liệu: ba script Python của đợt JLPT 09/11 viết lại bằng TypeScript (`npm run jlpt:drafts`, `npm run audit:jlpt-audio`) và bộ câu nháp nay được kiểm tra trong `npm run check`; tách trang lớp của giáo viên và bảng sửa lỗi hiển thị thành component theo từng phần; tách `app/globals.css` thành 18 file theo khu vực trong `app/styles/` (giao diện không đổi: so computed style 59.628 phần tử); [quy ước code](coding-standards.md) mô tả đủ cấu trúc thư mục, cách viết script, CSS, test và commit. Xem [báo cáo](testing/code-review-2026-11-10.md).
- Giao diện sáng và tối: ba nút **Giao diện** trên thanh đầu trang (Theo máy, Sáng, Tối), lưu trong trình duyệt; slide, Presenter và bản in giữ nền sáng. Gộp từ nhánh `feat/site-theme-light-dark-20261110`, sửa lỗi lint/kiểu và chữ slide không đọc được ở giao diện tối. Xem [thiết kế](detail-design/teaching-service.md#giao-diện-sáng-và-tối--10112026).
- Tài liệu nguồn đề JLPT N4/N5 (đợt 09/11): danh mục nguồn chính thức chỉ lưu link, chờ duyệt bản quyền; 6 câu N5 và 6 câu N4 tự biên soạn, đã duyệt tiếng Nhật ngày 10/11 (sửa 4 câu, thay 2 câu kanji vượt cấp N4); bộ 20 câu nghe thi thử N4 (`content/listening/n4-viet-listening-mock-20.json`) nay có audio hội thoại hai giọng (nữ Sakura, nam Haruto) sinh ngày 10/11; bộ đề nghe ghi giọng cho từng người nói trong `speakerVoices`. Xem [hướng dẫn nội dung](content-authoring.md#nguồn-đề-jlpt-và-câu-tự-biên-soạn).

### 09/11/2026

- Thi thử JLPT: giáo viên lớp tiếng Nhật tạo đề N5/N4 từ ngân hàng ôn của lớp theo ba phần như đề thật, mỗi học viên một lượt có đồng hồ (mặc định 90/115 phút) tự nộp khi hết giờ; kết quả có điểm từng phần, điểm ước tính thang 180 và đếm ngược tới kỳ thi 06/12/2026. Cần áp migration `20261109032029`. Xem [thiết kế](detail-design/phase-3.md#thi-thử-jlpt--09112026).
- Rà soát sau đợt merge 07/11: tên file migration nay khớp lịch sử production (`20261107044229_daily_practice_seventy`, điểm danh đổi thành `20261109024203`) để `npx supabase db push --linked` chạy được; form bài luyện hằng ngày có lựa chọn **Theo tỉ lệ của bài** và lưu form không còn tự đổi lớp sang 0 câu nghe; lưu vị trí slide không còn xóa dấu "Đã học xong"; CI chạy `npm run check` (có kiểm tra định dạng) cho PR và `main`. Xem [báo cáo](testing/review-2026-11-09.md).

### 07/11/2026

- Bài luyện hằng ngày và bài giao tối đa 70 câu (migration đã áp production); lớp chọn số câu nghe mỗi ngày (0–10 hoặc theo tỉ lệ của bài); ngân hàng ôn N4/N5 thêm câu nghe có audio; học viên mở lại slide ở vị trí đã xem. Xem [thiết kế](detail-design/teaching-service.md#số-câu-nghe-mỗi-ngày-bài-70-câu-và-mở-lại-slide--0711-và-09112026).

### 06/11/2026

- Rà soát giao diện, luồng và database: quyền, RLS và quan hệ dữ liệu đúng thiết kế; 38/38 và 34/34 kịch bản E2E đạt sau khi cập nhật 7 kịch bản theo giao diện mới; crawl 326 trang theo vai không có lỗi. Còn lại: quyền ghi thẳng bảng `lessons` cho phép lách kiểm tra chia sẻ lại, chưa có đường xóa dữ liệu học viên. Xem [báo cáo](testing/project-audit-2026-11-06.md).
- Giáo viên sao chép tin nhắn giao bài (tên bài, hạn nộp, link) để dán vào nhóm Zalo/Messenger của lớp. Xem [thiết kế](detail-design/phase-3.md#tin-nhắn-giao-bài-cho-nhóm-lớp--06112026).
- Điểm danh trong nhật ký buổi dạy và danh sách học viên hay vắng. Cần áp migration `20261109024203`. Xem [thiết kế](detail-design/teaching-service.md#điểm-danh-trong-nhật-ký-buổi-dạy--06112026).

### 05/11/2026

- Sửa lỗi hiển thị bài đã giao: giáo viên sửa đề, giải thích và furigana của câu đã giao (kể cả bài hằng ngày) mà không đổi đáp án, bài làm hay điểm; mỗi lần sửa được lưu lại. Cần áp migration `20261105044634`. Xem [thiết kế](detail-design/phase-3.md#sửa-lỗi-hiển-thị-bài-đã-giao--05112026).
- Furigana trong bài tập: đề, lựa chọn, đoạn văn, giải thích và lời nghe hiện cách đọc khi giáo viên viết `{漢字|かんじ}`, như trang đọc bài; xuất bản từ chối furigana làm lộ đáp án. Xem [thiết kế](detail-design/phase-3.md#furigana-trong-bài-tập--05112026).
- Rà soát tài liệu, mã nguồn và trải nghiệm (04–05/11/2026): mọi trang ghi ngày giờ một kiểu ("23:59 04/11/2026"), form giao bài dùng chữ "giao" thay cho "xuất bản", lượt bỏ dở của bài không cho nộp muộn được tự nộp khoảng 6:00 sau hạn (cần áp migration `20261105012503`), thêm [sổ tay vận hành](operations.md), viết lại [kiến trúc](02-architecture.md). Xem [báo cáo](testing/system-review-2026-11-05.md).

### 04/11/2026

- Trang lịch sử bài tập cũ từ Google Sheets (`/history`) đã gỡ ngày 04/11/2026: bài làm trên Reng xem ở trang Tiến độ (điểm theo tuần, sổ lỗi, tỉ lệ đúng theo dạng câu) và trang Luyện tập hằng ngày của lớp (`/classes/[id]/daily-practice`: điểm từng ngày với ô màu như Sheet cũ, bấm ngày để xem từng câu; giáo viên xem ở trang chi tiết học viên); link cũ chuyển về `/progress`. Bảng dữ liệu đã nhập vẫn giữ trong database. Xem [thiết kế cũ](basic-design/learning-history.md).
- Chuẩn hóa Kanji Nhật v1 (04/11/2026): migration `20261104063229` đã áp dụng trên cloud `reng`, sửa `kanji: null` thành bỏ trường trong nháp và snapshot, giữ ID/version lớp đang ghim, thêm ràng buộc chặn giá trị sai kiểu. Xem [thiết kế](detail-design/phase-4.md#chuẩn-hóa-kanji-v1) và [kiểm chứng](testing/phase-4.md).

### 03/11/2026

- Ôn N4 (03/11/2026): bộ **Tổng ôn N4 — Minna 1–50** trong repo có **304 câu, 10 dạng bài** và 80 từ vựng. Ngoài đọc kanji, biến đổi từ, ngữ pháp và đọc hiểu, nay thêm chọn cách đọc kanji, chọn chữ Hán, từ vựng theo ngữ cảnh, câu cùng nghĩa, điền trợ từ và sắp xếp câu (bấm mảnh theo thứ tự). Đoạn văn đọc hiểu nằm trong khung riêng, và các câu cùng đoạn đi liền nhau. Bài hằng ngày 40 câu đủ 10 dạng. Production vẫn dùng bản 200 câu cho đến khi chạy `npm run bank:sql` theo [hướng dẫn](testing/n4-review-bank.md#đa-dạng-dạng-bài--03112026). Bộ Minna 1–28 vẫn giữ riêng. Câu tự biên soạn, chưa sinh câu mới bằng AI; chưa có phần nghe.
- Sửa lỗi luồng học và dạy (03/11/2026): trang Tài khoản (đổi họ tên, mật khẩu), quên mật khẩu có lối vào bằng Google, thông báo câu luyện nghe rõ ràng, trình soạn hỏi lại trước khi rời trang chưa lưu, giáo viên xóa học viên khỏi lớp và học viên tự rời lớp, lịch học hằng tuần với "Buổi tới" cho học viên (migration `202611030002` đã chạy trên production), trình soạn có mục "Dùng bài trong lớp" và trang Giảng dạy có "Các bước bắt đầu dạy", học viên có mục "Hôm nay học gì" ở Lớp của tôi và trang chủ. Xem [lỗi còn lại và phần cần quyết định](testing/flow-fixes-2026-11-03.md).
- Kiểm tra bố cục bằng code (03/11/2026): `npm run audit:layout` mở các trang ở 360/768/1280px và báo chữ chồng hoặc dính nhau, hàng lệch, nút sát chữ, chữ bị cắt, tràn ngang và vùng bấm nhỏ; các chỗ nó tìm thấy đã được sửa. Xem [công cụ và kết quả](testing/layout-audit-2026-11-03.md).
- Đăng nhập bằng Google (03/11/2026): nút Google ở trang đăng nhập và hai trang đăng ký, quay lại đúng trang đang mở. Nút chỉ hiện khi `AUTH_GOOGLE_ENABLED=true` và nhà cung cấp Google đã bật trong Supabase Auth; production đã bật từ 03/11/2026. Xem [các bước bật](poc-setup.md#bật-đăng-nhập-bằng-google-03112026) và [kiểm tra](testing/google-sign-in-2026-11-03.md).
- Trang chung không gắn môn (03/11/2026): trang chủ, header, chân trang, metadata và ảnh chia sẻ giới thiệu Reng là nơi dạy và học online, không gắn tiếng Nhật; công cụ tự học tiếng Nhật nằm ở trang Tự học (`/self-study`), cùng môn tiếng Trung với bảng pinyin và luyện gõ pinyin (`/pinyin`). Xem [rà soát và phần còn gắn với ngôn ngữ](testing/platform-neutral-ui-2026-11-03.md).
- Công cụ giáo viên (03/11/2026): từ chối yêu cầu làm giáo viên, audio sinh sẵn cho bài tiếng Trung, trang không còn lỗi khi danh sách dài; chấp nhận đáp án tương đương đang chờ áp migration. Xem [báo cáo](testing/teacher-tools-2026-11-03.md).
- Soạn câu sắp xếp và đọc hiểu (03/11/2026): giáo viên thêm câu sắp xếp và câu có đoạn văn ngay trên trình soạn tiếng Nhật, tiếng Trung và câu kiểm tra riêng; sửa câu ngân hàng ôn không còn mất đoạn văn hay ngôn ngữ. Xem [báo cáo](testing/question-authoring-2026-11-03.md).
- Độ đúng dữ liệu học tập (03/11/2026): flashcard và thẻ ôn theo bản lớp ghim, ID mục đã xóa không bị cấp lại, hàng ôn không bị thẻ hỏng che, thử lại khi mất mạng giữ kết quả đã lưu, chuỗi ngày học đủ khi ôn nhiều. Xem [báo cáo](testing/data-correctness-2026-11-03.md).
- Bài tập dùng chung cho tiếng Nhật và tiếng Trung (03/11/2026): ô trả lời, phản hồi, nhãn phần và ngân hàng ôn theo ngôn ngữ của câu; lớp tiếng Trung có "Luyện chữ Hán" (pinyin nhận số thanh). Xem [rà soát](testing/exercise-languages-2026-11-03.md).

### 02/11/2026

- Rà soát độ dễ dùng 02/11/2026 (đi thử học viên/giáo viên lớp Nhật và Trung ở 1280px và 390px): header gọn theo vai, menu gập trên điện thoại, bài hôm nay lên đầu, làm bài dài có danh sách câu và phím Enter, kết quả mở câu sai, pinyin gõ số thanh (`ni3 hao3` → `nǐ hǎo`), sửa thẻ ngôn ngữ tiếng Trung, khối Buổi dạy online (Meet, trình chiếu tiếp đúng phiên bản lớp, ghi buổi dạy từ slide). Xem [báo cáo và đề xuất tiếp theo](testing/user-flow-review-2026-11-02.md).
- Giáo viên vừa dạy vừa học dùng một tài khoản: học trong **lớp tự học** của mình (chỉ mình là học viên, không có mã mời) và không tự vào lớp mình dạy; báo cáo lớp dạy không tính chủ lớp. Trang lớp có **nhật ký buổi dạy** (bài, slide dạy tới, ghi chú riêng, mở lại đúng slide), và bài tạo từ mẫu Minna có trang **cập nhật từ mẫu** mới nhất. Xem [Luồng 7](basic-design/teaching-service.md#luồng-7--vừa-dạy-vừa-học-lớp-tự-học-nhật-ký-buổi-dạy-và-cập-nhật-bài-mẫu-02112026) và [kiểm chứng](testing/teach-and-learn.md).

### 30/10/2026

- Rà soát trải nghiệm ngày 30/10/2026: trang chủ có lối vào lớp bằng mã, tự học và giảng dạy; menu giáo viên mở trực tiếp cả lớp đang học. Trang giao bài hướng dẫn tạo/xuất bản khi chưa có học liệu và chỉ cho chọn bài đã có phiên bản xuất bản. Xem [báo cáo bug UI, cải tiến và giới hạn kiểm chứng](testing/user-flow-review.md).
- Rà soát mã nguồn 30/10/2026: đã sửa lỗi mất câu trả lời khi mạng chập chờn, mất bài đang soạn khi lưu lỗi, chuyển hướng ra trang ngoài qua `next`, trang chủ học viên che bài hôm nay, form lưu bài vào lớp đổi thứ tự/giờ mở; thêm link mời vào lớp. Xem [lỗi đã sửa, còn mở và giới hạn kiểm chứng](testing/code-review-2026-10-30.md).
- Quản lý Nhật–Trung: đã bổ sung tìm/lọc bài theo ngôn ngữ và trạng thái, nhãn ngôn ngữ từng phiên bản, lối chọn công cụ soạn/nhập và mặc định câu kiểm tra theo lớp. Xem [kết quả và phần cần nghiệm thu](testing/teaching-management.md), [quy trình nâng cấp bài](content-authoring.md#quản-lý-và-nâng-cấp-bài-cho-lớp-nhậttrung).
