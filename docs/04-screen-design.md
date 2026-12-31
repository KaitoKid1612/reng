# Thiết kế màn hình

Danh sách S/T gồm các màn hình nền Nhật và màn hình lớp học dùng trong pilot. Các màn hình SV trong [BD dịch vụ](basic-design/teaching-service.md) mô tả luồng đăng ký giáo viên, tạo lớp, soạn theo mẫu, giao bài và theo dõi. Wizard soạn bài Việt–Trung năm bước đã có (`/teach/lessons/new`, `components/teaching/`); màn hình nhập scan vẫn là dự kiến, chưa có trong code.

Route mới dùng tiếng Anh. Hai URL đã phục vụ trước đây `/kana/luyen` và `/nguon-du-lieu` redirect 308 sang `/kana/practice` và `/sources`; query được giữ. Các màn hình chưa triển khai bên dưới dùng tên tiếng Anh làm baseline.

Mức basic design: liệt kê màn hình, nội dung chính, và luồng đi lại. Không vẽ chi tiết từng nút, vì code chính là detail design cho phần này.

## Danh sách màn hình

### Dành cho học viên

| Mã | Màn hình | Đường dẫn | Giai đoạn |
|---|---|---|---|
| S01 | Trang chủ | `/` | 1 |
| S02 | Bảng chữ cái | `/kana` | 1 |
| S03 | Luyện chữ cái | `/kana/practice` | 1 |
| S04 | Danh sách bài học | `/lessons` | 2 |
| S05 | Bài học, chế độ đọc | `/lessons/[id]` | 2 |
| S06 | Bài học, chế độ trình chiếu | `/lessons/[id]/slide` | 2 |
| S07 | Flashcard từ vựng | `/vocabulary/[lessonId]` | 3 |
| S08 | Ôn tập hằng ngày | `/review` | 3 |
| S09 | Tra cứu ngữ pháp | `/grammar` | 2 |
| S10 | Luyện chữ Hán và kanji theo bài | `/kanji/[lessonId]` | 5 |
| S11 | Làm bài tập; đề thi thử JLPT có nút Bắt đầu thi và đồng hồ theo lượt | `/assignments/[id]` | 3; thi thử 09/11/2026 |
| S12 | Kết quả bài tập; đề thi thử có điểm từng phần và ước tính thang 180 | `/assignments/[id]/results` | 3; thi thử 09/11/2026 |
| S13 | Sổ lỗi | `/mistakes` | 3 |
| S14 | Tiến độ của tôi | `/progress` | 3 |
| S15 | Luyện nghe theo bài | `/listening/[lessonId]` | 5 |
| S16 | Đề thi thử JLPT: giáo viên tạo đề ở T05 hoặc mở từ thư viện đề ở S28; học viên làm ở S11 và xem kết quả ở S12 | — (xem S28) | 09/11/2026 |
| S17 | Lớp của tôi | `/classes` | 3 |
| S18 | Lớp học: bài đã mở và bài tập | `/classes/[id]` | 3 |
| S19 | Luyện tập hằng ngày (điểm từng ngày) | `/classes/[id]/daily-practice` | 3 |
| S20 | Tự học miễn phí theo môn | `/self-study` | 03/11/2026 |
| S21 | Bảng pinyin tiếng Trung | `/pinyin` | 03/11/2026 |
| S21b | Từ vựng HSK 1 theo bài và trang luyện | `/hsk-vocab/1`, `/hsk-vocab/1/lessons/[lesson]`, `/hsk-vocab/1/practice?lesson=` | 31/12/2026 |
| S22 | Luyện gõ pinyin | `/pinyin/practice` | 03/11/2026 |
| S23 | Kanji N5/N4 theo nhóm: âm Hán Việt, âm On/Kun, từ ví dụ, mẹo nhớ, thẻ "Đã ra đề" | `/jlpt-kanji/[level]` (`n5`, `n4`) | 18/11/2026 |
| S24 | Luyện kanji N5/N4 theo nhóm (chọn cách đọc có bẫy âm biến, nhận mặt chữ có chữ dễ nhầm, đọc chữ, hiểu nghĩa) | `/jlpt-kanji/[level]/practice?group=` | 18/11/2026 |
| S25 | Đoán âm On từ âm Hán Việt: quy luật, tỉ lệ đúng, ngoại lệ; chữ cùng phần âm (30/11/2026) | `/jlpt-kanji/han-viet` | 18/11/2026 |
| S25b | Kanji N5/N4 theo bộ thủ: tên bộ Hán Việt, nghĩa, chữ cùng bộ, chữ N5 đã học (ở N4), luyện theo bộ | `/jlpt-kanji/[level]/radicals`, `/jlpt-kanji/[level]/practice?radical=` | 30/11/2026 |
| S26 | Từ vựng N4 theo chủ đề: nghĩa, âm Hán Việt, câu ví dụ kiểu đề, từ gần nghĩa | `/jlpt-vocab/n4` | 19/11/2026 |
| S28 | Luyện đề JLPT: đề đã mở của từng lớp kèm kết quả, thư viện đề của lớp mình làm chủ | `/exams` | 19/11/2026 |
| S27 | Luyện từ vựng N4 (điền từ vào câu, từ gần nghĩa, nghĩa) | `/jlpt-vocab/n4/practice?group=` | 19/11/2026 |
| S29 | Bản in đề JLPT khổ A4: đề chính thức và đề cố định của Reng, đáp án và lời giải ở cuối | `/exams/print/[examId]` | 23/11/2026 |
| S30 | Thi đấu cả lớp (học viên): vào phiên, trả lời theo giờ, xem bảng điểm | `/live/[id]` | 18/11/2026 |
| S31 | Đã xóa tài khoản: xác nhận sau khi học viên tự xóa | `/account-deleted` | 10/11/2026 |

