# Làm mới giao diện — 22/12/2026

Thiết kế: [UI](../12-ui-design.md#làm-mới-giao-diện-22122026).

- So sánh ảnh chụp trước/sau của trang chủ bằng Chromium trên Next dev local. Kiểm tra các lối vào lớp, giảng dạy, tự học và bố cục thẻ dùng chung.
- Bốn trang `/`, `/self-study`, `/for-teachers`, `/join-class` ở 360, 768 và 1440px, theme sáng và tối: 24 lượt kiểm tra, không tràn ngang và không lỗi `color-contrast` (axe).
- Trang chủ học viên với API tài khoản và kế hoạch học mô phỏng, ở 360 và 1440px, cả hai theme: không tràn ngang và không lỗi `color-contrast`.
- `npm run check`: đạt định dạng, ESLint, TypeScript và 707/707 test. Lượt đầu sandbox làm test tiến trình con audio dry-run thất bại; chạy lại có quyền cần thiết đã đạt.
- `npm run test:e2e`: 49/52 ở lượt chạy 4 worker. Ba test Kanji thất bại ở lượt đầu; chạy lại toàn bộ `e2e/jlpt-kanji.spec.ts` với một worker đạt 11/11, gồm cả ba test trên. Các test điều hướng đạt ở lượt đầu.
- Kiểm tra local, không có thay đổi production. Trang học viên được kiểm tra bằng dữ liệu mô phỏng, chưa kiểm tra giao diện đăng nhập bằng tài khoản thật.
