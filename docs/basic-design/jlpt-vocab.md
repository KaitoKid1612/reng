# Basic Design — Từ vựng N4 và N3 theo chủ đề

Ngày 19/11/2026. Bối cảnh: kỳ JLPT 06/12/2026. Từ vựng N5 đã có trong bài Minna 1–25 (flashcard theo bài), còn từ vựng N4 (tương ứng Minna 26–50) chưa có nơi học trên Reng. Trang công khai, không cần tài khoản, thuộc Tự học › Tiếng Nhật.

## Căn cứ từ đề mẫu chính thức

Phần Từ vựng của hai đề mẫu N4 (`content/jlpt/official/n4-2012.json`, `n4-2018.json`):

- **もんだい3** điền từ vào câu. Phương án sai cùng loại từ và cùng cách chia, ví dụ ひえて / なおって / ぬれて / かわいて. Câu viết chủ yếu bằng kana, có dấu cách giữa các cụm.
- **もんだい4** chọn câu gần nghĩa: しゅっぱつしました ≈ でました; có khi thay bằng cả một cụm (ねぼう ≈ おきるのが おそく なる).
- **もんだい1** đọc chữ Hán (9 câu một đề), **もんだい2** viết bằng chữ Hán (6 câu).
- **もんだい5** chọn câu dùng từ đúng. Chưa làm: mỗi từ phải viết thêm 3 câu dùng sai.
- Chưa làm もんだい2: phương án sai (chữ cùng âm, chữ giống hình) cần soạn và soát cho từng từ, máy tự ghép dễ ra một từ có thật.

## Màn hình

| URL | Hành vi |
|---|---|
| `/jlpt-vocab/n4` | Hàng nút chủ đề → mỗi lần hiện **một** chủ đề (từ 26/11/2026, trước đó cả 388 từ trên một trang cao khoảng 50.000px). Từ 21/12/2026 mỗi chủ đề là một trang tĩnh: chủ đề đầu ở `/jlpt-vocab/n4`, chủ đề khác ở `/jlpt-vocab/n4/topics/<chủ đề>`, có tiêu đề và mô tả riêng, nằm trong sitemap; bỏ nút **Tất cả**; cuối chủ đề có link **Chủ đề tiếp theo**. Link cũ `/jlpt-vocab/n4#<chủ đề>` hay `#vocab-…` tự chuyển sang trang chủ đề chứa nó. Mỗi chủ đề là danh sách kẻ dòng, 2 cột trên màn hình rộng. Mỗi từ có cách viết, cách đọc, nghĩa, loại từ, âm Hán Việt (từ gốc Hán), câu ví dụ có gạch chân từ và bản dịch, từ gần nghĩa, mẹo, thẻ **Đã ra đề** kèm năm. Từ 04/12/2026 mỗi từ chia ba tầng: chữ, cách đọc và nghĩa (chữ lớn, nghĩa đậm); loại từ và Hán Việt thành thẻ nhỏ; câu ví dụ trong khung riêng có vạch trái; Gần nghĩa và Mẹo có nhãn, chữ nhỏ hơn. Nút **Đầy đủ / Chỉ từ và nghĩa** ẩn câu ví dụ và ghi chú, xếp 3 từ một hàng trên PC để lướt nhanh; trình duyệt nhớ lựa chọn. Mỗi chủ đề có link **Luyện chủ đề này** |
| `/jlpt-vocab/n4/practice?group=` | Chọn chủ đề hoặc Tất cả. Năm dạng câu chọn bốn (từ 04/12/2026; trước đó ba dạng sau và mặc định hai dạng đầu của chúng): **Chọn cách đọc chữ Hán** (もんだい1, từ viết bằng chữ Hán, phương án sai đổi âm đục, trường âm, っ, âm nhỏ ở phần chữ Hán và giữ nguyên kana đi kèm; từ ngắn như 眠る thêm cách đọc của từ khác cùng kana, độ dài gần bằng), **Điền từ vào câu** (câu có （　　）, phương án là đáp án và 3 từ sai tác giả viết sẵn), **Chọn từ gần nghĩa**, **Chọn nghĩa tiếng Việt**, **Chọn từ tiếng Nhật theo nghĩa**. Hai dạng ghi nhớ không lấy từ cùng nghĩa (準備 / 用意 đều "chuẩn bị") hay từ ghi là gần nghĩa của nhau làm phương án sai. **Cách luyện** mặc định **Như đề JLPT**: đọc chữ Hán, điền từ, từ gần nghĩa theo tỉ lệ 9 : 10 : 5 của hai đề mẫu N4, xếp theo thứ tự của đề; từ không hỏi được một dạng nhường chỗ cho dạng khác; đầu câu ghi もんだい của dạng đó. **Tự chọn dạng câu** cho chọn các dạng, các dạng thay phiên nhau. Sau khi bấm Kiểm tra, đáp án đúng có ✓, lựa chọn sai có ✗, kèm câu đầy đủ, bản dịch và nghĩa. Nút **Không biết** (15/12/2026) hiện đáp án đúng mà không phải đoán, câu tính sai và vào danh sách câu sai. Có kết quả, danh sách câu sai, luyện lại câu sai. Không lưu điểm |