### Dành cho giáo viên

| Mã | Màn hình | Đường dẫn | Giai đoạn |
|---|---|---|---|
| T01 | Bảng điều khiển | `/teach` | 3 |
| T02 | Danh sách lớp | `/teach/classes` | 3 |
| T03 | Theo dõi lớp | `/teach/classes/[id]` | 3 |
| T04 | Chi tiết một học viên | `/teach/classes/[id]/students/[uid]` | 3 |
| T05 | Giao bài tập; mục Thi thử JLPT tạo đề N5/N4 cho lớp tiếng Nhật | `/teach/classes/[id]/assign` | 3; thi thử 09/11/2026 |
| T06 | Soạn bài (tạo bài: `/teach/lessons/new`) | `/teach/lessons/[id]/edit` | 4 |
| T07 | Nhập từ vựng CSV | `/teach/import-csv` | 4 |
| T08 | Thi đấu cả lớp (giáo viên điều khiển ngay trên slide: tạo phiên, mã QR, chuyển câu, bảng điểm) | `/lessons/[id]/slide` + `/api/live/*` | 18/11/2026 |
| T09 | Cửa sổ Presenter: ghi chú, slide kế tiếp, đồng hồ | `/lessons/[id]/presenter` | 2 |
| T10 | Bắt đầu giảng dạy (kích hoạt hoặc gửi yêu cầu) | `/teach/start` | Dịch vụ |
| T11 | Chia sẻ bài: cấp/thu hồi quyền phiên bản, công khai | `/teach/lessons/[id]/sharing` | Dịch vụ |
| T12 | Bài được chia sẻ với tôi | `/teach/library` | Dịch vụ |
| T13 | Cập nhật từ bài mẫu | `/teach/lessons/[id]/starter` | 02/11/2026 |
| T14 | Câu hỏi của bài đã giao: xem và sửa lỗi hiển thị (đề, giải thích, furigana) | `/teach/assignments/[id]` | 05/11/2026 |

### Màn hình dùng chung

