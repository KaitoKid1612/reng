# Thiết kế UI

## Phạm vi

Giao diện quản lý và hướng dẫn dùng tiếng Việt. Pilot ưu tiên nội dung tiếng Nhật theo Minna no Nihongo và duy trì trình soạn Việt–Trung. Màu/token có sẵn được tái sử dụng. Font Trung (`[lang="zh-Hans"]`, `[lang="zh-Hant"]` trong `app/styles/base.css`) và trình soạn 5 bước đã có; nhập scan còn dự kiến. Không dùng hình ảnh hoặc nhãn tiếng Nhật làm mặc định cho mọi lớp.

Từ 03/11/2026, trang chủ, header, chân trang, metadata và ảnh chia sẻ giới thiệu Reng là nơi dạy và học online, không nêu môn nào. Công cụ của một môn nằm ở trang của môn đó (Tự học → Tiếng Nhật), có thanh chuyển giữa các công cụ cùng môn. Hình minh họa chung không dùng chữ của một ngôn ngữ đang học.

## Luồng chính của giáo viên

Trang giáo viên ưu tiên việc cần làm: tiếp tục bài nháp, soạn bài mới, lớp sắp dạy và bài cần theo dõi. Luồng **Chọn mẫu → Nhập nội dung → Dựng slide → Thêm bài tập → Xem trước/giao lớp** dùng nhãn tiếng Việt; phần kỹ thuật nằm ngoài thao tác thường ngày.

Mỗi bước có quay lại/tiếp tục/lưu nháp, báo dữ liệu đã lưu hay còn chưa đồng bộ. Không khóa lưu nháp vì bài chưa đủ trường xuất bản. Nút hành động chính diễn tả kết quả: “Dựng slide”, “Lưu nháp”, “Xuất bản”, “Giao cho lớp”. Không gộp các thao tác này thành nút hoàn tất không rõ nghĩa.

Desktop xem nội dung cạnh preview; mobile 360px đổi vùng nội dung/preview mà giữ dữ liệu, không thu nhỏ cả editor thành một màn hình không đọc được. Có thao tác bàn phím/nút đổi thứ tự thay kéo thả. Xung đột hai tab không tự ghi đè, cho xem dữ liệu hiện có và chọn cách tiếp tục.

## Bảng nhập Việt–Trung

Cột chính: chữ Hán, pinyin, nghĩa Việt, ví dụ tùy chọn. Thêm dòng/dán bảng Excel; trước import hiển thị lỗi từng ô/dòng và mục trùng. Không dùng jp/romaji làm nhãn UI Trung. Ví dụ, thông tin nâng cao và ghi chú giáo viên có thể mở thêm; không bắt người mới học toàn bộ schema.

Chữ Hán/pinyin/nghĩa là các trường riêng, không đoán pinyin đã đúng vì máy tự sinh. Mẫu bài nhập môn có một mục tiêu nhỏ và hướng dẫn ngắn; có thể bỏ phần ôn cũ ở bài đầu. Nội dung mẫu ghi trạng thái đã/chưa chuyên môn duyệt.

## Font và ngôn ngữ

| Nội dung | Quyết định thiết kế |
|---|---|
| UI/nghĩa/hướng dẫn Việt | Be Vietnam Pro, đủ dấu Việt, line-height văn bản tối thiểu 1.6, không letter-spacing âm |
| Chữ Trung | Font CJK đúng locale giản/phồn, self-host sau khi xác minh font/giấy phép và test nét chữ; chưa chốt font cụ thể |
| Pinyin | Font Latin có đủ dấu thanh, không cắt dấu ở line-height nhỏ; hiển thị riêng dưới/cạnh chữ Hán |
| Nhật hiện có | Noto Sans JP cho câu và văn bản tiếng Nhật; Klee One (nét kiểu sách giáo khoa) cho chữ đem ra học: mẫu kana, thẻ kanji, đề luyện kanji, biểu tượng công cụ tự học tiếng Nhật; không tự dùng font Nhật làm chuẩn chữ Trung. Từ 21/12/2026 Klee One chỉ nạp ở các component vẽ nó (kana, thẻ và bài luyện kanji, trang Tự học), không ở `app/layout.tsx`: 124 khai báo `@font-face` của nó là 34 KB CSS nén mà trang khác không dùng. Be Vietnam Pro và Noto Sans JP nạp chung một stylesheet `app/fonts.css`, để hai weight Noto Sans JP (cùng danh sách `unicode-range`) nén chung |

Gắn lang đúng cho từng vùng, hỗ trợ IME và composition. Font lớp nào chỉ tải khi cần; không tải toàn bộ font mọi ngôn ngữ ở mọi route. Chữ luyện viết cần giáo viên duyệt mẫu riêng; MVP không có chấm nét viết.

## Cỡ chữ và bố cục

