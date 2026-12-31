# Basic Design — Ôn JLPT N3 trên Reng

Ngày 07/12/2026. Bối cảnh: Việt vừa thi N4 (06/12/2026) và sẽ thi N3 kỳ tháng 7/2027 (chủ nhật 04/07/2027, còn khoảng 30 tuần), cùng một nhóm bạn. Tài liệu này chốt lộ trình học, cách tổ chức trên Reng, cấu trúc nội dung, phần nền đã làm và phần còn chờ.

## Lộ trình 30 tuần

| Giai đoạn | Thời gian | Nội dung |
|---|---|---|
| 0. Tổng ôn N4, đo đầu vào | 07/12/2026 – 03/01/2027 (4 tuần) | Xem bảng tổng ôn N4 bên dưới. Lấp từ N4 còn hổng: 394 từ của Reng là phần tuyển chọn, còn N3 coi như người học đã thuộc khoảng 1.500 từ N5+N4 |
| 1. Học mới N3 | 04/01 – 02/05/2027 (17 tuần: 16 bài, nghỉ tuần Tết, mùng 1 là 06/02/2027) | Mỗi tuần một bài: khoảng 110 từ, 23 kanji, 8 mẫu ngữ pháp, 2–3 đoạn đọc ngắn, nghe 3 buổi; ôn lịch SRS mỗi ngày |
| 2. Luyện theo dạng đề | 03/05 – 06/06/2027 (5 tuần) | Bài hằng ngày chuyển sang "Theo cấu trúc đề JLPT N3"; đọc đoạn vừa, đoạn dài, tìm thông tin; nghe 概要理解 và 即時応答 |
| 3. Thi thử | 07/06 – 04/07/2027 (4 tuần) | Mỗi tuần 1–2 đề đủ 102 câu, có giờ từng phần, chữa sổ lỗi; tuần cuối học nhẹ |

Ngày 07/12/2026 người dùng chốt tổng ôn N4 4 tuần thay vì 2: Việt còn yếu N4, mà N3 xây trên ngữ pháp, kanji và từ của N4. Đổi lại, giai đoạn luyện dạng đề còn 5 tuần.

### Tổng ôn N4 (giai đoạn 0)

Không cần tính năng mới; mọi thứ đã có ở lớp N4 của Việt.

| Khi nào | Làm gì | Ở Reng |
|---|---|---|
| Tuần đầu | Làm một đề N4 thật chưa làm để đo đầu vào; đọc sổ lỗi xem hổng phần nào | Luyện đề: 7 đề thật 2024–2026, 2 đề mẫu jlpt.jp, 4 đề Reng |
| Mỗi ngày | Bài hằng ngày 67 câu theo cấu trúc đề N4; ôn thẻ đến hạn; 1–2 nhóm flashcard kanji N4 | `/review`, `/jlpt-kanji/n4/cards` |
| Mỗi ngày | Làm lại câu sai, xem lại mẫu ngữ pháp hay sai | Sổ lỗi, mẫu ngữ pháp yếu |
| Chủ nhật | Một đề trọn bộ có giờ, so với tuần trước | Luyện đề, lịch sử thi thử |

**Điều kiện sang N3:** một đề N4 chưa làm đạt từ 120/180 và không phần nào dưới sàn. Tới 03/01/2027 chưa đạt thì ôn thêm 1–2 tuần, lùi giờ mở các bài N3 và rút bớt giai đoạn luyện dạng đề.

Một ngày thường khoảng 45–60 phút: 15 phút ôn thẻ đến hạn, 20 phút bài mới, 15 phút đọc hoặc nghe. Đăng ký thi kỳ tháng 7 tại Việt Nam thường mở khoảng tháng 3, theo thông báo của đơn vị tổ chức.

Số liệu N3 (khoảng 1.700–1.800 từ, 350–370 kanji, 120–130 mẫu ngữ pháp mới so với N4) là ước lượng thường dùng: JLPT không công bố danh sách từ hay kanji từ 2010.

## Tổ chức trên Reng: hai lớp chạy cùng nhịp

Chủ lớp không làm học viên trong lớp mình dạy (CR-20), còn lớp tự học chỉ có chủ lớp. Việt vừa tổ chức vừa học nên dùng hai lớp:

| Lớp | Thành viên | Dùng để |
|---|---|---|
| **JLPT N3 – 07/2027** (lớp dạy, Việt là giáo viên) | Các bạn vào bằng mã lớp | Xếp bài theo tuần, giao bài, bài hằng ngày, lịch học và Google Meet, thi đấu cả lớp, theo dõi tỉ lệ nộp và câu sai nhiều |
| **Ôn N3 – Việt** (lớp tự học) | Chỉ Việt | Việt học và làm bài như mọi học viên |

