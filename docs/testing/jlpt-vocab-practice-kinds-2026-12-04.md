# Luyện từ vựng N4: thêm dạng câu và chế độ Như đề — 04/12/2026

Người dùng hỏi trang `/jlpt-vocab/n4/practice` có ít dạng bài không. Thiết kế: [BD](../basic-design/jlpt-vocab.md).

## Đối chiếu với đề

Phần Từ vựng của hai đề mẫu N4 (`content/jlpt/official/n4-2012.json`, `n4-2018.json`, đếm theo thẻ `mondai:`):

| もんだい | Dạng | 2012 | 2018 | Trước 04/12 | Sau 04/12 |
|---|---|---|---|---|---|
| 1 | Đọc chữ Hán | 9 | 9 | Không | Có |
| 2 | Viết bằng chữ Hán | 6 | 6 | Không | Không |
| 3 | Điền từ | 9 | 10 | Có | Có |
| 4 | Gần nghĩa | 5 | 5 | Có | Có |
| 5 | Cách dùng | 5 | 5 | Không | Không |

Trước đây trang luyện được khoảng 15/35 câu của phần này, nay khoảng 24/35. もんだい2 và もんだい5 cần soạn phương án cho từng từ rồi soát độc lập, nên để sau kỳ thi 06/12/2026.

## Thay đổi

- `lib/vocab-practice.ts`:
  - **Chọn cách đọc chữ Hán:** phương án sai lấy từ `buildReadingTraps` (`lib/reading-traps.ts`, cùng bộ tạo của trang luyện Kanji), chỉ giữ cách đọc còn nguyên kana nhìn thấy (お của お祝い, る của 眠る). Từ có phần chữ Hán ngắn thiếu phương án thì thêm cách đọc của từ khác cùng kana đi kèm, ưu tiên độ dài gần bằng (皿: さら / ざら / てら / かべ), như đề thật (楽しかった cạnh いそがしかった, かなしかった). 330/356 từ có chữ Hán có câu đọc; 26 từ còn lại và từ viết bằng kana được hỏi dạng khác.
  - **Chọn từ tiếng Nhật theo nghĩa:** đề là nghĩa tiếng Việt, phương án là từ cùng loại.
  - Hai dạng ghi nhớ bỏ phương án sai trùng một nghĩa với đáp án hoặc được ghi là gần nghĩa của nhau. Trước đây dạng Chọn nghĩa có thể đưa 用意 "chuẩn bị (sẵn đồ dùng)" làm phương án sai cho 準備 "chuẩn bị".
  - **Như đề:** chỉ tiêu mỗi dạng theo tỉ lệ 9 : 10 : 5, làm tròn theo phần dư lớn nhất (10 câu ra 4 / 4 / 2). Dạng ít từ hỏi được (gần nghĩa: 98/394 từ) được chọn trước; dạng thiếu từ nhường chỗ cho dạng khác; câu xếp theo thứ tự của đề.
- `components/vocab/vocab-practice.tsx`: **Cách luyện** (Như đề JLPT mặc định, Tự chọn dạng câu), tiêu đề cho hai dạng mới, đầu câu ghi もんだい1/3/4.

## Kiểm chứng

- Thử trên dữ liệu (script tạm, không lưu): câu đọc của 25 từ đầu và các từ ngắn (眠る, 皿, 血, 苦い, 真面目, 売り場); phân bố dạng theo từng chủ đề ở Như đề (chủ đề Từ ngoại lai không có chữ Hán: 17 điền từ, 4 gần nghĩa).
- `tests/jlpt-vocab.test.ts` thêm 1 test: câu đọc giữ okurigana, đủ 4 phương án khác nhau, hơn 300 từ có câu đọc; dạng chọn từ không có phương án trùng nghĩa; Như đề 24 câu ra 9 / 10 / 5 theo thứ tự đề, không lặp từ; chủ đề không có chữ Hán vẫn đủ câu.
- `e2e/jlpt-vocab.spec.ts` 3/3 (chạy riêng): test cũ chọn Tự chọn dạng câu; test mới làm trọn 10 câu Như đề của chủ đề Cảm xúc, đúng hết, thứ tự tiêu đề 4 đọc, 4 điền, 2 gần nghĩa. Cả bộ E2E chưa chạy lại sau lần sửa chữ và CSS cuối: một lần chạy cả bộ lỗi hàng loạt cả ở trang không liên quan (kana, bài học), giống dev server của E2E bị hỏng giữa chừng, và người dùng chọn để hôm sau chạy.
- `npm run check` 587/587; `npm run build` thành công.
- Trình duyệt (dev server riêng), 1280 sáng và 390 tối: màn chọn, câu đọc sau khi Kiểm tra, câu chọn từ theo nghĩa. axe WCAG 2 A/AA 0 lỗi, không tràn ngang, không lỗi console. Ảnh đầu cho thấy hai lựa chọn Cách luyện nằm cạnh nhau làm nhãn dài gãy ba dòng; đã xếp dọc (`.group-options.vocab-mode-options`) và kiểm lại.
