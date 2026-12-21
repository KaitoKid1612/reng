# Giao diện điện thoại, máy tính và tốc độ — 21/12/2026

Yêu cầu: tìm chỗ giao diện chưa hợp lý trên điện thoại và máy tính, và cải thiện tốc độ ở phần mã (phần cấu hình máy chủ không đổi được).

Thiết kế: [giao diện](../12-ui-design.md#trang-chính-giữ-người-học-17122026), [chi tiết](../detail-design/teaching-service.md#giao-diện-và-tốc-độ--21122026).

## Cách làm

- Bản build production ở máy (`next start`), Supabase local, tài khoản thử nhiều dữ liệu: học viên ở 9 lớp (52 bài), giáo viên 9 lớp (lớp chính 15 học viên, 46 bài, 23 bài học), quản trị viên.
- 30 trang của bốn vai trò ở 390 × 844 và 1440 × 900: ảnh chụp cả trang, số màn hình, tràn ngang, dung lượng CSS/JS/font. `npm run audit:layout` cho học viên và giáo viên (80 lượt trang mỗi vai).
- Đếm lượt gọi Supabase của từng trang qua log gateway (Kong) của stack local.
- Kiểm tra cấu hình xác thực production chỉ bằng JWKS công khai: khóa ES256, nên `getClaims()` trong `proxy.ts` tự xác minh token, không gọi mạng; JWKS được thư viện cache chung 10 phút.

## Tốc độ

| Đo | Trước | Sau |
|---|---|---|
| Gọi `/api/me` khi chuyển 5 trang | 5 lượt (mỗi lượt: Auth + 3 truy vấn) | 0 |
| Trang chủ đã đăng nhập | `/api/me` xong mới gọi `/api/me/agenda` | hai request song song |
| CSS mỗi trang phải tải (nén) | 150 KB | 139 KB (CSS reveal.js chỉ còn ở trang trình chiếu) |
| Lượt gọi dữ liệu `/classes/[id]` | 36 (16 lần tải toàn văn bài học chỉ để lấy mẫu ngữ pháp) | 21 |
| `/classes` | 30 | 22 |
| `/progress` | 36 | 28 |
| `/api/me/agenda` | 23 | 15 |
| Độ giật bố cục (CLS) trang chủ giáo viên, điện thoại | 0,21 | 0 |

- Liên kết ngữ pháp (trang lớp, làm bài, kết quả, luyện tập hằng ngày) nay đọc `content->grammar` trong một truy vấn; kết quả trùng cách cũ ở cả 400 cặp học viên–lớp của dữ liệu local (171 cặp có liên kết).
- Bài của nhiều lớp đọc trong một truy vấn thay vì mỗi lớp một lần.
- Đổi trang không còn dựng lại toàn bộ cây React dưới `AudioProvider`.
- CLS trang chủ đo ở mạng 9 Mbps, trễ 80 ms: học viên 0,020 (điện thoại) và 0,005 (máy tính), giáo viên 0 và 0,006. Trước đây ô giữ chỗ cao 60% màn hình đẩy Đi tới và chân trang xuống; ngày của giáo viên ngắn nên hai khối này nhảy lên khi tải xong. Nay Đi tới hiện cùng nội dung ngày, và trang chủ cao gần một màn hình.
- Trang trình chiếu: so computed style của mọi phần tử trong slide trước và sau khi chuyển CSS reveal.js (3 slide × 2 cỡ màn hình). Lần đầu lệch màu thanh tiến độ (vàng thành trắng), đã sửa; còn lại chỉ là trạng thái giữa hiệu ứng chuyển slide.

## Giao diện đã sửa

| Lỗi | Nơi |
|---|---|
| Nút "Làm tiếp" bị bẻ thành hai dòng | Hôm nay học gì trên máy tính, mọi danh sách có nút |
| Thứ, ngày dính sát tiêu đề "Hôm nay học gì" | trang chủ, máy tính |
| Nút của việc chính nằm dưới màn hình đầu (lời chào ba dòng, thẻ chuyên cần đứng trước) | trang chủ điện thoại: nút nay ở y≈530 trên màn 844 |
| Hàng nút ma (Hướng dẫn, Tài khoản, Đăng xuất…) lơ lửng cuối trang, khoảng cách lệch | Lớp của tôi, Giảng dạy |
| "Cài đặt nhắc học" và "Đăng xuất" ngay dưới tiêu đề Tiến độ | chuyển xuống hàng liên kết cuối trang |
| Liên kết dính sát đoạn văn dưới/trên nó | "Nhập từ vựng… CSV/Excel" (Giảng dạy), "Ôn tập ngay" (Tiến độ, nay là nút) |
| "Mời thêm học viên" rơi xuống dòng riêng dưới hai nút | đầu trang lớp của giáo viên |
| Furigana đè lên dòng chữ phía trên | đề in `/exams/print/*` (khoảng 20 chỗ mỗi đề), đáp án ở Sổ lỗi |
| Thanh Trả lời / Bỏ qua dính đáy che đáp án mà không có ranh giới | Ôn tập trên máy tính: thêm đường kẻ trên |

Sau khi sửa, `audit:layout` không còn lỗi ở các trang trên; trang in đề còn cảnh báo "lệch tâm 21px" ở câu nghe có hình, là bố cục cố ý (số câu căn đỉnh hình).

## Còn lại sau đợt đầu, đã làm cùng ngày (đợt hai)

Bốn việc đợt đầu để lại đã làm luôn trong ngày ([chi tiết kỹ thuật](../detail-design/teaching-service.md#giao-diện-và-tốc-độ--21122026)). Số đo trên bản build ở máy:

| Việc | Trước | Sau |
|---|---|---|
| Font Klee One chỉ nạp ở trang kana/kanji | CSS nén mọi trang 139,8 KB | 105,7 KB ở trang không có kana/kanji (trang chủ, Lớp của tôi, Hướng dẫn, Từ vựng); trang kana/kanji giữ 139,8 KB |
| Từ vựng N4 / N3, mỗi chủ đề một trang | 1,21 MB / 1,72 MB HTML (nén 145 / 228 KB), 8.197 phần tử | 125 / 146 KB (nén 21 / 25 KB), 669 phần tử |
| Kanji N5 / N4 / N3, mỗi nhóm một trang | 714 KB / 1,17 MB / 2,13 MB | 120 / 115 / 159 KB |
| Kanji theo bộ N3 | 2,14 MB | 181 KB; trang lớn nhất còn lại là Bộ khác N3, 339 KB (nén 39 KB) |
| Làm bài từng câu | vẽ mọi câu rồi ẩn (đề 98 câu: 5.318 phần tử, vẽ lại cả đề mỗi phím gõ) | chỉ vẽ câu đang làm |
| Hôm nay học gì | ở cả trang chủ và Lớp của tôi | chỉ ở trang chủ, mở thêm tại chỗ; học viên đăng nhập xong về trang chủ |

Trình duyệt thật (Playwright, bản build, 1440 × 900 và 390 × 844, tài khoản học viên 9 lớp ở Supabase local):

- 6 trang danh sách: không tràn ngang, 2,1–2,7 màn hình trên máy tính và 4,3–4,8 trên điện thoại; tiêu đề riêng cho từng nhóm; header đánh dấu Tự học; không lỗi console. Klee One không nạp ở Từ vựng và Lớp của tôi, có ở kana và kanji.
- Bấm chip nhóm hay **Nhóm tiếp theo**: sang trang nhóm, hàng chip lên đầu màn hình (lần chạy đầu chip nằm ở y = 609 trên điện thoại vì link không cuộn, nội dung nhóm bị đẩy xuống dưới màn hình đầu; đã sửa).
- Đăng nhập học viên về `/`. Trả `/api/me/agenda` giả 7 việc: hiện 4, bấm **Xem thêm 3 việc** ra 7, nút biến mất, focus sang việc thứ 5; link "Còn 2 bài tập khác ở Lớp của tôi".
- Lớp của tôi: Lớp đang học → Bài tập cần làm (bài đầu nút chính) → Ôn lại và tiến độ; 2,2 màn hình trên máy tính, 3,8 trên điện thoại.

Còn lại: chưa đo trên production và điện thoại thật (trang công khai đã đo ở production sau đợt ba, xem dưới).

## Đợt ba: CSS font

Đo ở production trước khi sửa (trang chủ, Lớp của tôi, Từ vựng N4, Tự học): mỗi trang tải hai file CSS Noto Sans JP 400 và 700, mỗi file 104 KB, 33,7 KB brotli, cùng 0,7 KB Be Vietnam Pro, tức ~68 KB CSS font chặn render, hơn cả CSS ứng dụng (37,7 KB). Hai weight có cùng 124 danh sách `unicode-range`, nhưng ở hai file nên không nén chung được.

| Đo (bản build ở máy) | Trước | Sau |
|---|---|---|
| File CSS font mỗi trang | 3 | 1 (`app/fonts.css`) |
| Dung lượng nén | ~68 KB brotli (số production) | 41,8 KB brotli mức 1, 38,1 KB mức 4 |

Trình duyệt thật (Chromium, bản build): trang chủ ở 390 × 844 chỉ nạp Be Vietnam Pro; Từ vựng N4 ở 1440 × 900 nạp Noto Sans JP 400 và 700, chữ đậm tiếng Nhật dùng weight 700; Kana nạp Klee One. Không lỗi console. Đo lại production sau khi deploy: file CSS font chung 39,0 KB brotli (trước 33,7 + 33,7 + 0,7 KB).

Production trước và sau, điện thoại giả lập (Chromium 390 × 844, CPU chậm 4 lần, mạng 9 Mbps, trễ 80 ms, không cache), số giữa của 3 lần; trang chủ và Hướng dẫn đo lại 7 lần vì lượt đầu sau deploy còn lạnh (trang chủ 640 ms):

| Trang | CSS tải về | Tổng tải | Hiện nội dung đầu | Tải xong |
|---|---|---|---|---|
| `/` | 141 → 112 KB | 479 → 450 KB | 464 → 448 ms | 904 → 867 ms |
| `/self-study` | 141 → 112 KB | 569 → 540 KB | 568 → 504 ms | 952 → 928 ms |
| `/kana` | 141 → 112 KB | 615 → 585 KB | 552 → 524 ms | 990 → 980 ms |
| `/jlpt-vocab/n4` | 141 → 112 KB | 897 → 869 KB | 556 → 504 ms | 1.198 → 1.170 ms |
| `/jlpt-kanji/n4` | 141 → 112 KB | 976 → 946 KB | 548 → 528 ms | 1.222 → 1.205 ms |
| `/guide` | 108 → 79 KB | 510 → 480 KB | 464 → 456 ms | 841 → 846 ms |

Thời gian máy chủ trả byte đầu không đổi (123–132 ms); độ nhảy bố cục 0–0,004. Chưa đo trang cần đăng nhập ở production (không dùng tài khoản thật) và điện thoại thật.

## Đợt bốn: Zod trong JavaScript trình duyệt

`next analyze` (Turbopack) cho thấy 26 route tải chunk Zod; ở production đó là file 33,5 KB brotli trong ~242 KB JS của trang chủ. Trang chủ cần nó chỉ để kiểm tra JSON `/api/me/agenda`; Lớp của tôi, Tiến độ, Giảng dạy, Tài khoản vì nút Đăng xuất import `lib/local-draft.ts`; kana, từ vựng, kanji, ngữ pháp vì schema file nội dung nằm chung file với hàm component dùng.

| Route (JS trước nén, số của `next analyze`) | Trước | Sau |
|---|---|---|
| `/` | 275,7 KB | 240,8 KB |
| `/classes`, `/progress` | 273,7 KB | 237,8 KB |
| `/teach` | 274,4 KB | 238,5 KB |
| `/kana` | 272,7 KB | 236,8 KB |
| `/grammar` | 279,8 KB | 244,5 KB |
| `/jlpt-vocab/[level]/practice` | 277,9 KB | 242,4 KB |
| `/jlpt-kanji/[level]/learn` | 282,2 KB | 246,8 KB |

Production sau khi deploy (cùng cách đo với đợt ba: Chromium 390 × 844, CPU chậm 4 lần, 9 Mbps, trễ 80 ms, không cache; số giữa của 5 lần, cột trước là số sau đợt ba). JS giảm ~33 KB ở mọi trang, cả những trang không có trong bảng trên (Tự học, Hướng dẫn, danh sách từ vựng/kanji): nút Đăng xuất trong header kéo Zod vào mọi trang.

| Trang | JS tải về | Tổng tải | Hiện nội dung đầu | Tải xong |
|---|---|---|---|---|
| `/` | 200 → 168 KB | 450 → 417 KB | 448 → 432 ms | 867 → 842 ms |
| `/self-study` | 207 → 173 KB | 540 → 506 KB | 504 → 492 ms | 928 → 917 ms |
| `/kana` | 215 → 182 KB | 585 → 552 KB | 524 → 552 ms | 980 → 962 ms |
| `/jlpt-vocab/n4` | 212 → 179 KB | 869 → 836 KB | 504 → 528 ms | 1.170 → 1.187 ms |
| `/jlpt-kanji/n4` | 217 → 183 KB | 946 → 911 KB | 528 → 580 ms | 1.205 → 1.243 ms |
| `/guide` | 203 → 170 KB | 480 → 447 KB | 456 → 444 ms | 846 → 834 ms |

Thời điểm hiện nội dung đầu do HTML, CSS và font quyết định, không chờ JS, nên chênh ±50 ms ở đây là nhiễu giữa các lượt đo. Lợi ích của đợt này là bớt byte tải về và bớt JS trình duyệt phải đọc, biên dịch ở lần mở đầu và sau mỗi lần deploy.

`zod/mini` đã thử trước: còn 25 KB vì Turbopack giữ cả lõi, nên trang chủ dùng hàm đọc viết tay. 14 route còn Zod (làm bài, ôn tập, slide, soạn bài) dùng nó thật qua `lib/assignment.ts` và `lib/lesson-schema.ts`.

## Kiểm thử tự động

- `npm run check`: đạt, 700 bài (thêm `tests/account-refresh.test.ts`).
- E2E thường: 51/51 (lượt đầu một bài flashcard kanji chập chờn khi cả bộ chạy song song trên dev server; chạy riêng 3 lần và chạy lại cả bộ đều đạt).
- E2E Supabase: 57/57. Hai bài (`listening.spec.ts`, `minna-teaching.spec.ts`) hỏng cả trên mã trước đợt này vì từ 18/12 trang một học viên của giáo viên gập bài nộp gần nhất; đã cập nhật bài test để mở khối trước khi kiểm tra. Sau lần sửa cuối ở trang chủ, chạy lại `classroom`, `account-deletion`, `platform-admin`: 12/12.
- Trình duyệt thật (bản build): đăng nhập, mở trang chủ, chuyển 5 trang, mở Tài khoản rồi đăng xuất: menu đúng vai trò ở mỗi bước, không lỗi console.

Đợt hai:

- `npm run check`: đạt, 703 bài (thêm `tests/jlpt-list-pages.test.ts`).
- E2E thường: 51/52 lượt đầu; bài mới "link cũ tới một từ" hỏng thật (từ ở trang sau của danh sách không được cuộn tới vì lệnh cuộn chạy trước khi danh sách mở đúng trang), đã sửa; `jlpt-vocab`, `jlpt-kanji`, `navigation` chạy lại 21/21.
- E2E Supabase: 49/57 lượt đầu. Bốn bài hỏng vì đếm câu đã ẩn (giờ không vẽ) hoặc đọc ô của câu đã rời trang, một bài vì trang chủ giáo viên có hai khối `today-plan`; sửa bài test cho đúng hành vi mới (ô romaji đã rời trang thì quay lại câu đó để thấy "よにん"). Chạy lại 4 file đó cùng `exam-center`, `exam-pause`: 19/19.

Đợt ba: `npm run check` đạt 703 bài; E2E thường 52/52.

Đợt bốn: `npm run check` đạt 707 bài (thêm `tests/home-data.test.ts` và bài kiểm tra `content/grammar-topics.json` khớp schema); E2E thường 52/52; E2E Supabase `classroom`, `minna-teaching`, `n3-course`, `teach-and-learn`, `account-deletion` 22/22.