| Vai trò | Mục tiêu thiết kế |
|---|---|
| Chữ Hán chính trên slide | 72 px trên khung 1280×720; nội dung dài chia slide, không tự cắt ý |
| Pinyin/nghĩa trên slide | 28–32 px, dễ đọc khi share tab/máy chiếu |
| Slide trên điện thoại cầm dọc (≤700px) | Từ 16/12/2026 khung rộng 780px, cao theo màn (1080–1800px) thay cho 1280×720 thu nhỏ; ví dụ, đáp án, cặp nối xếp một cột; câu Nhật ví dụ 46px, nghĩa và giải thích 32px, nút 88px, nút Nghe của hội thoại chỉ còn biểu tượng. Slide dài hơn màn (bảng phân biệt mẫu, hội thoại 7 lượt) không thu nhỏ quá 0,92 mà cuộn trong slide, có dòng "Kéo lên để xem tiếp ↓" tới khi hết; vuốt ngang vẫn chuyển slide. Đo bài N3 1, 5, 9, 13, 16 ở 390×844: chữ nhỏ nhất khoảng 13px trên màn |
| Slide trên điện thoại xoay ngang (cao ≤520px) | Khung giữ rộng 1280px, cao theo dải màn; slide dài cuộn như trên. Đo ở 844×390: chữ Nhật khoảng 26px, nghĩa khoảng 15px (trước đó khoảng 10px). Thanh công cụ trên điện thoại một dòng: Toàn màn hình thành biểu tượng (ẩn khi trình duyệt không hỗ trợ, như iPhone), Presenter thành biểu tượng (từ 28/12/2026), PDF chỉ hiện trên máy tính |
| Danh sách từ ở trang đọc trên điện thoại (≤600px) | Mỗi từ hai dòng: chữ, cách đọc, romaji; rồi nghĩa; nút Nghe chỉ còn biểu tượng 44px. Bài N3-1 trên 390px: trang từ 38.649px còn 29.719px |
| Chữ Hán ở reader | 22 px trở lên; pinyin/nghĩa có thứ bậc rõ |
| UI thường | 16–17 px, nhãn phụ ít nhất 14 px; focus không che chữ/dấu |
| Tiêu đề trang/mục | 32/24 px theo token nền, điều chỉnh responsive |

Thông số là mục tiêu cần kiểm chứng với nội dung dài, không phải kết quả đo. Bảng kana Nhật giữ quy tắc riêng. Không áp quy tắc “mọi chữ Nhật luôn lớn hơn 20%” cho tất cả môn; ưu tiên khả năng đọc và đúng nội dung.

## Thương hiệu Reng và logo

Tên **Reng** là tiếng chuông vào lớp. Logo là chiếc chuông tay trường học đang reng (thân nghiêng, lưỡi chuông văng sang bên) trên tấm bảng bo góc: bảng màu chàm `#2B4C7E` (token `--primary`), chuông đồng thau `#E3A83E` (token `--brand-bell`), cán chuông màu giấy `#FAF8F3` (token `--background`). Chữ "Reng" dùng Be Vietnam Pro đậm, giãn chữ −0.015em, đặt bên phải logo.

| Tệp | Dùng cho |
|---|---|
| `components/brand-mark.tsx` | Logo trong giao diện, màu lấy từ token CSS |
| `app/icon.svg` | Favicon (hex cố định vì tệp đứng riêng) |
| `app/apple-icon.png` | Icon 180×180 khi lưu ra màn hình iPhone, nền đầy không bo góc |
| `app/opengraph-image.png`, `app/twitter-image.png` | Ảnh chia sẻ 1200×630 có logo, tên và câu giới thiệu |

Quy tắc dùng: kích thước nhỏ nhất 16px; chừa khoảng trống quanh logo ít nhất 1/4 chiều rộng; không thêm gradient, đổ bóng, phát sáng hay biến dạng; không đổi màu ngoài ba token trên. Logo không dùng chữ Nhật "ます" của tên cũ.

## Ô tập viết — nét nhận diện (18/11/2026)

Phương án duyệt ngày 18/11/2026, lập theo skill `frontend-design`: Reng giữ bảng màu và font của logo, chỉ thêm **một** điểm nhấn gắn với việc học chữ Nhật. Điểm nhấn đó là ô tập viết: ô vuông viền `--grid` có chữ thập đứt (`.writing-square` trong `app/styles/components.css`), như vở 漢字練習帳 của Nhật hay vở ô li của học sinh Việt.

- Mọi chữ Nhật đem ra để học nằm trong một ô: bảng và bài luyện kana, thẻ kanji N5/N4 (88 px), đề luyện kanji (mỗi chữ một ô, các ô chung viền như trang 原稿用紙, 56–104 px theo màn hình), biểu tượng công cụ ở trang Tự học (64 px), ba bước ở trang chủ, bốn bước bắt đầu ở trang Cho giáo viên. Chữ trong ô dùng Klee One để người học thấy nét chuẩn khi chép tay. Chữ Trung trong ô giữ font giản/phồn thể.
- Đề luyện chia ô chỉ để nhìn (`aria-hidden`); trình đọc màn hình đọc cả từ trong một vùng ẩn (`data-testid="kanji-prompt"`).
- Không thêm điểm nhấn thứ hai. Đã cân nhắc và không làm: con dấu はなまる khi trả lời đúng (vòng đỏ lẫn với màu sai), đổi nền kem (gắn với logo, và theme không đổi chỉ để khác mẫu công cụ sinh UI), thay mọi card bằng danh sách kẻ dòng.
- Đã bỏ các chi tiết khuôn mẫu: dòng chữ nhỏ trên tiêu đề trang chủ và trang giáo viên (lặp ý tiêu đề); ô biểu tượng xanh bo góc và hiệu ứng nảy/xoay khi rê chuột ở card Tự học.
- Ghi chú "dễ nhầm" của thẻ kanji tả nét theo cả Klee One và Noto Sans JP, vì chữ to dùng Klee One mà câu ví dụ dùng Noto.