| Màn hình | Đường dẫn | Giai đoạn |
|---|---|---|
| Đăng nhập, đăng ký, xác nhận email | `/sign-in`, `/sign-up`, `/verify-email`, `/auth/confirm`; `/teach/sign-in` chuyển 308 sang `/sign-in?next=/teach` | 3 |
| Quên/đặt lại mật khẩu | `/forgot-password`, `/reset-password` | 3 |
| Vào lớp | `/join-class` | 3 |
| Nguồn dữ liệu | `/sources` | 1, cập nhật khi thêm nguồn |
| Email nhắc học (cài đặt thông báo) | `/settings/notifications` | 4; thêm push ở 6 |
| Tài khoản: họ tên, mật khẩu; tab chung với Email nhắc học (10/11/2026) | `/settings/account` | 03/11/2026 |
| Hướng dẫn sử dụng cho giáo viên, học viên, quản trị viên | `/guide` | Dịch vụ |
| Chính sách quyền riêng tư, Điều khoản sử dụng | `/privacy`, `/terms` | Dịch vụ |
| Giới thiệu cho giáo viên, đăng ký giáo viên | `/for-teachers`, `/sign-up/teacher` | Dịch vụ |
| Hủy nhận email (link một chạm trong thư) | `/unsubscribe/[token]` | 4 |
| Quản trị: tổng quan, giáo viên, nhật ký hoạt động | `/admin`, `/admin/teachers`, `/admin/activity` | Dịch vụ |

