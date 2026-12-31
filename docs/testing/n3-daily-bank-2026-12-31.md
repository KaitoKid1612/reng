# Ngân hàng bài hằng ngày N3, bài 1–5 — 31/12/2026

Khi rà Reng trước ngày lớp N3 bắt đầu (04/01/2027), mô phỏng cho thấy để Tự động thì mỗi ngày Reng chỉ lấy câu của một bài tuần (49–55 câu). Với 20 câu mỗi ngày, câu lặp lại từ ngày thứ ba. Người dùng đồng ý soạn ngân hàng riêng cho bài 1–5.

## Đã làm

`content/review-banks/n3-daily-units-1-5.json`: 549 câu, gồm 249 câu của bài tuần 1–5 và 300 câu mới ([mô tả](../content-authoring.md#ngân-hàng-bài-hằng-ngày-n3-bài-15--31122026)).

## So sánh bằng mô phỏng

Dùng chính hàm chọn câu của Reng, 20 câu mỗi ngày trong 5 tuần đầu, giả định học viên mở bài mỗi ngày:

| | Tự động (trước) | Ngân hàng mới |
|---|---|---|
| Ngày đầu tiên có câu lặp | 3 | 6 |
| Số câu mới trong tuần 1 | 49 | 109 |
| Số câu mới mỗi tuần sau đó | 50 | 67–95 |

Hai câu giống nhau cách nhau ít nhất 3 ngày. Tính cả tuần nghỉ Tết (6 tuần), mỗi câu gặp trung bình 1,8 lần.

## Soát nội dung

Mỗi bài có một agent soạn và một agent khác soát. Người soát giải 60 câu từ bản không có đáp án trước khi mở đáp án.

| Bài | Khác đáp án | Câu được sửa | Sửa gì |
|---|---|---|---|
| 1 | 0/60 | 5 | Câu văn gượng, câu ことにしている gần giống câu của bài |
| 2 | 0/60 | 3 | Hạn gia hạn hợp đồng, 「ドアの前にかける」, một lời giải nói quá |
| 3 | 0/60 | 10 | Ngữ cảnh yếu ở 売れ行き, câu gần giống bài tuần hoặc đề thi, một câu ★ có thứ tự thứ hai |
| 4 | 0/60 | 1 | Lời giải |
| 5 | 0/60 | 8 | がまんし気味 cũng chấp nhận được, câu gần giống ví dụ của bài, thì của động từ trong bài đọc |

Các câu viết lại ở bài 1, 2, 3 và 5 được đọc lại thêm một lần.

## Kiểm tra

- `tests/n3-daily-bank.test.ts`: câu bài tuần trong ngân hàng giống bản gốc, mỗi bài có 60 câu mới, đáp án trải đều, không trùng đề Reng N3, không bị nhận nhầm là đề thi, mỗi tuần có ít nhất 60 câu mới.
- Nạp thử vào hai lớp cùng tên với production trên Supabase local (kết thúc bằng ROLLBACK): cả hai lớp lấy bài hằng ngày từ ngân hàng này, vẫn 20 câu mỗi ngày. Khi có hai lớp trùng tên, lệnh dừng và không ghi gì.

## Sau khi nạp lên production

Đọc lại production ngày 31/12/2026: cả hai lớp dùng đúng ngân hàng (549 câu, 22 audio đã đăng ký, 20 câu mỗi ngày). Lớp **JLPT N3 – 07/2027** đã mở cả 16 bài từ 16/12, còn học viên chưa mở bài nào, nên nguồn mới sẽ trộn câu bài 1–5. Chế độ Tự động vốn theo tiến độ lớp, ngân hàng được chọn thì chỉ theo ngày mở bài.

Đã sửa trong `lib/server/daily-practice.ts`: ngân hàng có thẻ bài tuần cũng theo tiến độ lớp. Thử trên Supabase local với hai lớp mở đủ 16 bài mà chưa ai học: chỉ lấy 109 câu của bài 1.

## Còn lại

- Chưa có câu nghe mới: bài hằng ngày vẫn dùng 22 câu nghe của bài tuần.
- Bài 6 mở ngày 15/02/2027 và cần ngân hàng tiếp theo.
