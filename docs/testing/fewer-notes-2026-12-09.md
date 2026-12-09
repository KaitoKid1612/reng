# Bớt chú thích trên các trang — 09/12/2026

Người dùng thấy nhiều trang có chú thích, hướng dẫn hoặc ghi nguồn không cần thiết (ví dụ "Thứ tự nét: KanjiVG (CC BY-SA 3.0)"). Nguyên tắc mới ở [thiết kế UI](../12-ui-design.md#ít-chú-thích-09122026).

## Đã bỏ

- **Ghi nguồn và "Reng biên soạn":**
  - dòng KanjiVG ở trang Học chữ mới;
  - "Đề mẫu lấy từ jlpt.jp" và "Câu ví dụ do Reng tự viết" ở trang Kanji và Từ vựng;
  - "bài mẫu tự biên soạn" ở Bài học và trong khung bài mẫu;
  - đoạn "Reng tự biên soạn… không chép nguyên văn sách" và "Số liệu đề thi theo trang chính thức JLPT" ở trang Tạo bài;
  - "Reng tự biên soạn" ở khung câu nghe Minna.
- **Giải thích dữ liệu:** mục gập "Về danh sách này" ở trang Kanji. Link Đoán âm On từ âm Hán Việt chuyển lên dòng **Thêm:**.
- **Hướng dẫn hiển nhiên:**
  - đoạn mở đầu kiểu "Nhìn chữ… rồi lật thẻ", "Mỗi lượt 5 chữ…" (Học chữ mới, Flashcard kanji và bài học, Ghép chữ, Ôn tập, Hạng thuộc chữ);
  - các câu "Bấm vào cột…" / "Chạm, rê chuột…" trên biểu đồ;
  - mô tả cách luyện dài ở trang Từ vựng và Luyện từ vựng.
- **Lưu ý cơ chế:**
  - "Phiên luyện này không lưu điểm/tiến độ" ở luyện kana, kanji, từ vựng;
  - "Mỗi từ/chữ xuất hiện một lần trong phiên";
  - ghi chú giọng đọc của thiết bị ở bảng kana;
  - dòng gợi ý phím ở 7 màn luyện và flashcard (CSS `.practice-keys-hint` xóa).
  - Phím tắt và việc luyện tự học không lưu điểm nay ghi ở [Hướng dẫn › Ôn tập và tiến độ](/guide#learner-review).

## Giữ

- Ghi nguồn câu lấy từ đề chính thức jlpt.jp (cạnh câu, dòng 出典 trên bản in), vì đó là điều kiện dùng của jlpt.jp.
- Cảnh báo về điểm và lượt nộp (điểm lượt mới thay điểm cũ, đề tự nộp khi hết giờ).
- Nội dung pháp lý và tài khoản (đồng ý điều khoản, xóa tài khoản).
- Chú giải cần để đọc màn hình, như ý nghĩa số sao ở bản đồ khóa học.
- Phần lớn lưu ý trong khu Giảng dạy (phiên bản bài, ghi chú riêng, giữ kín đáp án), vì chúng giúp giáo viên khỏi làm sai.

## Kiểm tra

- `npm run check` 657/657, lint sạch.
- Chụp ở 1440 px: Kanji N5, Học chữ mới, Flashcard, Ghép chữ, Từ vựng N3, Luyện từ vựng (cả màn câu hỏi), Luyện kanji, Hướng dẫn. Không có lỗi trang; link Đoán âm On từ âm Hán Việt mở đúng trang.
- `e2e/jlpt-kanji.spec.ts` sửa theo link mới. E2E chưa chạy (đợt tính năng).

## Đợt 2: khu Giảng dạy và phần còn lại

- **Bỏ:**
  - mục gập "Cách Reng chọn câu mỗi ngày" ở trang lớp (trùng [Hướng dẫn › Bài luyện hằng ngày](/guide#teacher-daily));
  - mẹo dạy qua Meet ở khối Buổi dạy online và ô link Meet (trùng Hướng dẫn › Dạy qua Google Meet);
  - mô tả Thi thử JLPT ở trang Giao bài;
  - ghi chú lọc ngôn ngữ ở trang Giảng dạy;
  - cách tính bảng tỉ lệ đúng theo dạng câu ở Tiến độ;
  - hướng dẫn hộp thoại in ở trang in đề (vẫn giữ "Tập này có đáp án: chỉ dành cho giáo viên");
  - câu nhắc lại cách vào lớp ở trang Vào lớp;
  - các câu "Bấm tên bài để mở hoặc thu gọn".
- **Rút gọn:**
  - Câu cả lớp sai nhiều;
  - Mẫu ngữ pháp hay sai;
  - Lịch học;
  - điểm ước tính ở Thi thử JLPT (trang lớp của giáo viên và Tiến độ học viên);
  - bảng xếp hạng tuần;
  - mã lớp và link mời;
  - Đưa vào lớp;
  - Câu luyện kanji, Câu nghe Minna;
  - ô đoạn văn trong trình soạn câu.
- **Giữ:**
  - cảnh báo chặn xuất bản (thiếu audio);
  - quyền xem và giữ kín đáp án;
  - phiên bản bài đã giao;
  - lớp tự học;
  - ghi chú riêng của giáo viên;
  - định dạng dán bảng;
  - điều kiện kích hoạt giáo viên.
- **Kiểm tra:**
  - `npm run check` 657/657.
  - Đăng nhập giáo viên thử trên máy, chụp Giảng dạy, trang lớp, Giao bài, Tạo bài, Tiến độ ở 1440 px: không có lỗi trang.