## Trang công khai (26/11/2026)

- Trang chủ, Cho giáo viên và Tự học trải cùng bề rộng với header, lề trái thẳng logo; đoạn văn dài vẫn giữ khoảng 68–72 ký tự một dòng.
- Hero của Cho giáo viên theo bố cục trang chủ: chữ bên trái, thẻ "Bắt đầu trong bốn bước" bên phải với số trong ô tập viết (dưới 900px xếp dưới chữ). Trước đây bốn bước là danh sách mất số thứ tự (preflight bỏ dấu đầu dòng).
- Lưới tính năng của Cho giáo viên: 3 cột cho 6 mục, câu hỏi thường gặp 2 cột trên PC.
- "Bạn muốn bắt đầu từ đâu?" ở trang chủ: ba cột chung hàng (subgrid) nên các nút bắt đầu cùng một dòng; link chữ cạnh nút cùng cỡ chữ với nút.
- Năm công cụ tiếng Nhật ở Tự học nằm trên một hàng ở PC, không để thẻ thứ năm đứng riêng.
- Trang 404: hai lối ra là nút; các đoạn liên tiếp trong `.prose-page` cách nhau 12px.

## Làm mới giao diện (22/12/2026)

- Trang chủ có khối giới thiệu xanh chàm, tiêu đề và nút vào lớp màu chuông vàng. Thẻ ba bước học nằm cạnh lời giới thiệu trên máy tính, xuống một cột từ 900px trở xuống. Trên điện thoại hai nút chính rộng bằng nhau.
- Ba lối vào lớp, giảng dạy và tự học là các thẻ nền mặt giấy, có biểu tượng theo chức năng. Trên máy tính giữ các hàng nút thẳng nhau, từ 900px xếp một cột.
- Thanh điều hướng gọn hơn, mục hiện tại có nền màu nhạt và chữ đậm. Nút đăng nhập có nền màu chủ đạo; menu điện thoại và thanh điều hướng nhanh giữ hành vi hiện có.
- Thẻ biểu mẫu, thống kê, liên kết, chuyên cần và Đi tới dùng bán kính bo góc và bóng nhẹ chung theo theme. Màu thương hiệu, ô tập viết, dấu chuyên cần và font học ngoại ngữ được giữ nguyên.

## Giữ hứng học và lối đi tiếp (24/12/2026)

Mục tiêu: mỗi màn hình kết thúc bằng một việc nên làm tiếp, và người học thấy mình tiến bộ. [Kiểm tra](testing/learner-experience-2026-12-24.md).

- **Ba nhịp tiến bộ**: hôm nay là vòng mục tiêu, tuần này là dấu hoa đỏ, lâu dài là huy chương. Không có điểm kinh nghiệm hay cấp độ. Huy chương đếm việc đã làm nên nghỉ học không bị mất.
- **Mục tiêu hôm nay** (`lib/daily-goal.ts`): 10, 20, 40 hoặc 60 câu, mặc định 20, lưu trong trình duyệt. Tính câu trong bài đã nộp, thẻ đã ôn và câu tự luyện.
- **Huy chương** (`lib/achievements.ts`): sáu loại, mỗi loại bốn bậc Đồng, Bạc, Vàng, Kim cương; màu là token `--medal-1` đến `--medal-4`.
- **Khung `DayPanel`** (`components/ui/day-panel.tsx`) thay cho danh sách rỗng: hình, ý nghĩa, nút đi tiếp. Dùng ở ngày đã xong việc, Ôn tập hết thẻ, ngày trống của giáo viên và khi không tải được. Dấu hoa đỏ chỉ hiện khi hôm nay đã học; chưa học thì hiện biểu tượng lịch hoặc tách cà phê.
- **Hết việc thì mời học chữ mới**: nút dẫn tới lượt học kanji của cấp đang chọn. Học viên chỉ học tiếng Trung được dẫn về bài và flashcard của lớp.
- **Mất mạng**: việc hôm nay và tài khoản được đọc lại một lần sau 1 giây. Vẫn hỏng thì trang nói rõ là chưa tải được, có nút **Thử lại**, và tự hỏi lại khi có mạng; không hiện như một ngày không có bài.
- **Kết quả đề thi thử**: nói còn thiếu bao nhiêu điểm tổng và điểm phần nào để đỗ; mỗi phần có thanh tỉ lệ đúng dài bằng nhau để so.
- **Tự học và trang chủ của khách**: Tự học có điểm bắt đầu và Kanji hôm nay; mọi trò chơi kanji theo một cấp chung của trình duyệt (`use-study-level.ts`). Trang chủ của khách có ô nhập mã lớp và một buổi học bằng hình, chữ giữ trung lập về môn học.
- **Thẻ có một link**: link đặt tên cho thẻ, vùng bấm phủ cả thẻ.
- **Tài khoản trên header** là chữ cái đầu của tên; menu điện thoại hiện thêm chữ Tài khoản.

