# Basic Design — Luyện kanji theo bài

Ngày 30/10/2026. Yêu cầu nguồn: KANJI-01/02 trong [yêu cầu](../01-requirements.md), giai đoạn 5 trong [lộ trình](../09-roadmap.md). Bối cảnh: pilot dạy tiếng Nhật theo trình tự Minna no Nihongo; học viên luyện JLPT N5/N4.

## Mục tiêu và nguyên tắc

Học viên luyện chữ Hán của chính các từ đã học trong bài, giáo viên đưa được câu kanji vào bài giao và luyện hằng ngày mà không cần nguồn dữ liệu ngoài.

- Dữ liệu là từ vựng giáo viên soạn trong bài: cột kanji là mặt chữ, cột kana là cách đọc duy nhất được chấp nhận. Không tự suy cách đọc (theo [luật chấm](../07-exercises-and-grading.md)), không nhập KANJIDIC2/KanjiVG ở bước này.
- Từ được luyện khi cột kanji có ít nhất một chữ Hán; mục chỉ có kana (こんにちは, ノート) bị bỏ qua. Bài 11 mẫu có 37 từ như vậy.
- Câu kanji trong ngân hàng câu là câu chọn/điền thường, nên giao bài, luyện hằng ngày, sổ lỗi, ôn tập và báo cáo "câu cả lớp sai nhiều" dùng lại nguyên cơ chế hiện có.

## Ba bước triển khai

