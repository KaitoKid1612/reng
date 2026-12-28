# Hình minh họa cho bài tiếng Nhật

Ngày 30/10/2026. Chủ dự án chọn **phương án B**: icon mở cho từ vựng; ảnh AI cho bộ nhân vật hội thoại và tranh mở đầu mỗi bài. Hình chỉ hỗ trợ nghĩa đã viết bằng chữ, không bao giờ là cách duy nhất để hiểu nội dung. Không dùng, không vẽ lại và không mô phỏng tranh, nhân vật hay bố cục của sách Minna no Nihongo.

## Đã có: icon từ vựng

- Nguồn: Microsoft Fluent Emoji kiểu Flat, giấy phép MIT ([LICENSE](../public/icons/vocab/LICENSE.txt)), ghi công ở trang `/sources`.
- Danh mục có nhãn tiếng Việt ở `lib/vocab-icons.ts`; file SVG ở `public/icons/vocab/`. Thêm icon: bổ sung tên vào danh mục rồi chạy `node --import tsx scripts/extract-vocab-icons.ts --source node_modules/@iconify-json/fluent-emoji-flat/icons.json` (gói `@iconify-json/fluent-emoji-flat` 1.2.6 ghim trong devDependencies từ 26/11/2026; script nhận cả tên alias và từ chối SVG có script/tham chiếu ngoài).
- **26/11/2026**: thêm 151 icon (danh mục còn 309), gắn cho 205 từ của bài mẫu Minna (chủ yếu bài 13–50, trước đó mỗi bài chỉ 1–9 từ có hình; tổng cộng 604/2.187 từ) và 63 từ của trang Từ vựng N4 (trường `icon` trong `content/vocab/n4.json`, hiện cạnh từ). Quy tắc chọn: danh từ cụ thể, hành động nhìn thấy được (chạy, bơi, khóc, cười), cảm giác chỉ khi khuôn mặt rõ nghĩa (nóng, lạnh, sợ); không dùng icon có chữ/số (yen-banknote, e-mail) hay cờ quốc gia; trong một bài không gắn một icon cho hai nghĩa; nghi ngờ thì để trống. Đã bỏ các lựa chọn dễ hiểu sai: sóng cho 川 (sóng đã là "biển"), đường cao tốc cho 道, leo vách đá cho 山登り／登山, khách sạn kiểu Tây cho 旅館. Bài đã tạo trước ngày này chỉ có icon mới khi giáo viên cập nhật từ bài mẫu.
- **Rà lần hai cùng ngày** (từng từ một, 1.583 từ Minna và 325 từ N4 còn thiếu): thêm 48 icon (danh mục 357), gắn thêm 161 từ Minna và 30 từ N4. Hiện có **765/2.187 từ Minna** và **93/388 từ N4** có hình. Lý do các từ còn lại không có hình (Minna): động từ không vẽ được (306: hiểu, nghĩ, cho, nhận…), cụm ngữ pháp và câu giao tiếp (243), không có icon phù hợp (205: tên nước vì Fluent Emoji không có cờ quốc gia; bàn, cầu thang, tủ lạnh, tẩy, hồ, tóc, đầu, bụng…), từ trừu tượng (177), thời gian, số, lượng từ (124), phó từ, liên từ (110), tính từ không vẽ được (88), đại từ, từ để hỏi (65), trùng icon với từ khác nghĩa trong cùng bài (51), từ chỉ người dễ lẫn (42). Đã bỏ các đề xuất mơ hồ: thùng dầu, mặt say, nhành lá, tàu điện ngầm, cửa cho 開きます, người cúi chào cho 受付, ngón tay chỉ lên cho 指, bó lúa cho 米, chảo trứng cho 焼く. Bài 28: 歌手 đổi sang icon ca sĩ (trước dùng chung nốt nhạc với 番組).
- Từ vựng bài Nhật có trường tùy chọn `image` (đường dẫn `/…` hoặc `https://…`). Giáo viên chọn ở ô **Hình** của từng từ trong trình soạn. Chỉ gắn cho từ cụ thể (đồ vật, đồ ăn, nơi chốn, xe cộ, thời tiết, người); từ ngữ pháp, chào hỏi, phó từ để trống.
- Hiển thị: slide từ vựng (hình bên phải, cạnh nút Nghe), danh sách từ ở trang đọc, mặt sau flashcard (mặt trước không có hình để học viên vẫn đoán nghĩa từ chữ).
- Từ chỉ tính chất/cảm nhận chỉ gắn icon khi hình gợi đúng nghĩa: bài 12 dùng 👍 cho いい, 👌 cho かんたん, 😓 cho たいへん, 🔰 (biển "người mới" của Nhật) cho はじめて; ちかい, とおい, どちら, ずっと, でも để trống.

## Đã có: hình ghép cho slide luyện tập