## Danh sách lớp, bài và danh mục (23/12/2026)

Một kiểu dòng cho mọi danh sách, khai báo ở `app/styles/lists.css` ([kiểm tra](testing/lists-2026-12-23.md)):

- **Khung**: danh sách (`.item-list`), lộ trình khóa học và bảng (`.data-table`) nằm trên một tấm nền mặt giấy bo góc 12px. Trong một thẻ khác thì bỏ khung riêng.
- **Dòng**: tên đậm 17px màu chữ thường, dòng phụ 14px nối bằng " · ", việc làm được ở bên phải. Lớp của giáo viên dùng chung `TeacherClassRow` ở Giảng dạy và Lớp học.
- **Nút trong dòng**: nhiều lối vào một bài là các nút nhỏ viền nhạt cùng cỡ, không để link trần cạnh nút. Việc gỡ, xóa là chữ xám. Lưới bài mẫu dùng nút viền.
- **Trạng thái** là nhãn bo tròn nền nhạt, không viền, để không lẫn với nút.
- **Điện thoại**: trạng thái bên trái, nút bên phải trên một hàng; dòng chỉ có trạng thái hoặc số đếm giữ một hàng ngang.
- **Danh mục chủ đề** (kanji, từ vựng) trên máy tính là lưới cột đều, số lượng thẳng hàng bên phải; điện thoại vẫn là một dòng trượt ngang.
- Menu máy tính của học viên có thêm **Tiến độ**; Sổ lỗi thuộc mục Ôn tập, như thanh dưới đáy.
- **Đồng hồ JLPT** từ 1200px nằm cùng hàng với menu, dòng chữ dưới tên Reng ẩn đi để đủ chỗ. Menu quá dài (giáo viên kiêm quản trị) thì đồng hồ xuống hàng riêng, sát phải.
- **Mốc chuyên cần** ở Tiến độ cách thẻ 24px, từ 1200px xếp một hàng.

## Trang chính giữ người học (17/12/2026)

Mục tiêu: mở app là biết ngay làm gì, và có lý do quay lại ngày mai.

- **Dấu hoa đỏ** (`components/ui/study-stamp.tsx`) theo 花丸 giáo viên Nhật vẽ lên bài làm tốt. Đây là chi tiết trang trí duy nhất được nổi bật. Màu `--stamp` chỉ dùng cho dấu này: một dấu cho mỗi ngày có học và một dấu ở kết quả đạt. Không dùng làm hình nền hay biểu tượng thường.
- **Thẻ chuyên cần** (`StreakCard`): bảy ô thứ Hai đến Chủ nhật, ngày đã học có dấu, hôm nay viền đứt. Một câu nói việc cần làm để có dấu. Chuỗi bằng 0 thì không ghi "0 ngày".
- **Một việc chính**: việc đầu tiên của Hôm nay học gì là khối màu `--feature` với nút màu chuông `--brand-bell`; mỗi trang chỉ có một khối như vậy. Việc còn lại là dòng gọn bên dưới. Trang chủ của giáo viên không có khối này cho phần học.
- **Hết việc** thì hiện khung `DayPanel` với hai nút, không để trống; dấu lớn chỉ khi hôm nay đã học (24/12/2026). Chưa có lớp thì mời nhập mã lớp.
- **Hôm nay học gì chỉ ở trang chủ** (21/12/2026): trang chủ hiện 4 việc đầu, nút **Xem thêm N việc** mở phần còn lại ngay tại chỗ; học viên đăng nhập xong về trang chủ. Lớp của tôi không lặp khối này mà là các lớp và mọi bài tập đang chờ (**Bài tập cần làm**, bài đầu có nút chính).
- **Thứ tự trên một cột** (dưới 901px, 21/12/2026): lời chào, Hôm nay học gì, rồi mới đến thẻ chuyên cần và Đi tới, để nút của việc chính nằm trong màn hình đầu ở 390 × 844. Lời chào cỡ 32px (22px trên điện thoại) vì tên đầy đủ thường có năm chữ.
- **Thanh dưới đáy trên điện thoại** (`components/bottom-nav.tsx`, dưới 601px, khi đã đăng nhập): năm mục dùng hằng ngày. Mục đang mở có chữ màu chính và một vạch thẳng ở mép trên, không dùng ô nền bo góc của menu máy tính (25/12/2026). Ẩn ở trang làm bài, luyện tập, trình chiếu, thi đấu, soạn bài và bản in vì các trang đó có nút riêng ở đáy.
- **Chuyển động**: chỉ dấu ở trang kết quả đóng xuống một lần; tắt khi người dùng chọn giảm chuyển động.
- **Hộp thoại** (`Dialog`) cho một việc ngắn trên một dòng của danh sách, thay cho form mở bung làm danh sách nhảy. **Toast** báo kết quả khi dòng đó đã đổi hoặc biến mất; có cách hoàn tác thì để ngay trong toast. Nút xóa dùng `danger-ghost`, nút xác nhận xóa dùng `danger`.

