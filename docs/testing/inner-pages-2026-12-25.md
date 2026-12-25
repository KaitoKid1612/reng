# Các trang bên trong cùng phong cách trang chủ — 25/12/2026

Thiết kế: [UI](../12-ui-design.md#các-trang-bên-trong-25122026).

## Đã sửa

- Trang lớp của học viên và Tổng quan lớp của giáo viên: buổi online là chữ trơn hoặc khung trắng; nay là khung màu chàm, nút Google Meet màu vàng.
- Danh sách lớp, ô thống kê của lớp và số liệu Quản trị chỉ có chữ; nay có biểu tượng màu.
- Ôn lại và tiến độ ở Lớp của tôi: ba nút viền giống nhau; nay là ba ô có biểu tượng và một dòng mô tả.
- Đăng nhập, Tạo tài khoản: form đứng một mình trên máy tính; nay có hình một ngày học bên cạnh từ 960px.
- Tra ngữ pháp: các chủ đề nằm trong một khung.

## Đã kiểm tra

- axe WCAG A/AA và tràn ngang ở 360, 960 và 1440px, theme sáng và tối: Lớp của tôi, trang lớp, Giảng dạy, Tổng quan lớp, Quản trị, Đăng nhập, Tạo tài khoản, Ngữ pháp. 48 lượt, không lỗi.
- `npm run check` (chạy bốn phần song song): đạt, 731/731 test.
- `npm run test:e2e`: 54/54 với 3 worker.
- `npm run test:e2e:supabase` trên Supabase local: 57 test đạt, không có test hỏng.
- Chưa chạy `npm run build`. Không có migration.
- Kiểm tra local, chưa đưa lên production.

## Đợt 2: Giảng dạy, Tạo lớp, Giao bài

- Mỗi bài ở Giảng dạy có năm nút dàn hàng: nay còn Soạn bài, Trình chiếu và nút ba chấm.
- Ngày trống của giáo viên, trang lớp khi học viên làm hết bài: nay có khung gợi ý việc tiếp theo.
- Form Tạo lớp và Giao bài là một khối dài: nay chia phần; loại bài là thẻ chọn; hạn nộp có nút chọn nhanh.
- Danh sách lớp bấm được cả dòng; trang lớp của học viên có thanh số bài đã nộp; chủ đề ngữ pháp gập hiện ba mẫu đầu.

Đã kiểm tra:

- axe và tràn ngang ở 360, 960, 1440px, hai theme, sáu trang (có trang Giao bài): 36 lượt, không lỗi. Menu ba chấm: mở, xác nhận lưu trữ, đóng bằng Escape và chạm ngoài đều đúng ở 360 và 1440px.
- `npm run check` 731/731, `npm run test:e2e` 54/54, `npm run build`: đạt.
- `npm run test:e2e:supabase`: 57/57, chia ba phần chạy song song trên bản cuối.
- Chưa xem trên trình duyệt: khung "Bạn đã làm hết bài đang mở", vì tài khoản mẫu còn bài.

Lỗi có từ trước, tìm thấy khi chạy E2E và đã sửa:

- Bấm Tạo lớp hoặc Lưu cài đặt lớp ngay khi trang vừa hiện, trước khi JavaScript chạy: trình duyệt tải lại trang và mất chữ đã nhập. Form nay có thêm `action`, nên lượt bấm sớm vẫn được xử lý. Thử bằng cách giữ JavaScript lại 3 giây.
- Trang nhiều tab đôi khi nhảy về tab đầu sau khi lưu, vì địa chỉ mất phần `#`. `PageTabs` nay nhớ tab đã bấm.

Còn lại: sáu form khác dùng `submitKeepingFields` (thêm bài vào lớp, lịch học, chia sẻ bài, bộ bài mẫu, soạn bài tiếng Trung, hiển thị bài) chưa có phần xử lý lượt bấm sớm.