- `scripts/compose-lesson-pictures.ts` ghép các icon đã có trong `public/icons/vocab/` thành SVG ở `public/icons/lessons/` (cùng giấy phép MIT, [LICENSE](../public/icons/lessons/LICENSE.txt)). Danh sách hình nằm trong script; sửa xong chạy lại `node --import tsx scripts/compose-lesson-pictures.ts`.
- Hình luyện tập là các thẻ trắng có số ①②③…, mỗi thẻ một cặp hoặc một hàng icon, không có chữ. Slide ảnh mang phần ngôn ngữ: chú thích một dòng (ví dụ `Hỏi bằng どちら: ① はやい ② かるい …`) và mô tả ảnh (alt) liệt kê từng hình cho trình đọc màn hình. Ghi chú giáo viên có câu hỏi mẫu.
- Bài 12: `minna-1-12-compare.svg` (bốn cặp cho より／どちら, đặt trước bảng luyện tập 2), `minna-1-12-best.svg` (ba hàng cho いちばん, trước bảng luyện tập 3) và `minna-1-12-seasons.svg` (bốn mùa) làm hình mở đầu tạm cho tới khi có tranh AI. Các cặp khớp với dòng của bảng ngay sau để học viên nói trước, rồi bấm hiện câu mẫu.
- Slide ảnh (mọi bài) được căn giữa, chú thích 28px; kiểm tra ở khổ 1280×720 như các slide khác.

## Đã có: hội thoại dạng bong bóng

Slide và trang đọc hiển thị hội thoại bài Nhật như khung chat: người nói đầu tiên bên trái (bong bóng xanh), người thứ hai bên phải (bong bóng màu chuông đồng), có avatar. Khi chưa có ảnh, avatar là chữ đầu tên trên nền cùng màu bong bóng. Ảnh nhân vật được gắn ở `CHARACTER_PICTURES` (`lib/characters.ts`) theo tên người nói đã bỏ furigana, ví dụ `ナム`, `先生`, `お母さん`.

## Cần tạo bằng AI

### Phong cách chung

Dán đoạn này đầu mọi prompt để các ảnh cùng một bộ:

> Flat vector illustration with soft rounded shapes and gentle shading, warm off-white paper background (#FAF8F3), limited palette of indigo (#2B4C7E), light blue (#DCE6F2), brass yellow (#E3A83E) and natural skin tones, friendly and modern, for a language-learning app for Vietnamese adults learning Japanese. No text, no letters, no numbers, no logos, no watermark. Original characters; do not imitate any textbook, anime or real person.

### Bộ nhân vật (ảnh vuông, đầu và vai, nền trơn, nhìn thẳng)

| Tên trong hội thoại | File | Mô tả thêm sau phần phong cách |
|---|---|---|
| ナム | `nam.webp` | Vietnamese male university student, about 20, short black hair, casual shirt, cheerful smile |
| アン | `an.webp` | Vietnamese female student, about 20, shoulder-length black hair, cardigan, friendly smile |
| リン | `linh.webp` | Vietnamese female student, about 22, ponytail, round glasses, calm expression |
| 先生 | `sensei.webp` | Japanese female teacher in her forties, neat bob haircut, light blouse, kind expression |
| 店員 | `tenin.webp` | Japanese young restaurant staff member, apron and cap, polite smile |
| お母さん | `okaasan.webp` | Japanese woman in her fifties, warm smile, apron over sweater |
| 田中 | `tanaka.webp` | Japanese male office worker in his thirties, short hair, shirt and tie |
| ハナ | `hana.webp` | Japanese female university student, about 20, short hair, hoodie |

### Tranh mở đầu bài (ảnh vuông, một cảnh đơn giản, nhiều khoảng trống)

| Bài | File | Cảnh |
|---|---|---|
| 1 | `minna-1-01.webp` | Two students meeting for the first time in a bright classroom, bowing slightly |
| 2 | `minna-1-02.webp` | A desk with everyday objects: book, pen, umbrella, bag, phone |
| 3 | `minna-1-03.webp` | A department store counter with a price tag and shopping bags |
| 4 | `minna-1-04.webp` | Clocks and a sun and moon showing a day from morning to night |
| 5 | `minna-1-05.webp` | A train arriving at a station platform with a few travellers |
| 6 | `minna-1-06.webp` | Friends sharing a meal at a small table |
| 7 | `minna-1-07.webp` | One person giving a wrapped gift to another, chopsticks on a table |
| 8 | `minna-1-08.webp` | A lively city street beside a quiet mountain town |
| 9 | `minna-1-09.webp` | A student with a guitar, a football and a cooking pot nearby |
| 10 | `minna-1-10.webp` | A room with a cat under a desk and boxes on a shelf |
| 11 | `minna-1-11.webp` | Apples and tangerines being counted next to envelopes and stamps |
| 12 | `minna-1-12.webp` | A traveller with a suitcase in front of a four-season landscape |

### Quy trình

1. Kiểm tra điều khoản sử dụng thương mại của công cụ tạo ảnh đang dùng và ghi lại tên công cụ, ngày tạo, đường dẫn điều khoản vào cuối file này (theo [quyền dùng học liệu](10-risks-costs-and-licenses.md)).
2. Tạo mỗi ảnh vài lần, chọn ảnh đúng mô tả. Loại ảnh có chữ, đồ vật sai, tay/mặt méo hoặc giống nhân vật có sẵn.
3. Lưu ảnh vuông 512×512 dạng WebP: nhân vật vào `public/illustrations/characters/`, tranh bài vào `public/illustrations/lessons/`.
4. Gắn ảnh: thêm tên → đường dẫn trong `CHARACTER_PICTURES`; điền ô **Hình mở đầu** của slide tiêu đề (hoặc trường `image` của slide tiêu đề trong file bài mẫu).
5. Xem lại slide ở khổ 1280×720 và trang đọc ở khổ 360px trước khi xuất bản.

Ảnh AI chưa được tạo: cần chủ dự án chọn công cụ và chấp nhận chi phí, hoặc tự tạo bằng tài khoản của mình rồi gửi file vào các thư mục trên.