| Bước | Nội dung | Trạng thái |
|---|---|---|
| K1 | Luyện kanji theo bài cho học viên; giáo viên sinh câu kanji vào ngân hàng câu | **Đã triển khai 30/10/2026** |
| K2 | Thẻ chữ Hán: âm Hán Việt, nghĩa, âm on/kun, từ ví dụ lấy từ các bài đã học; trang kanji theo bài Minna hoặc cấp N5/N4; ôn bằng thẻ SRS loại `kanji` | **Trang cấp N5/N4 đã triển khai 18/11/2026** ([mục dưới](#kanji-n5n4-theo-cấp--18112026)), dữ liệu Reng tự biên soạn; còn trang theo bài Minna và thẻ SRS `kanji` |
| K3 | Thứ tự nét và tập viết, chấm từng nét | **Đã triển khai 08/12/2026** trong trang Học chữ mới ([mục dưới](#học-chữ-mới-từng-lượt-thứ-tự-nét-và-tập-viết--08122026)), dữ liệu KanjiVG; chấm từng nét từ 09/12/2026 ([mục dưới](#làm-học-kanji-vui-hơn--09122026)) |

## Màn hình K1

| URL | Người dùng | Hành vi |
|---|---|---|
| /kanji/[lessonId]?version= | Khách (bài công khai), học viên (bài của lớp) | Chọn dạng câu và số câu → làm từng câu → biết đúng/sai ngay kèm mặt chữ, cách đọc, nghĩa → kết quả, danh sách câu sai → luyện lại câu sai. Không lưu điểm |
| /lessons/[id] | Mọi người đọc được bài | Nút "Luyện kanji (N từ)" khi bài có từ viết bằng chữ Hán |
| /classes/[id] | Học viên lớp tiếng Nhật | Mỗi bài đã mở có link "Luyện kanji" theo đúng phiên bản lớp dùng |
| /teach/lessons/[id]/edit | Giáo viên | Mục Câu luyện có nút "Tạo câu kanji cho N từ" |

Ba dạng câu (học viên chọn một hoặc nhiều; mỗi từ xuất hiện một lần trong phiên, các dạng luân phiên):

1. **Đọc chữ:** hiện 留学生, học viên gõ romaji ra hiragana りゅうがくせい.
2. **Nhận mặt chữ:** hiện "りょうしん — bố mẹ", chọn 1 trong 4 mặt chữ lấy từ cùng bài.
3. **Hiểu nghĩa:** hiện 封筒, chọn nghĩa tiếng Việt.

Bài chỉ có một từ kanji thì câu chọn chuyển thành câu đọc vì không có gì để so.

## Chấm cách đọc

Bỏ qua khoảng trắng, dấu 〜 của trợ số/hậu tố và dấu 。 cuối; katakana tính như hiragana. Ví dụ đáp án "〜にん" nhận "にん", "いい てんきですね" nhận "いいてんきですね". Cách đọc khác với cột kana (じん cho 〜人) là sai, kể cả khi đúng ở từ khác.

## Câu kanji trong ngân hàng câu

Nút của giáo viên tạo cho mỗi từ chưa có câu kanji: một câu điền (Hiragana, đáp án là cột kana đã bỏ 〜) và một câu chọn mặt chữ (4 lựa chọn từ các từ kanji khác trong bài). Câu được gắn thẻ `kanji` và `kanji:<mã từ>` để không tạo lại cho cùng từ; giáo viên xem, sửa hoặc xóa như câu thường rồi lưu nháp và xuất bản. Không vượt giới hạn 200 câu của bài.

## Ngoại lệ

| Tình huống | Kết quả |
|---|---|
| Bài tiếng Trung hoặc bài chưa có từ viết bằng chữ Hán | Trang luyện báo chưa có từ để luyện; reader và trang lớp tiếng Trung không hiện link |
| Học viên không thuộc lớp, bài/phiên bản không đọc được | 404 như các trang bài học khác |
| Bấm Kiểm tra khi chưa nhập/chọn | Nhắc nhập cách đọc hoặc chọn đáp án, không chấm |
| Không nhớ cách đọc hoặc chữ (từ 15/12/2026) | Nút **Không biết** cạnh Kiểm tra: hiện đáp án đúng (bỏ lựa chọn đang chọn), tính câu sai, đưa vào danh sách câu sai với dòng "Bạn chọn Không biết" để luyện lại. Cùng nút ở Luyện kana và Luyện từ vựng N4–N3 |
| Bài đã đủ 200 câu luyện | Không thêm câu, báo cho giáo viên |

## Luyện chữ Hán cho lớp tiếng Trung — 03/11/2026

Cùng màn hình và ba dạng câu phục vụ bài tiếng Trung. Từ vựng bài soạn bằng trình soạn tiếng Trung có chữ Hán và pinyin, nên mọi từ có cả hai đều được luyện:

- Đọc chữ: gõ pinyin có dấu thanh. Ô nhập nhận số thanh (`lao3shi1` → `lǎoshī`). Phiên luyện không chấm điểm nên bỏ qua hoa/thường, khoảng trắng giữa âm tiết và dấu chấm cuối, nhưng vẫn tính dấu thanh.
- Nhận mặt chữ và hiểu nghĩa như tiếng Nhật; chữ hiện theo giản thể hoặc phồn thể của bài.
- Trang bài tiếng Trung có "Luyện chữ Hán (n từ)", trang lớp tiếng Trung có "Luyện chữ Hán" cạnh Đọc bài và Flashcard. Đường dẫn vẫn là `/kanji/[lessonId]`; lớp tiếng Nhật giữ nguyên chữ "Luyện kanji".

## Ngoài K1

- Lưu kết quả phiên tự luyện, thẻ SRS loại `kanji` (bảng `srs_cards` đã cho phép loại này; RPC ôn tập cần cho tạo thẻ kanji lần đầu và đưa vào hàng ôn) và hiển thị trong lịch sử học tập.
- Dữ liệu chữ (K2): khuyến nghị giáo viên tự biên soạn âm Hán Việt và nghĩa tiếng Việt (KANJIDIC2 chủ yếu có nghĩa tiếng Anh); nếu dùng KANJIDIC2 cho âm on/kun thì phải duyệt giấy phép CC BY-SA, ghi công trên /sources theo [quy định dữ liệu mở](../10-risks-costs-and-licenses.md).
- Thứ tự nét (K3): KanjiVG theo CC BY-SA 3.0, chủ dự án chọn dùng ngày 08/12/2026, ghi công trên /sources; từ 09/12/2026 ô tập viết chấm từng nét bằng chính đường nét KanjiVG.

## Kanji N5/N4 theo cấp — 18/11/2026

Phục vụ kỳ JLPT 06/12/2026: học viên N5 (Nguyên) và N4 (Việt) học kanji theo cấp, không phụ thuộc bài đã mở. Trang công khai, không cần tài khoản, nằm trong Tự học › Tiếng Nhật.

| URL | Hành vi |
|---|---|
| `/jlpt-kanji/n5`, `/jlpt-kanji/n4` | Chuyển cấp N5/N4 → hàng nút nhóm, mỗi lần hiện **một** nhóm (như trang từ vựng N4, từ 26/11/2026; mục gập **Về danh sách này** bỏ ngày 09/12/2026) → mỗi nhóm một lưới thẻ chữ: chữ to, âm Hán Việt, nghĩa, âm On, âm Kun, 1–4 từ ví dụ (cách đọc, nghĩa), mẹo nhớ, thẻ **Đã ra đề** kèm từ và năm đề mẫu đã hỏi. Mỗi nhóm có link **Luyện nhóm này** |
| `/jlpt-kanji/[level]/practice?group=` | Chọn nhóm (hoặc Tất cả) → dùng lại màn hình luyện K1 trên từ ví dụ của nhóm: đọc chữ (giống もんだい1), nhận mặt chữ (giống もんだい2), hiểu nghĩa. Mỗi từ một lần (学校 có ở cả 学 và 校). Không lưu điểm |

Dữ liệu và luật:

- `content/kanji/n5.json` (105 chữ, 11 nhóm) và `content/kanji/n4.json`, kiểm tra bằng Zod ở `lib/jlpt-kanji.ts` khi build. JLPT không công bố danh sách kanji từ năm 2010, nên danh sách là các chữ thường dạy cho mỗi cấp, và phải chứa mọi chữ mà phần chữ Hán của đề mẫu chính thức cấp đó đã hỏi.
- Từ ví dụ chỉ được dùng kanji cùng cấp hoặc cấp dưới (từ N4 dùng được chữ N5), phải chứa chính chữ đó; N4 không lặp chữ N5. Cách đọc từ bằng kana. Âm On viết katakana, âm Kun viết hiragana, okurigana trong ngoặc (`たか(い)`).
- Âm Hán Việt, nghĩa, từ ví dụ và mẹo nhớ do Reng tự viết. Không chép mẹo từ sách hoặc trang khác; không dùng KANJIDIC2. Mẹo chỉ gọi tên những bộ phận có thật trong chữ.
- `paper` (thẻ Đã ra đề) không sửa tay. `npm run kanji:paper` tính lại từ もんだい1 (từ được đánh dấu để đọc) và もんだい2 (đáp án đúng) phần 文字・語彙 của `content/jlpt/official`. Test so sánh với đề, sai một chữ là lỗi. Trang không tải đề mẫu.

| Tình huống | Kết quả |
|---|---|
| Cấp khác n5/n4/n3 | 404 (`dynamicParams = false`) |
| `group` không có | Luyện tất cả các nhóm của cấp |
| Nhóm chỉ có một từ | Câu chọn chuyển thành câu đọc như K1 |

## Học kanji dễ hơn: quy luật Hán Việt, chữ dễ nhầm, bẫy cách đọc — 18/11/2026

Nguồn ý tưởng:
- Các chương trình học kanji phổ biến (WaniKani, Remembering the Kanji) học theo bộ phận chữ kèm mẹo nhớ. Reng đã có mẹo nhớ theo bộ phận chữ.
- Phân tích phần chữ Hán của 4 đề mẫu chính thức trong `content/jlpt/official`:
  - もんだい2 lấy chữ trông giống làm phương án sai (来/采/木/未, 学校/宇校/学枚, 貸/貨/資/質) hoặc chữ cùng chủ đề (青/黒/赤/白).
  - もんだい1 lấy cách đọc biến âm (ふべん/ぶべん/ふへん/ぶへん, ちいさい/ちさい).
- Lợi thế riêng của người Việt: âm Hán Việt.

| Phần | Hành vi |
|---|---|
| `/jlpt-kanji/han-viet` | Bảng quy luật âm cuối Hán Việt → đuôi âm On (-c → く/き, -t → つ/ち, -p → trường âm, -ng/-nh → trường âm, -n/-m → ん, nguyên âm + u/o → trường âm, nguyên âm + i/y → い, một nguyên âm → không có đuôi ん/く/つ). Bảng phụ âm đầu → hàng kana (c/k/qu/kh/gi và h → か/が, ng → が, nh → に/じ, đ → た/だ, t → さ/ざ, th, ch/tr, s/x, b/ph, m, l). Mỗi quy luật có tới 4 ví dụ, tỉ lệ đúng và toàn bộ ngoại lệ, đếm khi build trên dữ liệu N5+N4 (`lib/han-viet-rules.ts`). Có thêm mục âm biến khi ghép chữ (っ, ん + h → b/p) |
| Thẻ chữ | Mục **Dễ nhầm với**: 1–3 chữ trông giống, mỗi chữ kèm âm Hán Việt, nghĩa và nét phân biệt (`lookalikes`, Reng tự viết) |
| Trang luyện | Mặc định chọn hai dạng giống đề: **Chọn cách đọc** (phương án sai sinh bằng `lib/reading-traps.ts`: đục/trong, bỏ hoặc thêm trường âm, っ, ゅ/ゆ, ち/し; ưu tiên ghép hai lỗi thành lưới 2×2 như đề) và **Nhận mặt chữ** (phương án sai thay một rồi hai chữ của từ bằng chữ dễ nhầm, thiếu thì lấy từ khác cùng nhóm, giống phương án cùng chủ đề của đề) |

Luật:

- Quy luật chỉ được đưa lên trang khi đúng ít nhất 3/4 số chữ có âm On; test chặn nếu dữ liệu đổi làm tỉ lệ tụt. Phụ âm d, v, g, n, r không theo một hàng ổn định nên không có trong bảng. Trang nói rõ đục/trong (か hay が) không đoán được.
- Bẫy cách đọc chỉ sinh từ hiragana. Âm p chỉ sinh sau っ hoặc ん; không thêm trường âm trước ん. Từ tiếng Trung (pinyin) và từ katakana không có bẫy: dạng Chọn cách đọc không hiện ở lớp tiếng Trung, và từ katakana lấy cách đọc của từ khác làm phương án.
- Dạng Chọn cách đọc cũng có ở trang luyện kanji theo bài (K1), nhưng ở đó không được chọn sẵn.

Kiểm chứng: `tests/kanji-practice.test.ts`, `e2e/kanji.spec.ts`; kết quả ở [rà soát 30/10](../testing/code-review-2026-10-30.md).

## Học theo bộ thủ và chữ cùng phần âm — 30/11/2026

Người dùng thấy học từng chữ theo chủ đề chưa đủ, muốn học theo bộ. Lựa chọn của người dùng: **thêm tab Theo bộ**, giữ tab Theo chủ đề (nhóm chủ đề gắn với từ vựng và cách đề hỏi, và còn 6 ngày tới kỳ thi 06/12/2026 nên không đổi cách ôn đang dùng).

| URL | Hành vi |
|---|---|
| `/jlpt-kanji/n5/radicals`, `/jlpt-kanji/n4/radicals` | Cùng chuyển cấp như trang chủ đề, thêm nút **Theo chủ đề / Theo bộ** ở cả hai trang. Hàng nút bộ ("人・亻 Nhân (11)"), mỗi lần hiện một bộ: chữ bộ to, tên Hán Việt, nghĩa, câu "chữ có bộ này thường liên quan tới …", số chữ, **Luyện bộ này**. Ở N4 có thêm "Đã học ở N5" (chữ N5 cùng bộ, link tới thẻ). Bộ chỉ có một chữ ở cấp đó gom vào nhóm **Bộ khác**; thẻ chữ ghi bộ của nó |
| Thẻ chữ (cả hai tab) | Thêm dòng **Bộ** (dạng bộ, tên, nghĩa) và, nếu có, **Cùng âm** (chữ cùng phần âm và âm On chung) |
| `/jlpt-kanji/[level]/practice?radical=<số bộ>` | Luyện các từ của các chữ thuộc bộ đó; tiêu đề "Luyện kanji N4: bộ Nhân 人・亻", nút Xem mẹo nhớ quay về đúng bộ |
| `/jlpt-kanji/han-viet#cung-phan-am` | Mục 4 **Chữ cùng phần âm**: 10 nhóm (門問聞 モン, 持時 ジ, 池地 チ, 経軽 ケイ, 先洗 セン, 代貸 タイ, 市姉 シ, 記起 キ, 動働 ドウ, 反飯 ハン), mỗi nhóm kèm âm Hán Việt, âm On từng chữ và một câu giải thích |

Dữ liệu và luật:

- Mỗi chữ trong `content/kanji/n5.json`, `n4.json` có `radical`: số bộ Khang Hy theo trường `kRSUnicode` của Unicode Unihan 16.0 (tra một lần lúc soạn, không đưa Unihan vào repo). 292 chữ thuộc 120 bộ; 60 bộ có từ hai chữ trở lên, gom 232 chữ.
- `content/kanji/radicals.json`: 120 bộ, mỗi bộ có dạng Khang Hy, dạng biến thể trong chữ (人 → 亻, 水 → 氵, 辵 → 辶, 艸 → 艹…), tên Hán Việt và nghĩa do Reng viết. Bộ chỉ để tra từ điển (一 丨 丶 丿 乙 亅 二 亠 八 冂 十) có `structural`: trang nói rõ các chữ trong nhóm không cùng nghĩa và xếp các bộ này sau các bộ có nghĩa.
- `content/kanji/phonetic-families.json`: chỉ nhận nhóm mà **mọi** chữ đều là chữ N5/N4 có âm On chung ghi trong thẻ; kiểm tra lúc build. Nhóm chỉ gần âm (主 住 注: シュ, ジュウ, チュウ) không đưa vào.
- Bộ khác trong từ điển Nhật đôi khi xếp khác Khang Hy (ví dụ 聞 thuộc bộ Nhĩ 耳, không phải Môn 門); trang theo Khang Hy vì đó là cách tra từ điển chữ Hán.

## Flashcard và lịch ôn kanji theo cấp — 07/12/2026

Phục vụ giai đoạn ôn N4 trước khi học N3 ([BD N3](n3-course.md)): trước đây trang Kanji N5/N4 chỉ có luyện theo dạng đề, không lưu gì, nên chữ đã học không được hẹn ôn lại.

| URL | Hành vi |
|---|---|
| `/jlpt-kanji/[level]/cards` | Flashcard mọi chữ của cấp; `?group=` chỉ một nhóm; các nút nhóm gập trong **Đổi nhóm chữ (n nhóm)** để thẻ và nút Lật thẻ hiện ngay màn hình đầu, chọn nhóm xong mục tự gập lại (08/12/2026). Mặt trước là chữ, cỡ 96px (80px trên điện thoại); lật ra cách đọc On・Kun, **ÂM HÁN VIỆT – nghĩa**, các từ ví dụ (chữ, cách đọc, nghĩa), nút Nghe đọc từ ví dụ đầu. Phím như flashcard từ vựng (cách để lật, ← →, 1–4 chấm). Khách lật được thẻ, có link đăng nhập; học viên chấm Quên/Khó/Nhớ/Dễ, Reng hẹn ngày ôn. Cấp không có trả 404 |
| `/jlpt-kanji/[level]` | Nút **Flashcard** cạnh Luyện kanji; mỗi nhóm có link **Flashcard** cạnh Luyện nhóm này |
| `/review` | Thẻ kanji đến hạn ôn chung với thẻ từ vựng và sổ lỗi, đầu thẻ ghi "Kanji N4" |
| `/progress` | Số thẻ ghi "thẻ từ vựng và kanji" |

Dữ liệu: thẻ là `srs_cards` loại `kanji`, `source_id` `jlpt-kanji-<cấp>`, `item_id` là chữ. Lần chấm đầu tạo thẻ như thẻ từ vựng (migration `20261207090100_kanji_review_cards` sửa `record_review`, trước đó chỉ cho tạo thẻ `vocab`). API `/api/reviews` nhận `kind: "kanji"`, kiểm tra chữ có trong cấp. Chữ bị bỏ khỏi file dữ liệu thì thẻ cũ không còn hiện ở Ôn tập. Bảng `kanji_entries` vẫn chưa cần, vì dữ liệu kanji nằm trong `content/kanji`.

## Kanji N3 — 07/12/2026

Cho nhóm ôn N3 kỳ 07/2027 ([BD N3](n3-course.md)). `/jlpt-kanji/n3` cùng các trang theo bộ, luyện và flashcard như N5/N4; nút cấp có thêm **Kanji N3**, thẻ ở Tự học đổi thành **Kanji N5–N3**.

- **Danh sách 336 chữ.** JLPT không công bố danh sách, nên lấy bảng N3 thường dùng (bảng của Jonathan Waller, tanos.co.uk, 367 chữ), bỏ 33 chữ Reng đã xếp ở N5/N4, thêm 公 (bảng đó xếp N4 nhưng N4 của Reng chưa có). Lượt soát 07/12/2026 thấy 無 (無理, 無料) không có ở cấp nào nên thêm vào N3 theo cùng lý do: 336 chữ. Chỉ dùng danh sách cấp; không dùng âm đọc hay nghĩa của KANJIDIC.
- **19 nhóm chủ đề**, ví dụ Con người và gia đình, Cảm xúc và mong muốn, Suy nghĩ và phán đoán, Công việc, tiền bạc và kinh tế, Xã hội, luật pháp và an toàn.
- **Bộ thủ** theo `kRSUnicode` của Unihan (Unicode 18). Kiểm tra lại cả 292 chữ N5/N4: khớp hết. Danh mục bộ thêm 27 bộ (几, 卩, 厂, 幺, 弋, 彐, 彡, 戈, 支, 殳, 疋, 皿, 米, 网, 羊, 舛, 舟, 艮, 衣, 角, 辛, 酉, 非, 面, 革, 飛, 髟), tổng 147.
- **Nội dung Reng tự viết**: âm Hán Việt, nghĩa, âm On/Kun, 2–3 từ ví dụ, mẹo nhớ, chữ dễ nhầm (305/336 chữ có). Năm agent soạn theo nhóm, năm agent khác soát chéo từng trường; sau đó bỏ các âm hiếm như 権 ゴン, 政 ショウ, 末 バツ.
- **Từ ví dụ chỉ dùng chữ N5, N4, N3.** Vì vậy một số từ thường gặp ở đề N3 chưa vào được, vì có chữ mà bảng xếp N2: 結婚 (結), 準備 (準), 階段 (階), 保険 (保), 簡単 (簡), 掃除 (掃). Mẹo nhớ có nhắc vài từ trong số này.
- **Chưa có thẻ Đã ra đề**: Reng chưa có đề mẫu N3 chính thức, nên dòng giải thích thẻ ẩn khi cấp chưa có chữ nào được đánh dấu. `lib/kanji-paper.ts` có mục N3 rỗng.
- **Trang theo bộ** của N3 ghi "Đã học ở N5 và N4"; mỗi chữ đã học link về trang bộ thủ của đúng cấp của chữ đó.
- **Chưa đổi:** trang Đoán âm On từ âm Hán Việt và các tỉ lệ của nó vẫn tính trên N5+N4.

Kiểm chứng ở [báo cáo](../testing/n3-foundation-2026-12-07.md#kanji-n3).

## Học chữ mới từng lượt, thứ tự nét và tập viết — 08/12/2026

Người dùng thấy học kanji trên Reng chán và khó theo: trang cấp giống một cuốn từ điển. Mở một nhóm là ra ngay cả lưới thẻ, mỗi thẻ có đủ âm On, âm Kun, bộ, chữ cùng âm, từ, mẹo, chữ dễ nhầm. Không có lộ trình, không xem được nét viết, không biết mình đã thuộc bao nhiêu chữ. Các app học kanji khác thì cho học vài chữ một lượt, từng chữ một, kiểm tra ngay rồi hẹn ôn. Người dùng chọn làm cả ba: **lộ trình học**, **thứ tự nét và tập viết** (KanjiVG), **làm gọn thẻ chữ**.

| URL | Hành vi |
|---|---|
| `/jlpt-kanji/[level]/learn` | **Học chữ mới.** Mỗi lượt 5 chữ, lấy theo thứ tự nhóm chủ đề; học viên đã đăng nhập bỏ qua chữ đã có thẻ ôn (học ở đây hoặc chấm ở flashcard). Hàng ô chữ của lượt, bấm để nhảy giữa các chữ. Mỗi chữ một màn hình: hoạt hình viết từng nét kèm số nét (nút **Xem lại nét viết**), nghĩa (to), âm Hán Việt (một dòng), mẹo nhớ, các từ ví dụ có nút Nghe, ô **Tập viết**, rồi **Xem thêm** gập âm On・Kun, bộ, chữ cùng âm, chữ dễ nhầm, đề đã hỏi. Sau chữ cuối là **Kiểm tra nhanh**, rồi màn kết quả |
| `?group=<nhóm>` | Chỉ học các chữ của nhóm đó; hàng nút nhóm như trang flashcard, nút đầu là **Theo thứ tự** |
| `?from=<vị trí>` | Lượt bắt đầu từ vị trí đó trong thứ tự học. Nút **Học 5 chữ tiếp** dùng tham số này nên khách học tiếp được mà không cần lưu gì |
| `/jlpt-kanji/[level]` | Nút chính **Học chữ mới**, sau đó **Flashcard**, **Luyện dạng đề**. Mỗi nhóm có **Học nhóm này** (nút chính), **Luyện đề**, **Flashcard**. Bỏ nút Theo chủ đề / Theo bộ; từ 09/12/2026 link **Đoán âm On từ âm Hán Việt** nằm ở dòng **Thêm:** cạnh hai trò chơi; mục gập Về danh sách này đã bỏ. Trang theo bộ (`/radicals`) giữ nguyên |
| Thẻ chữ (trang cấp và trang theo bộ) | Chỉ hiện chữ, nghĩa (đậm), âm Hán Việt (nhỏ), từ ví dụ, mẹo nhớ, thẻ Đã ra đề. Phần còn lại vào **Xem thêm: âm On・Kun, bộ, chữ dễ nhầm** (`components/kanji/kanji-details.tsx`) |

Kiểm tra nhanh (`lib/kanji-learning.ts`):

- Mỗi chữ ba câu, theo ba vòng: **Chữ này nghĩa là gì?** (chữ → "HÁN VIỆT – nghĩa"), **Từ này đọc thế nào?** (một từ ví dụ, ưu tiên từ hai chữ trở lên; phương án sai là bẫy cách đọc như trang luyện), **Chữ nào đúng?** (âm Hán Việt và nghĩa → chữ; phương án sai ưu tiên chữ dễ nhầm, ví dụ 土 / 士 / 工 / 上). Thiếu phương án thì lấy của chữ khác trong lượt, rồi của cả cấp.
- Bấm một phương án là chấm ngay, có âm báo đúng/sai; phím 1–4 chọn, Enter sang câu. Câu sai quay lại sau 3 câu, cho tới khi đúng.
- Kết quả: từng chữ đúng ngay hay sai mấy lần. Học viên đã đăng nhập được lưu lịch ôn tự động: chấm lần đầu theo số lần sai (0 → Nhớ, 1 → Khó, từ 2 → Quên), qua `/api/reviews` loại `kanji` như flashcard, nên chữ yếu quay lại Ôn tập sớm hơn. Thẻ đã có lịch từ tab khác vẫn tính là đã học. Lưu lỗi thì hiện lý do và nút **Lưu lại** (giữ mã yêu cầu, không tính hai lần). Khách thấy lời mời đăng nhập.
- Từ 24/12/2026 màn kết quả (`components/kanji/kanji-learn-result.tsx`) mở đầu bằng một thẻ: câu nhận xét, **Đã học x/y chữ** của cấp, nhóm hoặc bộ kèm thanh tiến độ, và dấu hoa đỏ đóng xuống khi lịch ôn đã lưu. Đúng hết ngay lần đầu thì có hiệu ứng chúc mừng. Số chữ chỉ tăng khi đã lưu xong; lưu lỗi thì **Lưu lại** là nút chính.
- Học hết thì trang báo đã học hết và dẫn tới Ôn tập, Flashcard.

Thứ tự nét và tập viết:

- Dữ liệu: `content/kanji/strokes.json`, đường nét từng chữ theo thứ tự viết, lấy từ KanjiVG bản r20260714 (CC BY-SA 3.0) bằng `npm run kanji:strokes -- --source <kanjivg-YYYYMMDD.xml.gz>`. Script chỉ đọc file bản phát hành đã tải và chỉ ghi file JSON này; chỉ lấy dạng chuẩn của chữ, bỏ các biến thể. Đủ 628 chữ N5–N3. File khoảng 0,5 MB nên chỉ đọc ở server (`lib/server/kanji-strokes.ts`): trang học chỉ gửi đường nét của 5 chữ trong lượt.
- Hoạt hình: mỗi nét là một path `pathLength=1`, vẽ dần bằng `stroke-dashoffset`, nét sau chờ nét trước. Số nét đặt ngay sau điểm đầu của nét, ngược hướng viết; số nào chạm số trước thì xoay sang chỗ thoáng, và có viền màu nền để đọc được khi nằm trên nét khác. Khi bật giảm chuyển động (`prefers-reduced-motion`), các nét hiện ngay kèm số.
- Ô tập viết: viết bằng ngón tay, bút hoặc chuột trên chữ mờ (tắt được). Có **Xoá nét cuối**, **Viết lại**, **So với chữ mẫu** (phủ chữ mẫu có số nét lên nét của học viên). Từ 09/12/2026 mặc định **chấm từng nét** (xem mục dưới); bỏ chọn "Chấm từng nét" thì viết tự do, Reng chỉ đếm số nét so với chữ mẫu ("Bạn viết 2/3 nét").
- Ghi công: trang /sources (KanjiVG, tác giả, bản, giấy phép, phần dữ liệu trích theo CC BY-SA 3.0) (link Nguồn dữ liệu ở chân mọi trang; dòng "Thứ tự nét: KanjiVG" cuối trang học bỏ ngày 09/12/2026).

| Tình huống | Kết quả |
|---|---|
| Cấp khác n5/n4/n3 | 404 |
| `group` không có | Học theo thứ tự của cả cấp |
| `from` vượt quá hoặc phía sau đã học hết | Lượt quay về chữ chưa học đầu tiên; ở cuối danh sách, lượt chỉ có các chữ còn lại |
| Học viên đã học hết cấp hoặc nhóm | Báo đã học hết, link Ôn tập và Flashcard |
| Chữ không có đường nét | Hiện chữ trong ô viết, không có ô tập viết (dữ liệu hiện có đủ cả 628 chữ; test chặn nếu thiếu) |

Không đổi: trang luyện theo dạng đề, flashcard, trang theo bộ, quy luật Hán Việt, dữ liệu chữ. Không cần migration: thẻ `kanji` và RPC đã có từ 07/12/2026.

Kiểm chứng: [báo cáo](../testing/kanji-learn-2026-12-08.md).

## Làm học kanji vui hơn — 09/12/2026

Người dùng thấy học kanji chưa vui, nhờ tham khảo các app khác. Đã xem: Ringotan (viết từng nét, app chấm ngay và nét "bắt" vào chữ mẫu), Kanji Cook / Kanji Puzzle / Kanji Drop (ghép bộ thành chữ), Kanji Shot / HACK KANJI (thử thách tính giờ, nối đôi), WaniKani (mỗi chữ lên hạng). Người dùng chọn làm cả bốn, theo thứ tự: **chấm nét khi tập viết**, **trò ghép bộ**, **thử thách 60 giây**, **hạng thuộc chữ**. Kiểm chứng: [báo cáo](../testing/kanji-fun-2026-12-09.md).

### Chấm từng nét khi tập viết

Ô tập viết ở trang Học chữ mới chấm mỗi nét ngay khi nhấc tay (`lib/kanji-stroke-grading.ts`):

| Học viên viết | Reng làm |
|---|---|
| Đúng nét đang cần viết | Nét "bắt" vào nét mẫu, chuyển màu xanh; thanh tiến độ "n/tổng nét" |
| Nét ngược chiều | Nét hiện đỏ rồi mờ đi; "Nét n viết ngược chiều…"; vòng tròn nhấp nháy ở chỗ đặt bút |
| Một nét về sau | "Đó là nét k. Giờ cần viết nét n…"; vòng tròn đặt bút |
| Nét không khớp | "Nét n chưa khớp…"; vòng tròn đặt bút |
| Sai lần thứ hai (hoặc bấm **Gợi ý nét**) | Nét cần viết tự vẽ ra mờ trên ô |
| Xong chữ | "Xong chữ X! Đúng ngay từ lần đầu a/b nét", chữ nảy nhẹ, 1–3 sao: 3 sao nếu nét nào cũng đúng ngay; 2 sao nếu sai lần đầu nhiều nhất 1 nét hoặc đúng ngay từ 70% số nét; còn lại 1 sao |

Cách chấm: nét của học viên bỏ các điểm cách nhau dưới 2 đơn vị (rung tay), rồi lấy 24 điểm đều theo chiều dài, so với nét mẫu KanjiVG trên lưới 109×109. Nét qua khi khoảng cách trung bình ≤ 12, hai đầu nét lệch ≤ 20 và chiều dài bằng 0,4–2,2 lần nét mẫu (nét ngắn hơn 12 tính như dài 12 để chấm được nét chấm). Một nét về sau khớp hơn hẳn (lệch dưới 60% nét đang cần) thì báo sai thứ tự. Đo trên cả 628 chữ: mọi nét mẫu qua; nét viết lệch kiểu tay người (thu nhỏ hoặc phóng to 5–10%, lệch 2–5 đơn vị, rung ±1,5) qua 99,9%; viết nét sau thay cho nét đang cần luôn bị báo sai thứ tự. Unit test giữ các ngưỡng này.

Bỏ chọn **Chấm từng nét** để viết tự do như cũ (đếm số nét, So với chữ mẫu). Ô chữ mờ vẫn tắt được; khi tắt, học viên vẫn phải viết gần đúng vị trí trong ô vì Reng chấm theo vị trí. Kết quả chấm không lưu, chỉ dùng trong lượt viết.


### Trò ghép chữ

| Đường dẫn | Nội dung |
|---|---|
| `/jlpt-kanji/[level]/build` | Mỗi ván 10 chữ ngẫu nhiên của cấp (`?group=` chỉ lấy một nhóm). Mỗi câu hiện **ÂM HÁN VIỆT – nghĩa** và 6 mảnh: các bộ phận của chữ (bộ dùng hai lần như 木 trong 林 có hai mảnh) và bộ của chữ khác cùng cấp mà chữ này không dùng. Dưới mảnh ghi tên bộ thủ (亻 Nhân) hoặc âm Hán Việt nếu mảnh là một chữ trong danh sách (白 Bạch). Chọn mảnh rồi bấm **Ghép**: đúng thì chữ hiện ra, mỗi bộ một màu trùng màu mảnh và ô ghép, kèm mẹo nhớ; mảnh sai viền đỏ, rung và tự bỏ chọn, "Chưa đúng: X không có trong chữ này"; chọn đúng nhưng thiếu thì "còn thiếu n mảnh". Sai 2 lần thì có **Xem đáp án**. Hết ván: số chữ ghép đúng ngay, 1–3 sao (cùng luật với ô tập viết), **Chơi ván mới**, **Học chữ mới**. Phím 1–6 chọn mảnh, Enter để ghép hoặc sang câu tiếp |
| `/jlpt-kanji/[level]` | Nút **Ghép chữ** cạnh Luyện dạng đề |
| Màn kết quả Học chữ mới | Nút **Chơi ghép chữ** |

Dữ liệu: `content/kanji/parts.json` (do `npm run kanji:strokes` sinh cùng `strokes.json`, cùng bản KanjiVG) ghi các bộ phận cấp ngoài cùng của chữ và nét thuộc mỗi bộ. Chỉ giữ chữ tách gọn thành 2–4 bộ, mọi nét nằm trong một bộ có tên, và tên bộ là ký tự font tiếng Nhật nào cũng hiển thị (bỏ ký tự mở rộng hiếm như 𠂊, 㐬 và mã riêng của KanjiVG). Có 425/628 chữ chơi được: N5 46/105 (chữ N5 phần lớn chỉ có một bộ như 日 人), N4 131, N3 248. Vì nhiều nhóm N5 chỉ có 1–2 chữ ghép được, các nhóm không có link Ghép chữ riêng. Không lưu kết quả.

### Thử thách 60 giây

| Đường dẫn | Nội dung |
|---|---|
| `/jlpt-kanji/[level]/challenge` | Màn đầu: luật chơi, chọn **60 giây, tính kỷ lục** (mặc định) hoặc **Không tính giờ, 20 câu**, kỷ lục của bạn nếu có, nút **Bắt đầu**. Câu hỏi là ba dạng của bài kiểm tra Học chữ mới (nghĩa của chữ, cách đọc của từ, chọn chữ theo âm Hán Việt), xen lẫn, ngẫu nhiên. Bấm (hoặc phím 1–4) là trả lời ngay; đúng hiện 0,25 giây, sai hiện đáp án đúng 1,1 giây rồi tự sang câu. Đúng: +1 điểm, +2 giây; đúng liền 5 câu trở lên mỗi câu ×2 điểm (nhãn **×2** cạnh chuỗi). Sai: −3 giây, mất chuỗi. "+2"/"−3" bay lên cạnh đồng hồ; đồng hồ đỏ khi còn ≤ 10 giây. Hết giờ (hoặc hết 20 câu): điểm, số câu đúng/sai, chuỗi dài nhất, **Kỷ lục mới!** khi vượt kỷ lục cũ, danh sách **Chữ cần ôn lại** (chữ đã trả lời sai), **Chơi lại**, **Học chữ mới**. `?group=` chỉ hỏi chữ của một nhóm |
| `/jlpt-kanji/[level]` | Nút **Thử thách 60 giây** cạnh Ghép chữ |
| Màn kết quả Học chữ mới | Nút **Thử thách 60 giây** |

Mỗi ván Reng chia sẵn 90 câu (30 chữ ngẫu nhiên × 3 dạng, chia lại khi nhóm ít chữ), đủ cho một phút có cộng giờ (`lib/kanji-challenge.ts`). Kỷ lục chỉ tính chế độ 60 giây, lưu trong trình duyệt theo cấp (và nhóm), không lưu lên máy chủ và không vào lịch ôn. Chế độ không tính giờ dành cho ai cần làm chậm (WCAG 2.2.1).

### Hạng thuộc chữ

| Đường dẫn | Nội dung |
|---|---|
| `/jlpt-kanji/[level]/progress` | Học viên: khối **Đã thuộc a/b chữ**, thanh màu theo hạng (hạng cao bên trái), chú giải 5 hạng kèm số chữ; **Học chữ mới**, **Ôn tập**. Mỗi nhóm một lưới ô chữ tô màu theo hạng, "x/y đã thuộc", huy hiệu **Thuộc cả nhóm** khi mọi chữ của nhóm từ Đã thuộc trở lên; thuộc cả cấp thì có dòng chúc mừng. Bấm ô chữ mở thẻ chữ ở trang cấp. Khách: lời mời đăng nhập và lưới chữ chưa tô |
| `/jlpt-kanji/[level]` | Nút **Hạng thuộc chữ**; hai trò chơi chuyển xuống một dòng link **Trò chơi: Ghép chữ từ các bộ · Thử thách 60 giây** |
| `/jlpt-kanji/[level]/learn` | Học viên có link **Hạng thuộc chữ** cạnh thanh tiến độ |

| Hạng | Điều kiện (độ ổn định FSRS của thẻ ôn) |
|---|---|
| Chưa học | Chưa có thẻ trong lịch ôn |
| Mới học | dưới 7 ngày |
| Đang nhớ | 7 đến dưới 30 ngày |
| Đã thuộc | 30 đến dưới 120 ngày |
| Thuộc lâu | từ 120 ngày |

Độ ổn định là số ngày ước tính trước khi dễ quên, có sẵn trong `scheduler_state` của `srs_cards` (`lib/kanji-mastery.ts`); không thêm bảng hay migration. Ôn đúng đúng hẹn: chữ chấm Nhớ lần đầu lên Đang nhớ sau lần ôn thứ hai (~ngày 2), Đã thuộc sau ~2 tuần, Thuộc lâu sau ~2 tháng; quên (Quên) thì độ ổn định giảm và chữ tụt hạng. Kiểm tra bằng tài khoản demo trên Supabase local với 12 thẻ N5 chèn tạm (đã xoá sau khi xem).

## Học chữ mới theo bộ thủ

Tab **Theo bộ** trên trang cấp mở danh mục bộ thủ. **Học bộ này** mở lượt tối đa 5 chữ của bộ ở cấp đang xem, kể cả bộ chỉ có một chữ. Lượt tiếp theo giữ bộ đã chọn. Thẻ học liên kết về danh mục và dùng màu để đối chiếu thành phần với nét của chữ khi có dữ liệu KanjiVG. Các chữ còn lại hiện bộ thủ và mẹo nhớ.

## Mỗi nhóm một trang — 21/12/2026

Trang cấp và trang theo bộ chứa mọi nhóm rồi ẩn các nhóm khác: Kanji N3 là 2,1 MB HTML, khoảng 15.000 phần tử, dù người học chỉ xem một nhóm. Nay mỗi nhóm là một trang tĩnh, vẫn để máy tìm kiếm đọc được:

| Địa chỉ | Nội dung |
|---|---|
| `/jlpt-kanji/[level]` | Nhóm đầu tiên; hàng nút nhóm là link sang trang của nhóm khác |
| `/jlpt-kanji/[level]/groups/[group]` | Các nhóm sau, tiêu đề "Kanji N4 nhóm …" và mô tả riêng |
| `/jlpt-kanji/[level]/radicals` | Bộ đầu tiên |
| `/jlpt-kanji/[level]/radicals/[radical]` | Các bộ sau (`bo-9`, …) và **Bộ khác** (`bo-khac`) |

- Không còn nút **Tất cả**. Link **Nhóm tiếp theo** / **Bộ tiếp theo** ở cuối trang.
- Link tới một thẻ (Hạng thuộc chữ, Đoán âm On, Đã học ở N5, thẻ học chữ mới) và nút quay lại danh sách ở trang luyện, flashcard, ghép chữ, thử thách đi thẳng tới trang nhóm hoặc bộ (`lib/jlpt-list-pages.ts`).
- Link cũ `#<nhóm>`, `#bo-…`, `#kanji-…` ở trang đầu tự chuyển sang trang đang giữ nhóm hoặc thẻ đó.
- Các trang nhóm nằm trong sitemap; trang lớn nhất còn lại là Bộ khác của N3, 339 KB (39 KB nén).