Giai đoạn 1–2 chưa có đăng ký công khai; người vận hành chuẩn bị tài khoản giảng viên và nhập bài bằng script. Giai đoạn 3 bổ sung xác thực học viên trước khi vào lớp/lưu kết quả. Trang chủ giai đoạn 1 chỉ giới thiệu và dẫn tới kana; thông tin thẻ đến hạn/bài tập chỉ xuất hiện từ giai đoạn 3. Từ 03/11/2026 trang chủ giới thiệu nền tảng dạy học online chung (từ 11/11/2026 phần giới thiệu chỉ cho khách; người đã đăng nhập thấy lời chào, Hôm nay học gì và thẻ Đi nhanh tới); S02, S03 và S09 thuộc môn Tiếng Nhật trong trang Tự học (`/self-study`, SV12 ở [BD dịch vụ](basic-design/teaching-service.md#màn-hình)).

## Chi tiết các màn hình chính

### S02 — Bảng chữ cái

Mục đích: học viên ba tuần đầu dùng màn hình này nhiều nhất.

Nội dung:
- Tab chuyển Hiragana / Katakana
- Bảng 5 cột theo hàng あ か さ た な は ま や ら わ
- Khối âm đục (が ざ だ ば) và âm nửa đục (ぱ) tách riêng
- Khối âm ghép (きゃ きゅ きょ...) tách riêng
- Bấm vào ô: phát âm, hiện romaji lớn; chỉ hiện nút xem thứ tự nét khi có asset, bổ sung ở giai đoạn 5

Lưu ý thiết kế: trên điện thoại bảng 5 cột vẫn phải đọc được. Dùng ô vuông co giãn, không để cuộn ngang.

### S05 — Bài học, chế độ đọc

Cuộn từ trên xuống, chia khối theo thứ tự: giới thiệu, từ vựng, ngữ pháp, ví dụ, ghi chú, bài tập.

Mỗi từ vựng có nút phát âm. Mỗi mẫu ngữ pháp hiện kèm phần "người Việt hay nhầm". Nút bật tắt furigana nằm cố định ở góc.

Cuối trang có nút chuyển sang chế độ trình chiếu và nút làm bài tập.

### S06 — Bài học, chế độ trình chiếu

Màn hình quan trọng nhất khi đứng lớp. Yêu cầu:

- Khung cố định 1280×720, dùng `transform: scale()` để vừa màn hình. Slide trên laptop và trên máy chiếu giống hệt nhau.
- Điều khiển: mũi tên trái phải, phím cách sang slide kế, `F` toàn màn hình, `Esc` xem lưới toàn bộ slide, vuốt trên điện thoại.
- Fragment: bấm mũi tên lộ dần từng phần. Dùng để hỏi học viên trước khi hiện đáp án.
- Chỉ số slide hiện ở góc, dạng `7 / 24`.
- Vị trí lưu vào hash URL: `/lessons/lesson-05/slide#7`.

Từ giai đoạn 2 có chế độ hai màn hình: nút mở cửa sổ thứ hai. Cửa sổ chiếu hiện slide, cửa sổ laptop hiện ghi chú, slide kế tiếp và đồng hồ. Đồng bộ bằng cơ chế presenter của reveal.js; chỉ bổ sung BroadcastChannel nếu kiểm chứng tích hợp cho thấy cần. Không đưa ghi chú vào payload của cửa sổ máy chiếu.

### S08 — Ôn tập hằng ngày

Vào là thấy ngay số thẻ cần ôn hôm nay, không phải chọn gì.

Mỗi thẻ: mặt trước hiện từ tiếng Nhật, bấm lật ra nghĩa và audio. Học viên tự đánh giá bốn mức theo FSRS: quên, khó, được, dễ.

Hết thẻ thì hiện tóm tắt phiên ôn và chuỗi ngày học liên tiếp. Mở trang khi không có thẻ đến hạn thì có nút Học chữ mới hoặc Flashcard của lớp, cùng các trò chơi (24/12/2026).

### S11 — Làm bài tập

Một câu một màn hình trên điện thoại, nhiều câu một trang trên máy tính.

Ô nhập Nhật dùng wanakana theo inputMode và tôn trọng IME; ô chữ Hán/pinyin nhận nguyên văn từ IME/Unicode, không chuyển romaji ra kana.

Chế độ luyện: chấm ngay sau mỗi câu, hiện giải thích. Chế độ kiểm tra: không chấm cho tới khi nộp hết.

Nút nộp cho phép câu trống, nhưng phải xác nhận số câu bỏ trống. Hiện trạng thái lưu draft, mất mạng, hết hạn và xung đột giữa hai tab theo `07`. Bài test chưa tới thời điểm phản hồi chỉ hiện xác nhận đã nộp.

### S15 — Luyện nghe

Player tối giản: nút phát, nút lùi 5 giây, nút chậm 0.75x. **Không có thanh tua** — có thanh tua là học viên mò đáp án.

Transcript nằm trong khối thu gọn, chỉ mở được sau khi đã trả lời.

Đếm số lần nghe hiện nhỏ ở góc, gửi kèm kết quả về server.

### T03 — Theo dõi lớp

Bốn ô thống kê ở trên: tỉ lệ nộp bài tuần này, điểm trung bình, số học viên đạt, số cần chú ý.

Tỉ lệ nộp bài tuần này chỉ tính bài đã đến hạn từ 0:00 thứ Hai (giờ Việt Nam) tới lúc xem. Mỗi cặp học viên–bài được giao là một lượt cần nộp. Bài chưa tới hạn không tính, nên tỉ lệ không bị kéo xuống giữa tuần. Ô này cũng ghi tổng số bài đã nộp (lượt mới nhất).

Danh sách bài đã giao có thanh điểm trung bình của lượt nộp mới nhất, cùng số học viên hiện tại đã nộp trên số học viên được giao bài đó.

Bảng học viên: tên, số bài nộp, điểm trung bình, số lần nghe lại trung bình, nhãn trạng thái.

Nhãn (cột Tình trạng) tính lại khi xem báo cáo và hằng ngày. Từ 26/11/2026 "Bỏ bài" ghi là "Lỡ 2 bài gần nhất" và "Yếu phần nghe" là "Cần luyện nghe", vì nhãn đi cả vào file CSV. Ưu tiên Lỡ 2 bài gần nhất → Chưa đạt → Cần luyện nghe → Đạt; chưa có bài nộp và chưa bỏ bài thì hiện “Chưa có dữ liệu”. Ngưỡng nhãn chung dùng classes.pass_score, điều kiện chi tiết tại `07`:


| Nhãn | Điều kiện |
|---|---|
| Chưa đạt | điểm trung bình dưới `classes.pass_score` |
| Cần luyện nghe | điểm chung đạt nhưng phần nghe dưới 60%, hoặc số lần nghe trung bình trên 3 |
| Lỡ 2 bài gần nhất | 2 bài liên tiếp quá hạn chưa nộp |
| Đạt | còn lại |

Dưới bảng: danh sách câu cả lớp sai nhiều nhất, lọc từ 50% trở lên. Đây là phần giảng viên mở ra trước mỗi buổi dạy.

Có nút xuất CSV.

### T06 — Soạn bài

Chia hai cột: bên trái form nhập, bên phải xem trước slide theo thời gian thực.

Form theo khối: thông tin bài, danh sách từ vựng, danh sách ngữ pháp, thứ tự slide, danh sách câu hỏi luyện. Câu kiểm tra riêng nhập ở màn hình giao bài T05; không đưa vào nội dung bài học công khai.

Thứ tự slide kéo thả được. Mỗi slide chọn loại rồi trỏ tới từ vựng hoặc ngữ pháp đã nhập ở trên.

Nút lưu nháp và nút xuất bản tách riêng. Xuất bản tạo phiên bản mới, không sửa lịch sử. Hiện lỗi tham chiếu thiếu, audio thiếu và xung đột revision ngay tại form. Bài chưa xuất bản thì học viên không thấy. Bài có lịch sử chỉ lưu trữ, không xóa cứng.

## Luồng chính

### T05 — Giao bài và chọn nội dung lớp

Giảng viên thêm bài mình sở hữu vào lớp, chọn phiên bản, thứ tự và available_at. Khi giao bài chọn practice/test, hạn nộp, cho phép nộp muộn, điểm đạt và lượt làm. practice chọn câu luyện từ phiên bản; test nhập câu riêng và chính sách trả kết quả. Có cảnh báo xác nhận trước xuất bản vì điều kiện và snapshot không sửa sau đó. Tính năng này có ở giai đoạn 3, độc lập với editor bài học đầy đủ ở giai đoạn 4.

### Học viên vào lớp lần đầu

```
Nhận mã lớp từ giảng viên
   -> Mở /join-class
   -> Nhập mã
   -> Đăng nhập hoặc tạo tài khoản
   -> Vào thẳng danh sách bài học của lớp
```

Không bắt điền hồ sơ dài. Tên và email là đủ.

### Giảng viên dạy một buổi

```
Mở /lessons/lesson-05/slide trên laptop
   -> Bấm mở cửa sổ trình chiếu, kéo sang máy chiếu
   -> Dạy, dùng mũi tên lộ dần đáp án
   -> Tới slide quiz, hỏi cả lớp và hiện đáp án luyện
   -> Từ giai đoạn 3: giao bài và xem kết quả lớp
   -> Từ giai đoạn 6: thêm QR để học viên vào bài nhanh
```

### Học viên tự học ở nhà

```
Mở trang chủ
   -> Thấy "12 thẻ cần ôn hôm nay" và "bài tập bài 5 còn 1 ngày"
   -> Ôn thẻ
   -> Làm bài tập
   -> Câu sai tự rơi vào sổ lỗi, hẹn lịch ôn lại
```

## Quy ước giao diện

- Theo `12-ui-design.md`: tiếng Việt dùng Be Vietnam Pro; tiếng Nhật nội dung dùng Noto Sans JP; mẫu chữ kana/kanji để tập viết dùng Klee One
- Cỡ chữ Nhật mục tiêu trên slide 72px, nội dung đọc 22px; không nhỏ hơn 48px trên khung slide và 20px trên trang đọc. Kiểm tra thực tế với nội dung dài nhất
- Furigana dùng thẻ `<ruby>` gốc của HTML
- Màu dùng để mang thông tin, không dùng để trang trí: đỏ là sai, xanh là đúng, vàng là cần chú ý
- Mọi thao tác quan trọng phải bấm được bằng bàn phím, vì giảng viên đứng lớp không rảnh tay rê chuột

## Màn hình dịch vụ nhiều giáo viên — đang triển khai

[BD dịch vụ](basic-design/teaching-service.md) bổ sung SV01–SV06: đăng ký giáo viên, cấu hình lớp có sức chứa/link Meet/ngôn ngữ, thư viện cá nhân/được chia sẻ, cấp/thu hồi quyền version và upload/duyệt bài scan. Trang lớp học sinh hiển thị link Meet và học liệu đã mở theo quyền, không hiển thị notes riêng. Đã có: `/sign-up/teacher`, `/teach/start`, form cài đặt lớp (sức chứa, ngôn ngữ, Meet) và link Meet trên trang lớp học viên. Đã có thư viện bài được chia sẻ `/teach/library` (xem, trình chiếu, sao chép nếu có quyền) và trang chia sẻ `/teach/lessons/[id]/sharing` (chọn phiên bản, email người nhận, quyền, thu hồi); trang Giảng dạy có nút Chia sẻ và Tạo bản sao cho từng bài. Upload scan vẫn là route đề xuất.

Luồng mới: giáo viên đăng ký → xác minh → tạo lớp 10 chỗ → học sinh join → giáo viên mở slide và share tab qua Meet → giao bài → theo dõi/nhắc. Giáo viên nhận slide phải có quyền copy để tạo bài riêng trước khi gắn lớp mình. Ô tiếng Trung dùng IME/Unicode, không gắn wanakana; Nhật giữ quy tắc hiện tại. Review scan có trang nguồn bên cạnh câu tương tác, duyệt đáp án trước xuất bản.

## SV08–SV09 — Quản trị và trang giới thiệu

`/admin` (tổng quan số giáo viên theo trạng thái, học viên đang trong lớp, lớp, bài, bài nộp 7 ngày; cài đặt duyệt giáo viên mới), `/admin/teachers` (duyệt, tạm dừng, mở lại, hạn thuê, ghi chú, nhãn "Quá hạn thuê") và `/admin/activity` (100 thao tác gần nhất). Header hiện link "Quản trị" cho tài khoản quản trị. `/for-teachers` là trang công khai giới thiệu dịch vụ cho giáo viên tiếng Trung, có nút đăng ký; header có link "Cho giáo viên" cho khách chưa đăng nhập (từ 02/11/2026 tài khoản đã đăng nhập thấy Giảng dạy/Lớp của tôi thay vào đó), trang chủ có mục "Bạn là giáo viên tiếng Trung?". Các trang trên kiểm tra không tràn ngang ở 360px.

## SV07 — Soạn bài theo mẫu

Đã có bản local: `/teach/lessons/new` có form chọn mẫu (bên dưới vẫn giữ form editor chi tiết cho bài tiếng Nhật), `/teach/lessons/[id]/edit` tự mở wizard với bài schema v2. Trên mobile phần xem trước nằm dưới danh sách slide. Giao lớp vẫn làm ở trang lớp. Luồng 5 bước: chọn mẫu/mục tiêu → bảng nội dung → dựng slide → câu luyện → xem trước/xuất bản/giao lớp. Giáo viên không cần nhập mã bài hoặc thao tác JSON trong luồng cơ bản. Luôn có lưu nháp, quay lại và chỉnh slide chi tiết; dữ liệu chưa đủ vẫn lưu được, lỗi xuất bản dẫn tới đúng dòng/câu.

Bảng Việt–Trung gồm chữ Hán/pinyin/nghĩa Việt/ví dụ, hỗ trợ dán Excel. Desktop có preview cạnh nội dung, mobile chuyển vùng nhìn mà không mất sửa. Bài đầu bỏ phần ôn cũ được; mẫu chỉ gợi ý trình tự từ dễ đến khó, không ép giáo viên theo giáo trình cố định. Dựng lại/chuyển mẫu phải xem thay đổi trước khi xác nhận, giữ sửa tay mặc định. Chi tiết [biên soạn](content-authoring.md), [BD](basic-design/teaching-service.md), [DD](detail-design/teaching-service.md).
