# Đề không hạn, bớt chú thích, thanh dưới đáy — 25/12/2026

Thiết kế: [trang Luyện đề](../basic-design/exam-center.md), [UI](../12-ui-design.md).

## Đã sửa

- Đề mở từ thư viện và đề mở lại không còn hạn. `publish_jlpt_mock_exam` vẫn đòi giờ đóng nên `publishOpenEndedExam` gỡ hạn ngay sau khi mở bằng `update_assignment`; không cần migration. Đề công bố điểm sau hạn giữ hạn 30 ngày. Đề đã mở trước ngày này giữ hạn cũ.
- Bỏ "vẫn nộp được", "(nộp muộn)" ở bài luyện, "(bạn)" ở bảng tuần và các phần trong ngoặc không cần thiết. Bài kiểm tra vẫn ghi nộp muộn.
- Thanh dưới đáy trên điện thoại không còn lẫn ô nền bo góc của menu máy tính.

## Đã kiểm tra

- `npm run check`: đạt, 731/731 test.
- `npm run test:e2e:supabase` trên Supabase local: 57/57 (hai phần 19 và 38); chạy lại 18 test ở ba tệp sau lần sửa cuối, đạt.
- `npm run test:e2e`: 54/54. Lượt chạy cùng lúc với bộ Supabase, bản build và `npm run check` có 3 test quá giờ chờ trang; chạy riêng thì đạt hết.
- `npm run build`: đạt.
- Thanh dưới đáy: Chromium ở cỡ iPhone 13 và SE, ba vai trò. Chưa thử trên iPhone thật.