- Hai lớp ghim cùng các bài `n3-unit-01…16`, cùng `available_at` và cùng ngân hàng câu.
- Bật **Bảng xếp hạng tuần** cho cả hai lớp: lớp tự học của chủ lớp đứng chung bảng với học viên của các lớp cùng giáo viên ([BD](learner-motivation.md#bảng-xếp-hạng-tuần)).
- Sổ lỗi, lịch ôn và sao độ thuộc bài tính riêng từng người, nên một bài chung cho cả lớp vẫn ôn đúng chỗ yếu của mỗi người.
- Nhóm lệch hẳn hai trình độ thì tách hai lớp dạy, mỗi lớp một nhịp.

Nhịp một tuần ở giai đoạn 1:

| Khi nào | Học viên | Tính năng có sẵn |
|---|---|---|
| Thứ 2 | Bài tuần mới mở: đọc slide từ, kanji, ngữ pháp; flashcard | `class_lessons.available_at`, Lộ trình khóa học |
| Mỗi ngày | Bài hằng ngày cộng dồn các bài đã học, ôn thẻ đến hạn, làm lại sổ lỗi | Cron bài hằng ngày, `/review`, `/mistakes`, email và Web Push |
| Một buổi online | Chữa câu sai nhiều, thi đấu 10 câu | Lịch học, nhật ký buổi dạy, Thi đấu |
| Chủ nhật | Bài kiểm tra tuần, chốt bảng tuần | Giao bài (test, xem kết quả sau hạn) |
| Hằng tháng (từ tháng 4 hằng tuần) | Đề thi thử đủ phần | `/exams`, giao đề thi thử N3; mục Thi thử JLPT ở trang lớp |

Việt vừa soạn vừa làm đề: để agent soạn và soát ngân hàng câu, Việt chỉ duyệt slide bài học và không mở phần câu hỏi trước khi làm.

## Cấu trúc nội dung

Bài tuần 1 theo chủ đề **Kế hoạch và thói quen học tập** (bản đầy đủ từ 08/12/2026, làm mẫu cho bài 2–16) có 96 từ, 22 kanji, 8 mẫu ngữ pháp, 40 slide (3 bài đọc, 2 hội thoại), 43 câu luyện theo các もんだい của đề và 6 câu nghe: 2 câu chuyển tiếp dùng bản thu bộ ôn N4, 4 câu N3 (課題理解, ポイント理解, 概要理解, 即時応答) từ `content/listening/n3-units.json`. Ở trang **Giao bài** của mỗi lớp, mục **Thêm cả khoá từ bài mẫu** chọn khoá JLPT N3 (lớp có "N3" trong tên thì chọn sẵn), giờ mở bài 1 và nhịp **Mỗi tuần một bài**, rồi bấm **Thêm cả khoá vào lớp**: Reng tạo, xuất bản và ghim cả 16 bài theo đúng thứ tự ([BD](teaching-service.md#thêm-cả-khoá-từ-bài-mẫu--16122026)). Vẫn tạo được từng bài ở **Giảng dạy → Tạo bài mới → Ôn JLPT N3 theo tuần**. Trong giai đoạn thử luồng, ghim chính bài tuần 1 làm nguồn câu hằng ngày.

Ở lớp đã ghim bài 1, chọn **Giao bài → Kiểm tra → Dùng đề kiểm tra N3 tuần 1** để nạp 8 câu mới vào trình soạn đề riêng. Giáo viên có thể sửa câu, đặt hạn và công bố điểm sau hạn. Bài kiểm tra không xuất hiện trong bộ câu luyện của bài tuần.

Toàn bộ do Reng tự biên soạn như N4, mỗi phần được một agent khác soát độc lập; không chép câu sách hay đề.

```text
content/starters/n3-unit-01…16.json   Bài tuần: slide từ, kanji, ngữ pháp, đoạn đọc ngắn, bài tập
                                      (vocab trong bài → flashcard và lịch ôn sẵn có)
content/kanji/n3.json                 Kanji N3 (đã có, 336 chữ), cùng schema N5/N4; từ ví dụ chỉ dùng kanji N5+N4+N3
content/vocab/n3.json                 555 từ N3 chưa có trong bài, tra cứu và luyện theo chủ đề, cùng schema N4 (09/12/2026)
content/review-banks/n3-jlpt-mock-standard.json
                                      Ngân hàng 204 câu cho hai đề thi thử Reng N3 (lib/jlpt-exam-sets.ts)
content/listening/n3-*.json           Câu nghe N3, ghi dạng bằng thẻ part (xem dưới), hội thoại hai giọng
content/jlpt/official/n3-*.json       Đề mẫu chính thức N3 khi người dùng cung cấp
```

Bài tuần dùng mã khóa `n3-unit` và số thứ tự 1–16. Câu hỏi mang thẻ hai chữ số `n3-unit-01`…`n3-unit-16` để Lộ trình khóa học tính sao độ thuộc bài, và thẻ dạng (`kanji-reading`, `long-reading`…) để bài hằng ngày và đề thi thử xếp theo もんだい.

Ghim ngân hàng N3 làm nguồn bài hằng ngày ở cả hai lớp. Khi nguồn có thẻ bài tuần N3, bài hằng ngày chỉ lấy câu có đủ các bài gắn thẻ đã mở trong chính lớp đó, kể cả khi đang dùng chế độ Theo tỉ lệ. Từ 31/12/2026, bài đã mở nhưng lớp chưa học tới cũng không tính: chỉ lấy tới bài xa nhất mà một học viên đã mở slide hoặc giáo viên đã dạy, như chế độ Tự động; chưa ai mở bài nào thì lấy câu bài 1. Câu không có thẻ bài tuần không vào bài hằng ngày từ nguồn này. Nếu ngân hàng đang ghim chưa có câu nào đủ điều kiện, hệ thống chờ đến khi có bài mở.

## Khung 16 bài — 08/12/2026

`content/n3-syllabus.json` chốt chủ đề, mẫu ngữ pháp, kanji, nhóm từ, dạng bài đọc và câu nghe của từng bài. Một agent soạn, một agent khác soát: bỏ 3 mẫu Minna II đã dạy (〜とおりに, 〜場合は, 〜たらいい), thay 5 mẫu ít gặp bằng mẫu N3 hay gặp (〜をきっかけに, 〜において, 〜ずにはいられない…) và 29 từ quá chuyên ngành. Tổng 124 mẫu (8 mỗi bài, bài 15–16 mỗi bài 6), không trùng 111 mẫu N4 của Reng; 336 kanji N3 mỗi chữ nằm đúng một bài (22 mỗi bài, bài 15–16 mỗi bài 14). `tests/n3-syllabus.test.ts` giữ hai điều này và kiểm bài tuần đã soạn dạy đủ mẫu của bài.

Mỗi bài khoảng 100 từ, 8 mẫu, 22 kanji, 2–3 bài đọc ngắn, khoảng 45 câu luyện chia theo もんだい của đề và 4 câu nghe. Câu nghe N3 nằm trong `content/listening/n3-units.json` (audio Unreal Speech như bộ N4), rồi chép vào bài tuần.

| Bài | Chủ đề | Mẫu ngữ pháp | Kanji |
|---|---|---|---|
| 1 | Kế hoạch và thói quen học tập | 〜たびに、〜うちに、〜ついでに、〜ことになっている、〜ないうちに、Vます＋直す、〜ことにしている、〜ぶり(に) | 22 |
| 2 | Nhà ở và sinh hoạt | 〜まま、〜ところだった、〜最中に、Vます＋かける／かけの、Vます＋きる／きれない、〜おきに、〜ごとに、〜ところに／〜ところへ | 22 |
| 3 | Mua sắm và tiền bạc | 〜わりに、〜にしては、〜かわりに、〜だけでなく、〜向け／〜向き、Vます＋たて、〜にとって、Vる／Vれる＋だけ | 22 |
| 4 | Giao thông và đi lại | 〜たとたん(に)、〜によって／〜による、〜おかげで、〜せいで／〜せいか、〜ようとしない、〜から〜にかけて、〜に沿って、〜(よ)うとする | 22 |
| 5 | Sức khỏe và bệnh viện | 〜気味、〜がち、〜っぽい、〜ないで済む／〜ずに済む、〜ことだ、〜ことはない、Vます＋っぱなし、〜べきだ／〜べきではない | 22 |
| 6 | Công việc và nơi làm việc | 〜として、〜について、〜に関して／〜に関する、〜際(に)、〜上で、〜わけにはいかない、Vる＋しかない、〜てからでないと | 22 |
| 7 | Du lịch và sự kiện | 〜をはじめ(として)、〜を中心に、〜といえば、〜てはじめて、〜はずだった、〜ばよかった／〜ば〜のに、〜ように (cầu mong)、〜ほど (mức độ) | 22 |
| 8 | Sở thích và thời gian rảnh | 〜て以来、〜につれて、〜こそ、〜なんか、〜ものだ／〜たものだ、〜っけ、〜ほど〜はない、〜をきっかけに | 22 |
| 9 | Giao tiếp và phép lịch sự | 〜(さ)せていただく、お〜いただく／ご〜いただく、お〜です、〜って、〜とか (nghe đồn)、〜ということだ、〜とのことだ、〜というのは | 22 |
| 10 | Gia đình và các mối quan hệ | Vます＋合う、〜くせに、〜わけだ、〜わけではない、〜ふりをする、〜に対して、〜なんて、〜をこめて | 22 |
| 11 | Công nghệ và internet | 〜てくる／〜ていく、〜とともに、〜にしたがって、〜に加えて、〜はもちろん、〜ばかりでなく、〜を通して／〜を通じて、〜うえ(に) | 22 |
| 12 | Môi trường và thiên nhiên | 〜一方だ、〜おそれがある、〜に違いない、〜ため(に) (nguyên nhân)、〜ことから、〜に比べて、〜をもとに(して)、〜だらけ | 22 |
| 13 | Tin tức và xã hội | 〜において／〜における、〜にもかかわらず、〜とは限らない、〜どころか、〜わけがない、〜一方(で)、〜にかわって／〜にかわり、〜ものの | 22 |
| 14 | Cảm xúc và ý kiến | 〜てたまらない、〜てしょうがない／〜て仕方がない、〜てならない、〜からこそ、〜くらいなら、〜としたら／〜とすれば、〜さえ／〜さえ〜ば、〜ずにはいられない | 22 |
| 15 | Quy định và thủ tục (ôn tập 1) | 〜以上(は)／〜からには、〜こと (chỉ thị)、〜にかかわらず、〜ても仕方がない、〜ないことはない、〜としても | 14 |
| 16 | Tổng ôn và chiến lược thi | 〜というより、〜たって／〜だって、〜らしい (đúng chất)、〜に決まっている、〜もの／〜もん、〜からといって | 14 |

**Tiến độ soạn:** bài 1–5 xong ngày 08/12/2026, bài 6–16 ngày 09/12/2026, đủ 16 bài (mỗi bài 96 từ, 22 kanji, 8 mẫu — bài 15–16 có 14 kanji, 6 mẫu —, khoảng 40 slide, khoảng 46 câu luyện, 4 câu nghe N3; mỗi bài một agent soạn, một agent khác soát; slide đo ở 1280×720 không tràn). Quy ước furigana: mọi chữ ngoài danh sách kanji N5–N3 có furigana; chữ N3 của bài sau chỉ ghi khi người vừa xong N4 khó đọc (収納, 礼金, 光熱費…), từ quen như 便利, 必要, 参加 để trần; không bao giờ chỉ đáp án đúng có furigana. Nhãn phần nghe (課題理解｜…) không có furigana vì đề in nhận dạng phần theo nhãn trơn.

**Đề thi thử:** từ 09/12/2026 có hai đề Reng N3 chuẩn (`reng-n3-1`, `reng-n3-2`, 102 câu mỗi đề) cho giai đoạn thi thử ([soạn nội dung](../content-authoring.md#đề-reng-n3-chuẩn--09122026)).

Một số mẫu N3 chưa có chỗ: 〜げ, 〜に反して, 〜かと思うと, 〜っこない, 〜あまり, 〜にしても, 〜ことに (cảm xúc), 〜たところ, 〜次第. Thêm vào bài ôn hoặc ngân hàng câu khi cần.

## Phần nền N3 đã làm — 07/12/2026

- **Cấp N3 trong đề thi thử và bài hằng ngày.** `JLPT_LEVELS` có N3; cách chia bài hằng ngày có "Theo cấu trúc đề JLPT N3"; giáo viên chọn N3 khi tạo đề thi thử.
- **Cấu trúc đề N3: 102 câu, 140 phút.**
  - Chữ Hán – từ vựng 30 phút: 漢字読み 8, 表記 6, 文脈規定 11, 言い換え類義 5, 用法 5.
  - Ngữ pháp – đọc hiểu 70 phút: 文法形式の判断 13, 文の組み立て 5, 文章の文法 5, 内容理解（短文）4, 内容理解（中文）6, **内容理解（長文）4**, 情報検索 2.
  - Nghe 40 phút: 課題理解 6, ポイント理解 6, **概要理解 3**, 発話表現 4, 即時応答 9.
  - Hai dạng in đậm chỉ N3 có: thẻ `long-reading` và `listening-summary`.
  - Số câu theo đặc tả đề từ 2010. Ngày 07/12/2026 trang jlpt.jp đang bảo trì nên chưa đối chiếu được; đối chiếu lại khi có đề mẫu N3 chính thức trong `content/jlpt`.
- **Chấm điểm N3 ba phần.** Kiến thức ngôn ngữ (chữ, từ, ngữ pháp) /60, đọc hiểu /60, nghe /60. Mỗi phần sàn 19, tổng đỗ từ 95/180, lưu trên bài giao là 53%. Ngữ pháp thi chung giờ với đọc hiểu nhưng tính điểm cùng từ vựng, nên phần tính điểm lấy theo dạng câu (`JlptPart.scoring`); câu không có thẻ dạng mà có đoạn văn hoặc thẻ `reading` tính vào đọc hiểu. N5/N4 giữ hai phần như cũ. Phiếu điểm và bảng lịch sử thi thử hiện số dòng theo cấp; câu "Chưa đỗ" nêu đúng phần dưới sàn.
- **Câu nghe N3 ghi dạng bằng thẻ part.** N4/N5 đánh số `section:1…4`; N3 xếp 概要理解 thứ ba nên số thứ tự mang nghĩa khác. Câu nghe N3 dùng thẻ `listening-task`, `listening-point`, `listening-summary`, `listening-utterance`, `listening-response`. Thẻ part được ưu tiên hơn `section:N`.
- **Giới hạn số câu.** Bài hằng ngày đủ đề N3 cần 74 câu chữ và đọc cộng 10 câu nghe, tức 84 câu. Giới hạn bài hằng ngày và bài luyện tập phía sau nó nâng từ 70 lên 90. Giáo viên tự chọn câu cho bài giao vẫn tối đa 70. Đề thi thử nâng từ 100 lên 120 câu.
- **Flashcard và lịch ôn kanji theo cấp:** xem [BD kanji](kanji-practice.md#flashcard-và-lịch-ôn-kanji-theo-cấp--07122026). Dùng ngay cho kanji N4 ở giai đoạn 0.
- **Kanji N3 (336 chữ, 19 nhóm):** `/jlpt-kanji/n3`, kèm flashcard, luyện theo dạng đề và trang theo bộ ([BD kanji](kanji-practice.md#kanji-n3--07122026)). Khi soạn bài tuần, kanji của bài nên lấy từ danh sách này để thẻ ôn của bài và của trang kanji là một.
- **Đề thi thử mở đúng cấp:** ở trang Giao bài, mục Thi thử JLPT chọn sẵn cấp mà đa số câu của bài nguồn gắn thẻ (`jlpt:n3` → N3); đề chính thức theo cấp của đề.
- **Điểm thi thử của cả lớp theo ba phần:** trang theo dõi lớp có mục Thi thử JLPT với số bạn dưới sàn ở từng phần và bảng từng học viên ([BD](exam-center.md#điểm-thi-thử-của-cả-lớp--07122026)). Dùng từ đợt thi thử hằng tháng để biết buổi online nên chữa phần nào.
- **Thêm một cấp kanji chỉ cần một file.** `lib/kanji-data.ts` đọc các cấp theo thứ tự `KANJI_LEVELS`; từ ví dụ của mỗi cấp được dùng kanji của các cấp trước nó.

Migration: `20261207090000_jlpt_n3`, `20261207090100_kanji_review_cards` (đã áp dụng production 08/12/2026). Kiểm chứng: [báo cáo](../testing/n3-foundation-2026-12-07.md).

## Còn chờ

| Việc | Chờ gì |
|---|---|
| Ngân hàng bài hằng ngày N3 cho bài 6 trở đi | Soạn và soát câu trước 15/02/2027. Bài 1–5 đã có `n3-daily-units-1-5` ([mô tả](../content-authoring.md#ngân-hàng-bài-hằng-ngày-n3-bài-15--31122026)) |
| Đề mẫu N3 chính thức, đối chiếu số câu | Người dùng cung cấp đề, hoặc jlpt.jp hết bảo trì |
| Audio câu nghe N3 | Chọn giữ Unreal Speech (gói miễn phí, hội thoại N3 dài hơn) hay chuyển Azure (cần khóa) |
| Lời dẫn từng もんだい nghe N3 trên đề và quãng nghỉ trả lời của 概要理解 | Bản ghi hoặc đề N3 thật để chép lời dẫn và đo quãng nghỉ; hiện câu nghe N3 giữ lời hỏi Reng viết và nghỉ mặc định 10 giây |
| Giao một bài cho nhiều lớp | Làm khi việc giao hai lần (lớp dạy và lớp tự học) thật sự phiền |
| Số người, trình độ và lịch buổi online của nhóm | Người dùng chốt; quyết định một hay hai lớp dạy |
