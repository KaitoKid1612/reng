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