## Dùng bằng ngón tay (17/12/2026)

- Nút và liên kết đứng riêng cao ít nhất 40px trên điện thoại (`app/styles/shell.css`); liên kết nằm trong câu văn không tính.
- Việc chính của màn hình phải thấy được ở 390 × 664, phần iPhone còn lại giữa hai thanh của trình duyệt. Nút của flashcard (`.flashcard-actions`) và học kanji dính mép dưới; thẻ vừa lật bị che thì tự cuộn lên. Bấm **Bắt đầu làm bài** thì câu đầu tiên tự lên màn hình (`attempt-started.ts`); mở lại bài đang làm thì giữ nguyên vị trí.
- Thanh dưới đáy có tối đa năm mục. Quản trị viên có mục **Quản trị** thay cho Tiến độ (học viên) hoặc Tự học (giáo viên); mục bị thay vẫn ở Đi tới trên trang chủ (`listBottomNavItems`).
- Hàng công cụ tự học là một dòng trượt ngang trên điện thoại.
- Furigana không nhỏ hơn 11px; slide giữ tỉ lệ một nửa vì cả slide co giãn cùng nhau.
- Trang trống luôn nói khi nào có nội dung và đưa một nút đi tiếp (`.empty-state`).
- Không trang nào được rộng hơn màn hình từ 320px.
- Khối chữ có furigana trực tiếp bên trong giãn dòng 2,1 (`app/styles/base.css`, trọng số 0 nên thành phần tự đặt line-height vẫn giữ), để chữ đọc không đè dòng trên; slide không áp dụng (21/12/2026).
- Nút trong một dòng danh sách (`.item-list > li > .button`) không co lại: chữ mô tả bên trái xuống dòng trước, nút không bị bẻ đôi.
- Hàng nút cạnh tiêu đề trang (`.page-heading > .button-row`) nằm một hàng, căn phải, tối đa nửa chiều ngang; trên điện thoại xuống dưới tiêu đề, căn trái.
- Liên kết phụ của trang (Hướng dẫn, Tài khoản, Đăng xuất, Cài đặt nhắc học) gom vào một hàng `.page-more-links` cuối trang, có đường kẻ phân cách, tách khỏi nút của chính trang đó.

## Trang dài, nhiều chữ (26/11/2026, 17/12/2026)

Quy tắc từ 17/12/2026, áp dụng cho trang mới và trang sửa lại:

- **Một trang nhiều việc thì chia tab** (`components/ui/page-tabs.tsx`): thanh tab dính trên cùng (trên điện thoại thì trôi theo trang, vì đã có menu dưới đáy; từ 28/12/2026), mỗi lần một phần. Tab đang chọn nằm trong địa chỉ (`#bai-da-giao`); link tới một tiêu đề bên trong (`#class-schedule`) tự mở tab và khối gập chứa nó. Mọi phần vẫn render sẵn, nên form điền dở không mất khi đổi tab. Link trong trang phải là `<a href="#…">`, không dùng `<Link>` (không phát `hashchange`).
- **Thanh tab dài hơn màn hình** có bóng mờ ở mép còn tab bị che; máy dùng chuột có thêm thanh cuộn mảnh (28/12/2026, `app/styles/page-parts.css`).
- **Danh sách dài thì chia trang và có ô tìm** (`components/ui/paged-list.tsx`): mỗi trang 4–20 mục tuỳ cỡ mục, ô tìm hiện khi danh sách dài hơn một trang, không cần gõ dấu ("bai 12"). Link tới một mục (`#vocab-…`, `#kanji-…`) mở đúng trang chứa nó. Bảng dùng riêng nút chuyển trang ở `components/ui/list-pager.tsx`.
- **Khối phụ thì gập** bằng `<details>`; khối đầu mở sẵn.
- Không lặp một việc ở hai chỗ trên cùng trang, không viết câu giải thích điều nút đã nói.
- Mục tiêu: khoảng 3 màn hình trên máy tính và 5 trên điện thoại với dữ liệu thật của một lớp học vài tháng. Số đo ở [báo cáo 17/12/2026](testing/shorter-pages-2026-12-17.md).

Đợt đầu (26/11/2026):

Đo chiều cao trang (PC 1440 / điện thoại 390) trước khi sửa: Từ vựng N4 50.274 / 110.635px, Kanji N5 25.077 / 60.833px, trang đọc Bài 27 10.177 / 13.953px. Học viên phải cuộn rất lâu mới thấy hết, dễ nản.

