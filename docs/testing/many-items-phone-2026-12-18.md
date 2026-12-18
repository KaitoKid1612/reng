# Trang nhiều dữ liệu trên điện thoại — 18/12/2026

Yêu cầu: xem các trang khi có nhiều lớp, nhiều bài, nhiều dạng câu hỏi hiện trên điện thoại có ổn không, và kiểm lại các nhận xét giao diện trước đó.

## Dữ liệu thử (chỉ ở máy, không đụng production)

- Một giáo viên có 9 lớp, tên dài tới 70 ký tự, cả lớp tiếng Trung; lớp chính có 15 học viên, 46 bài, 23 bài học.
- Một học viên ở cả 9 lớp, 26 bài đã nộp hoặc đang làm.
- Một bài có đủ sáu dạng câu: trắc nghiệm có đoạn đọc dài, nghe chọn hình, chép chính tả, điền, ghép 8 cặp, sắp xếp 9 mảnh. Một đề 98 câu.
- Tài khoản kiểm thử cũ ở 216 lớp và dạy 513 lớp.

Đo ở 360 × 740 và 390 × 844: tràn ngang, chữ bị cắt, nút bị thanh Nộp bài che, số màn hình phải lướt. Làm hết bài sáu dạng câu rồi nộp, xem trang kết quả.

## Kết quả và đã sửa

| Trang | Trước | Sau |
|---|---|---|
| Lớp của tôi, 216 lớp, 390px | 41,5 màn hình | 4,9 |
| Giảng dạy, 513 lớp | 67 | 4,5 |
| Lớp học (danh sách lớp đã tạo) | 82 | 3,3 |
| Trang lớp, 15 học viên | 5,4 | 4,4 |
| Lớp của tôi, 9 lớp, 360px | 5,4 | 5,0 |

- Danh sách lớp (Lớp đang học, Lớp đang dạy, Các lớp đã tạo), Bài tập khác và bảng học viên chia trang, có ô tìm.
- Cùng một bài trong ba lớp tự học hiện ba dòng giống hệt ở Hôm nay học gì: nay hiện một lần, có tên lớp.
- Đáp án câu ghép 8 cặp là một đoạn chữ dài nối bằng "→" và "·": nay mỗi cặp một dòng.
- Ô điểm ở trang kết quả trên màn 360px ép chữ còn 140px, câu "Còn 5 điểm nữa là đạt" xuống 4 dòng: vòng điểm nhỏ lại, còn 2 dòng.

Không trang nào tràn ngang; không câu hỏi nào bị thanh Nộp bài che mất nút; câu ghép có đủ nghĩa trong ô chọn.

## Còn lại, chưa sửa

- Câu đọc hiểu JLPT có đoạn văn dài khoảng 5 màn hình điện thoại; đó là độ dài của đề thật.
- Đã sửa cùng ngày (lượt sau): trang một học viên của giáo viên mở sẵn bài nộp gần nhất (7 màn hình) nay gập lại, còn 2,2 màn hình; lời giải thích nút "Chấp nhận câu trả lời này" hiện một lần; mở lại bài đang làm dở: đáp án đầu ở y=727 trên màn 390×844 (trước 822, dưới thanh Nộp bài), đề bài hiện ngay ở 360×640.
- Ôn tập: câu nghe trong sổ lỗi có nút Trả lời ở y=1391 trên màn 390×844 (gần hai màn hình). Nay hàng nút dính đáy, trên thanh điều hướng (y=728). Vẫn giữ hai bước chọn rồi bấm Trả lời để chạm nhầm không bị chấm ngay.

## Kiểm lại nhận xét trước

- "Trang chủ đưa bài cũ nhất lên đầu" là đúng thiết kế: bài đang làm dở đứng trước, xếp theo hạn, nên bài trễ lâu nhất đứng đầu. Bỏ nhận xét này.
- "Cả lớp đều có nhãn đỏ" là do dữ liệu mẫu: cả 5 học viên đều bỏ hai bài luyện gần nhất. Lớp thử 15 người có nhãn khác nhau. Bỏ nhận xét này.

Kiểm thử tự động: `npm run check` đạt 697 bài, E2E thường 51/51, E2E Supabase 57/57 (hai bài câu ghép đổi sang kiểm từng cặp một dòng).

Chưa kiểm tra trên điện thoại thật: các số trên là Chromium giả lập cỡ màn hình.
