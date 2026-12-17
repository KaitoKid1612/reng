# Quản lý từ trang web, trang chính mới và tốc độ — 17/12/2026

Yêu cầu: giáo viên và quản trị viên sửa, xóa được bài tập và lớp mà không cần SQL; giao diện đẹp, có lý do để quay lại; kiểm tra xem tốc độ có vấn đề không.

Hành vi: [thiết kế cơ bản](../basic-design/teaching-service.md#quản-lý-từ-trang-web--17122026), [thiết kế giao diện](../12-ui-design.md#trang-chính-giữ-người-học-17122026).

## Tốc độ

Đo trên bản build production ở máy, Supabase cục bộ, cùng dữ liệu mẫu (học viên 76 bài tập, 274 câu trong sổ lỗi). "Lượt gọi" là số lần máy chủ hỏi cơ sở dữ liệu cho một lần mở trang; "nối tiếp" là chuỗi dài nhất các lượt phải chờ nhau. Trên production mỗi lượt còn cộng thêm độ trễ mạng giữa máy chủ và cơ sở dữ liệu, nên số lượt quyết định tốc độ nhiều hơn thời gian đo ở máy.

| Trang | Lượt gọi trước | Lượt gọi sau | Nối tiếp trước → sau |
|---|---|---|---|
| `/mistakes` | 146 | 8 | 10 → 6 |
| `/classes` | 136 | 24 | 12 → 12 |
| `/review` | 115 | 8 | 8 → 5 |
| `/progress` | 38 | 34 | 10 → 8 |
| `/classes/[id]` | 41 | 38 | 12 → 9 |
| `/assignments/[id]` | 13 | 10 | 10 → 6 |
| `/teach` | 35 | 26 | 16 → 8 |
| `/teach/classes/[id]` | 39 | 38 | 12 → 8 |
| `/admin/classes`, `/admin/assignments`, `/admin/accounts` | chưa có | 4 | 3 |

- `/mistakes` từng có 8055 phần tử và 1197 KB HTML; nay 1179 phần tử, 865 KB (128 KB khi nén).
- Trang chủ khi đã đăng nhập từng giật mạnh lúc tải (CLS 0,722; ngưỡng tốt là dưới 0,1); nay 0,003.
- Sau khi sửa, các trang đo đều có CLS từ 0 đến 0,008 và LCP 0,4–0,9 giây (mạng 9 Mbps, trễ 80 ms, CPU chậm 4 lần).

Giới hạn: chưa đo trên production. CLS trước khi sửa chỉ ghi cho trang chủ: lần đo đầu, script gắn thêm bộ đếm ở mỗi trang nên số của các trang sau bị nhân lên; số "sau" ở trên đo bằng script đã sửa.

## Kiểm chứng

- Màn hình 1280, 1440, 1920 và 390, nền sáng và tối: trang chủ, lớp, ôn tập, sổ lỗi, tiến độ, kết quả, giảng dạy và các trang quản trị; thêm trang chủ của học viên chưa có lớp.
- Thao tác thật ở 1440 và 390: mở hộp thoại, sửa hạn, xóa bài, bấm Khôi phục trong thông báo; không có lỗi console.
- Test cơ sở dữ liệu (`tests/assignment-management-migration.test.ts`): quyền, trạng thái, giữ bài nộp sau khi xóa và khôi phục, cờ nộp muộn, nhật ký.
- E2E Supabase: giáo viên đổi tên, dời hạn, xóa và khôi phục bài; quản trị viên tìm và sửa lớp, bài tập, tài khoản, khóa tài khoản.

Kết quả: `npm run check` đạt (693 test). E2E thường đạt 50/50. E2E Supabase chạy trọn bộ đạt 54, hỏng 1; sau khi sửa, chạy lại ba tệp liên quan (lớp học, quản trị, đề thi thử) đạt 12/12, không chạy lại trọn bộ.

E2E tìm ra ba lỗi, đã sửa:

- Đóng hộp thoại bằng Esc không trả focus về nút đã mở (`components/ui/dialog.tsx`).
- Trang kết quả đạt bị kéo ngang khoảng một giây trên điện thoại khi dấu hoa đóng xuống (389px trên màn 360px; nay 360px).
- Vùng thông báo chung có `role="status"` trùng với dòng trạng thái của từng trang; đổi sang `aria-live`.