- **Một nhóm một lần** (`components/self-study/group-switcher.tsx`): trang Từ vựng và Kanji theo cấp chỉ hiện nhóm đang chọn, có nút **Tất cả** và link nhóm tiếp theo; lựa chọn nằm trong địa chỉ (`#<nhóm>`). Sau khi sửa: Từ vựng N4 3.551 / 7.834px, Kanji N5 4.013 / 9.230px. Lời giới thiệu rút còn 1–2 câu; phần giải thích về danh sách JLPT gập trong **Về danh sách này**. Từ 04/12/2026, dưới 640px hàng nút nhóm là một dòng cuộn ngang, mép phải mờ dần, nút đang chọn tự cuộn vào giữa (cả trang luyện kanji, từ vựng), để nội dung đầu tiên không bị đẩy xuống dưới một màn hình nút. Từ 21/12/2026 mỗi nhóm là một trang tĩnh riêng (nhóm đầu ở chính địa chỉ của danh sách, ví dụ `/jlpt-kanji/n5`, nhóm sau ở `/jlpt-kanji/n5/groups/<nhóm>`, `/jlpt-kanji/n5/radicals/<bộ>`, `/jlpt-vocab/n4/topics/<chủ đề>`); nút nhóm là link, bỏ nút **Tất cả**. Trước đó trang chứa mọi nhóm rồi ẩn đi: Kanji N3 2,1 MB HTML. Link cũ `#<nhóm>`, `#kanji-…`, `#vocab-…` ở trang đầu tự chuyển sang trang đang giữ nhóm hoặc thẻ đó ([chi tiết](detail-design/teaching-service.md#giao-diện-và-tốc-độ--21122026)).
- **Trang đọc bài**: từ 17/12/2026 chia tab Từ vựng, Mẫu câu, Hội thoại, Bảng và luyện tập (trước đó là hàng link nhảy). Từ 1024px danh sách từ vựng xếp 2 cột, chữ và cách đọc cùng một dòng; nút Nghe của câu ví dụ nằm cạnh câu.
- Trang Hướng dẫn chia tab Học viên, Giáo viên, Câu hỏi thường gặp, Quản trị viên; mỗi chủ đề là một khối gập (17/12/2026).

## Học trên máy tính (19/11/2026)

- Trang luyện chọn đáp án (kanji, từ vựng) từ 1024 px xếp đề trái, phương án phải (`.practice-split`), để cả câu và nút Kiểm tra vừa màn 1366×768.
- Bàn phím: 1–4 chọn phương án (đánh số như đề khi dùng chuột), Enter kiểm tra và sang câu tiếp; flashcard dùng phím cách, ← →, 1–4 để chấm. Phím không tác dụng khi đang gõ trong ô hoặc đứng trên nút. Không tự focus phương án đầu tiên (người dùng chuột sẽ tưởng đã chọn).
- Từ 09/12/2026 màn luyện không còn dòng gợi ý phím: phương án đã đánh số 1–4 trên máy tính, phím tắt ghi ở [Hướng dẫn](/guide#learner-review).

## Ít chú thích (09/12/2026)

Trang không phải trang hướng dẫn chỉ giữ chữ cần để dùng màn hình: số lượng, nhãn, chú giải (ví dụ ý nghĩa số sao), cảnh báo mất dữ liệu hoặc tự nộp bài, và lưu ý giúp giáo viên khỏi làm sai. Không ghi nguồn hay "do Reng biên soạn" trên trang; nguồn và giấy phép ở `/sources` (link ở chân trang). Ngoại lệ: câu lấy từ đề chính thức jlpt.jp vẫn ghi nguồn ngay cạnh câu và trên bản in, theo điều kiện dùng của jlpt.jp. Cách dùng (phím tắt, luyện tự học không lưu điểm) ghi ở `/guide`.

### Không dồn chữ thành một dãy (28/12/2026)

- Một đoạn nói một ý, tối đa khoảng ba dòng trên máy tính. Từ hai ý trở lên thì dùng danh sách `.text-points` (`app/styles/page-parts.css`), mỗi dòng một ý; trước khi chia, bỏ câu không giúp người dùng làm việc đang làm.
- Lời nghe nhiều người nói luôn hiện mỗi lượt một dòng bằng `TranscriptText`, kể cả ở Sổ lỗi.
- Hướng dẫn mới viết thành một việc có tiêu đề trong `components/guide/*-sections.ts`, không nối thêm câu vào dòng cũ.

## Màu và khoảng cách

Giữ màu nền `#FAF8F3`, chữ `#1C1B1A`, nền bề mặt `#FFFFFF`, hành động chàm `#2B4C7E`, nền phụ `#DCE6F2`, viền/chữ phụ theo token trong `app/styles/tokens.css`. Semantic: đúng `#2E7D53`, sai `#C0392B`, cần chú ý `#B87333`. Tương phản từng cặp màu cần đo, không mặc định một hex luôn đạt.

Không dùng màu làm tín hiệu duy nhất: đúng/sai/cần duyệt có chữ/icon phù hợp. Trang thái draft/saved/published/assigned khác nhau, chờ chấm không có màu/nhãn như điểm 0. Màu trợ từ Nhật chỉ thuộc module Nhật; không tô thanh điệu Trung bằng màu nếu chưa có quy tắc chuyên môn.

Giao diện tối (từ 10/11/2026): cùng tên token, giá trị tối khai báo ở `:root[data-theme="dark"]` trong `app/styles/tokens.css` (nền `#151A22`, bề mặt `#202936`, chữ `#F4F1E9`, chàm sáng `#A8C9F0`, đúng `#83D7A4`, sai `#FF9A91`). Vì vậy rule mới chỉ dùng token, không viết mã màu. Slide, cửa sổ Presenter, khung xem trước slide và bản in giữ bảng màu sáng ở mọi giao diện, vì lớp xem slide qua Meet và trên giấy như giáo viên soạn. Mỗi lần đổi màu, chạy kiểm tra tương phản (axe) ở cả hai giao diện.

Khoảng cách theo bội 4 px; nút/input bo khoảng 6 px, thẻ 10 px, nhãn trạng thái 4 px; dùng token thay hex/radius rải trong component. Bóng dành cho menu/hộp thoại/thanh nổi, nội dung trong luồng dùng viền. Không đổi theme chỉ để khác với mẫu công cụ sinh UI.

## Chuyển động và phản hồi

Từ 11/11/2026 ([báo cáo](testing/ui-polish-2026-11-11.md)): chuyển động ngắn (100–400ms), chỉ để báo một việc vừa xảy ra, không trang trí liên tục.

- Nút: transition màu/bóng, nhấn lún 1px; nút viền và nút chữ có nền `--primary-soft` khi rê. Thẻ link (`.link-card`) nổi 2px và có bóng khi rê.
- Phản hồi câu trả lời: đúng bật nhẹ (`feedback-pop`), sai rung một lần (`feedback-shake`); luôn kèm chữ và biểu tượng, không chỉ dựa vào chuyển động hay màu.
- Kết quả: vòng điểm lấp đầy một lần; pháo giấy chỉ khi đúng 100%. Chuỗi câu đúng là ô màu chuông `--brand-bell`, bật lên mỗi khi tăng.
- `prefers-reduced-motion: reduce` tắt mọi animation và transition (`app/styles/responsive.css`); phần chỉ để trang trí (pháo giấy) ẩn hẳn.

## Ngày giờ và số

Giờ luôn theo giờ Việt Nam (`Asia/Ho_Chi_Minh`), không theo múi giờ của thiết bị, và chỉ viết bằng các hàm trong `lib/study-days.ts`:

| Loại | Hàm | Ví dụ |
|---|---|---|
| Ngày | `formatStudyDay` | 04/11/2026 |
| Ngày giờ đầy đủ (lúc nộp, lúc lưu, email, tin nhắn) | `formatStudyDateTime` | 23:59 04/11/2026 |
| Hạn nộp và lần gần nhất trong danh sách | `formatNearbyDateTime` | hôm nay, 23:59; ngày mai, 08:00; 25/12, 09:27; năm khác: 05/01/2027, 09:27 |
| Giờ trong ngày đã rõ (hạn hôm nay, vừa lưu) | `formatStudyTime` | 23:59 |
| Nhãn trục biểu đồ, ô ngày | `formatStudyDay(...).slice(0, 5)` | 04/11 |

Số thập phân dùng dấu phẩy ("66,7%", "1,5 lần") qua `formatPercent`/`formatDecimal` trong `lib/grading/grade.ts`; file CSV giữ dấu chấm cho bảng tính. Từ 04/11/2026 ngày giờ không còn dạng rút gọn "23:59 4/11/26" của `vi-VN`.

## Các trang bên trong (25/12/2026)

[Kết quả kiểm tra](testing/inner-pages-2026-12-25.md).

- Buổi online của lớp là khung `.feature-panel.session-panel` ở trang lớp của học viên và ở Tổng quan của giáo viên: biểu tượng trong ô vở, buổi tới, nút Google Meet màu vàng.
- Mỗi lớp trong danh sách có biểu tượng trường trên nền nhạt (`components/ui/class-name-block.tsx`). Màu suy từ tên lớp (`lib/name-tint.ts`, dùng chung với chữ cái đại diện), nên không đổi giữa các trang và không mang nghĩa đúng hay sai.
- Ô thống kê có biểu tượng dùng `components/ui/stat-tile.tsx` (Tiến độ, Tổng quan lớp). Quản trị giữ danh sách `dl`; biểu tượng nằm trong `dt`.
- Đăng nhập và Tạo tài khoản học viên dùng `components/auth/auth-split.tsx`: từ 960px có hình một ngày học bên cạnh, dưới cỡ đó chỉ còn form. Đăng ký giáo viên giữ một cột vì hình là của học viên.
- Các chủ đề ở Tra ngữ pháp nằm trong một khung như danh sách lớp và bài; chủ đề đang gập hiện ba mẫu đầu.
- Dòng có nhiều thao tác giữ một hoặc hai việc chính, phần còn lại vào nút ba chấm (`components/ui/row-menu.tsx`): chạm ra ngoài hoặc Escape thì đóng. Dùng ở Bài học của tôi: Chia sẻ, Tạo bản sao, Lưu trữ.
- Dòng lớp bấm được cả dòng (`.row-link`).
- Form dài chia phần bằng `components/ui/form-section.tsx`: từ 900px tên phần ở bên trái, trường ở bên phải. Không giấu trường trong khối gập, để lỗi nhập luôn thấy được.
- Lựa chọn cần giải thích là thẻ `.option-card` (Luyện tập hay Kiểm tra, lớp tự học). Hạn nộp có nút chọn nhanh Tối mai, 3 ngày, 1 tuần, đều đến 23:59 giờ Việt Nam.
- Trang lớp của học viên có thanh số bài đã nộp; làm hết bài thì hiện `DayPanel` mời ôn tập. Trang Giảng dạy ngày trống cũng dùng `DayPanel`.
- Khung màu chàm có ánh sáng nhẹ ở góc (`--feature-glow`).

## Hình minh họa trong bài Nhật

Từ 30/10/2026 (phương án B, [chi tiết](illustrations.md)): icon Fluent Emoji (MIT) cạnh từ vựng cụ thể trên slide, trang đọc và mặt sau flashcard (từ 28/12/2026 nằm bên phải, cạnh nút Nghe, để từ không có hình vẫn thẳng lề); hội thoại dạng bong bóng, người nói đầu bên trái màu `--primary-soft`, người thứ hai bên phải pha `--brand-bell`, avatar cùng màu bên; tiêu đề slide có vạch nhấn `--brand-bell` bên trái và thanh tiến độ cùng màu. Ảnh AI cho nhân vật và tranh mở đầu dùng chung một phong cách, không chứa chữ. Các yếu tố này nằm trong bài tiếng Nhật, không thành mặc định của giao diện chung. Slide luyện tập có thể dùng hình ghép từ icon (thẻ trắng đánh số, không chữ; chú thích và alt mang phần ngôn ngữ). CSS ở `app/lesson-visuals.css` (kể cả căn giữa slide ảnh); slide vẫn phải vừa khung 1280×720 và trang đọc không cuộn ngang ở 360px.

## Thống kê và biểu đồ

Ô thống kê dùng lại `.stat-tiles` (4 cột, 2 cột từ 820px trở xuống): số lớn, nhãn, dòng chi tiết `.stat-tile-detail`. Biểu đồ vẽ bằng HTML/SVG ở server, không thêm thư viện. Biểu đồ cột phần trăm dùng chung `components/charts/score-column-chart.tsx` (lịch sử học tập, tiến độ); CSS dùng chung ở `app/charts.css`. Một chuỗi số dùng một màu chàm; ngày đang xem đậm hơn, các ngày khác dùng bậc nhạt hơn vẫn đạt 3:1. Lưới là đường mảnh; mốc mục tiêu là nét đứt. Giá trị trống vẽ vòng rỗng, không vẽ như 0.

Màu dải điểm (`--score-good`, `--score-fair`, `--score-low`, `--score-none` trong `app/charts.css`) luôn đi kèm con số. Cặp xanh/đỏ chỉ cách ΔE 7,1 khi mô phỏng mù màu, nên không dùng màu làm tín hiệu duy nhất. Mỗi biểu đồ có câu tóm tắt bằng chữ, và giá trị từng ngày cũng đọc được trong danh sách ngày. Kiểm tra 360px và 1280px không tràn ngang trước khi phát hành.

## Hình ảnh và scan

Review ảnh và câu tương tác có đánh dấu vùng nguồn, số trang và phần chưa nhận được. Ảnh không đọc được có hướng sửa/tải lại; không dùng độ tin cậy để báo câu đã đúng. Crop/che lời giải phải thể hiện ở preview học sinh, không chỉ ở preview giáo viên. Scan là lối nhập bổ sung, không lấn át nút tạo bài theo mẫu.

## Quyền và tình huống rỗng/lỗi

Không có bài: “Soạn bài đầu tiên” cùng lựa chọn mẫu. Chưa có lớp: tạo lớp/mời học sinh. Lớp đầy: báo hết chỗ, không lộ danh sách thành viên. Grant view: chỉ xem, không để nút copy hoạt động. Notes/presenter/đáp án test không xuất hiện trong giao diện học sinh hoặc ảnh/PDF chia sẻ.

Lỗi trường nhập đưa focus về nơi sửa; lỗi mạng giữ dữ liệu và phân biệt đã lưu/chưa lưu. Không báo thành công khi server thất bại hoặc chỉ preview. Modal xác nhận dùng cho thay mẫu/ghi đè phần generated có sửa tay/công khai học liệu; không hỏi xác nhận cho mọi thao tác nhỏ.

## Dữ liệu thiết kế và tiêu chí nghiệm thu

Dùng nội dung học thật được phép sử dụng, có ví dụ dài và dấu đầy đủ; tên/điểm/email là dữ liệu thử ẩn danh, không dùng học sinh thật làm fixture/screenshot công khai. Không dùng Lorem ipsum thay nội dung Việt–Trung khi kiểm tra bố cục.

- Kiểm tra 360px và 1280×720, câu dài/pinyin nhiều dấu/tên dài không cắt hoặc cuộn ngang trang.
- Chạy `npm run audit:layout` cho trang công khai và sau khi đăng nhập ([cách dùng](testing/layout-audit-2026-11-03.md)): không còn lỗi; cảnh báo còn lại phải có lý do được ghi lại.
- Dùng bàn phím hoàn thành soạn/giao, focus rõ, label và aria-label đúng; lỗi có thông báo đọc được.
- Tương phản mục tiêu WCAG AA; không chỉ phân biệt bằng màu; tôn trọng prefers-reduced-motion.
- Preview học sinh/PDF/share tab không lộ notes hoặc đáp án test; trạng thái lưu/giao phản ánh server.
- Giáo viên thử một bài nhập môn, ghi thời gian và chỗ cần trợ giúp theo AUTHOR-08; chưa đánh dấu đạt trước thử.