Bố cục danh sách không dùng lưới card giống thẻ kanji, mà kẻ dòng như trang từ vựng trong sách ([thiết kế UI](../12-ui-design.md#ô-tập-viết--nét-nhận-diện-18112026)).

## Dữ liệu và luật

`content/vocab/n4.json`, kiểm tra bằng Zod ở `lib/jlpt-vocab-schema.ts` khi build:

- Mỗi từ có `word`, `reading` (kana), `group`, `pos` (danh từ, danh từ + する, động từ, tính từ い/な, phó từ, từ ngoại lai, cụm từ), `meaning`, `hanViet` (chỉ từ gốc Hán), `example` `{ja, vi, choices}`, `similar`, `tip`, `paper`.
- Câu ví dụ có đúng một `[[...]]`, là từ ở dạng câu cần. `choices` gồm 3 từ sai, khác đáp án và khác nhau. Kanji trong câu và phương án chỉ được lấy từ danh sách kanji N5/N4 của Reng.
- `paper` khớp danh sách `N4_PAPER_WORDS` (từ đề mẫu, dạng từ điển); test chặn nếu thiếu hoặc thừa.
- Toàn bộ do Reng viết, không chép câu sách hay đề. Mỗi phần dữ liệu được một agent khác soát độc lập: cách đọc, nghĩa, âm Hán Việt, và chỉ một phương án đúng.
- Dạng gần nghĩa lấy phương án sai từ từ cùng loại trước. Từ không có `similar` được hỏi dạng kế tiếp, nên mỗi từ vẫn xuất hiện một lần trong phiên.

| Tình huống | Kết quả |
|---|---|
| Cấp khác `n4`, `n3` | 404 |
| `group` không có | Luyện tất cả chủ đề |
| Chỉ chọn dạng gần nghĩa | Chỉ hỏi các từ có từ gần nghĩa |

Kiểm chứng: `tests/jlpt-vocab.test.ts`, `e2e/jlpt-vocab.spec.ts`; kết quả ở [báo cáo](../testing/jlpt-vocab-2026-11-19.md).

## Từ vựng N3 bổ sung — 09/12/2026

16 bài N3 dạy 1.534 từ mới; N3 giả định người học biết khoảng 3.700 từ. `/jlpt-vocab/n3` bổ sung **555 từ N3 thường gặp chưa có ở bài nào**, chia 24 chủ đề (sinh hoạt, nhà cửa, ăn uống… động từ ghép, phó từ, từ tượng thanh, thời gian và số lượng). Trang và cách luyện giống N4, khác ở:

- `content/vocab/n3.json`, cùng schema N4, không có `paper` (chưa có đề mẫu N3 trong Reng): trang không có dòng chú thích nào dưới nút chuyển cấp (từ 09/12/2026 cả N4 cũng bỏ dòng giải thích thẻ Đã ra đề).
- Câu ví dụ viết như đề N3: chữ Hán và kana bình thường, **không dấu cách**. Kanji trong câu và phương án lấy từ danh sách N5, N4, N3 của Reng; từ có chữ ngoài danh sách viết bằng kana.
- Tên phần ghi kiểu sách đề N3: 問題1, 問題3, 問題4 (N4 vẫn ghi もんだい). Tỉ lệ Như đề giữ 9 : 10 : 5; đề N3 thật là 8 : 11 : 5, chênh một câu.
- Không trùng từ của bài mẫu (Minna 1–50 và N3 bài 1–16, so cả chữ viết lẫn cách đọc) hay của danh sách N4; test chặn. Từ đồng âm khác nghĩa vẫn giữ (身長 / 慎重).
- Hai trang có hàng nút **Từ vựng N4 / Từ vựng N3**. Thẻ Từ vựng ở trang Tự học ghi N4–N3 và vẫn dẫn tới N4.

Soạn: 4 agent mỗi agent 6 chủ đề, mỗi phần một agent khác soát (phương án sai đúng ra cũng điền được, cách đọc, Hán Việt, từ gần nghĩa sai, cấp độ). Gộp bỏ 27 từ trùng giữa các phần và 30 từ đã có trong bài Minna. Kiểm chứng: [báo cáo](../testing/n3-vocab-2026-12-09.md).
