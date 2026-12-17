# Trang ngắn lại, tìm bài nhanh — 17/12/2026

## Vì sao

Người dùng báo nhiều trang quá dài và nhiều chữ thừa: muốn tìm một bài phải lướt mãi. Đo bằng dữ liệu thử cục bộ giống một lớp N3 đã học ba tháng (5 học viên, 16 bài, 62 bài giao, 45 ngày luyện tập hằng ngày).

## Số đo

Chiều cao trang tính bằng số màn hình: máy tính 1440×900, điện thoại 390×844. Trang có tab đo ở tab mở sẵn.

| Trang | Máy tính trước → sau | Điện thoại trước → sau |
|---|---|---|
| Đọc bài (N3 bài 1) | 18,5 → 2,4 | 35,2 → 3,9 |
| Hướng dẫn | 15,8 → 1,1 | 29,4 → 1,2 |
| Bài học công khai | 13,1 → 1,9 | 27,1 → 3,6 |
| Tạo bài mới | 9,3 → 1,4 | 24,8 → 2,7 |
| Ngữ pháp của lớp | 14,1 → 1,7 | 21,8 → 2,3 |
| Trang lớp (giáo viên) | 8,9 → 1,5 | 14,1 → 2,8 |
| Giao bài | 7,3 → 2,4 | 12,7 → 2,9 |
| Từ vựng N3 | 5,4 → 2,7 | 11,8 → 4,9 |
| Sổ lỗi | 7,5 → 2,1 | 11,1 → 2,8 |
| Âm Hán Việt | 4,3 → 1,8 | 9,5 → 3,4 |
| Kanji N3 | 3,7 → 2,1 | 9,1 → 4,2 |
| Trang lớp (học viên) | 5,0 → 2,1 | 7,7 → 3,0 |
| Soạn bài | khoảng 5,9 → 2,9 | 7,0 → 3,9 |
| Một học viên | 4,6 → 3,3 | 6,7 → 4,3 |
| Giảng dạy | 3,2 → 2,0 | 5,9 → 3,2 |
| Sửa lỗi hiển thị | 3,1 → 1,7 | 5,9 → 2,9 |
| Tiến độ | 3,2 → 1,7 | 5,4 → 2,8 |

Không đổi đáng kể: Cho giáo viên (4,6 màn hình điện thoại), Pinyin (4,4), Bảng chữ cái (3,9), Lớp của tôi (3,8 → 3,3), Tài khoản (3,5).

## Cách làm

- Tab cho trang nhiều phần, danh sách chia trang có ô tìm, khối phụ gập lại. Quy tắc chung ở [thiết kế UI](../12-ui-design.md#trang-dài-nhiều-chữ-26112026-17122026).
- Giao bài: từ 20 câu trở lên, câu chia nhóm gập (trước là từ 60).
- Lớp của tôi không liệt kê lại bài đã nằm ở Hôm nay học gì.
- Tạo bài mới mở ở bài mẫu đầu tiên chưa tạo.
- Trang lớp của học viên mở ở tab Bài học khi không còn bài tập cần làm.

## Lỗi tìm thấy và đã sửa trong lúc làm

| Lỗi | Nguyên nhân | Cách sửa |
|---|---|---|
| Tab Tổng quan mất nội dung ở Tiến độ và trang lớp | `PageTabs` ghép nội dung theo thứ tự, mà React Server Components trải phẳng `<>…</>` | Ghép theo `id` với `PageTabPanel` |
| Tiến độ tràn ngang trên điện thoại | Tiêu đề cột bảng xếp hạng không xuống dòng (lỗi có từ trước) | Cho xuống dòng, giảm lề ô |
| `npm run build` trên máy báo "Unable to load published lessons" | Supabase cục bộ đang tắt; trang `/lessons` đọc dữ liệu lúc build | Bật lại Supabase cục bộ. Bản trên Vercel không bị |

## Kiểm chứng

- Bấm thật ở 1440 và 390: mọi tab, link tới tiêu đề cũ, ô tìm không dấu, nút chuyển trang, chọn cả nhóm câu rồi đổi tab, nút Quay lại, không tràn ngang.
- Xem thêm ở 1280, 1920 và 360: không tràn ngang.
- `npm run check`: 682 test đạt. `npm run build`: đạt. E2E công khai: 50/50 đạt.
- E2E có đăng nhập: 55 kịch bản đều đạt, sau khi sửa kịch bản cho biết mở tab và khối gập (`openTab`, `openAssignForm` trong `e2e-supabase/support.ts`). Lượt chạy đủ cuối đạt 42, hỏng 4, bỏ qua 9 vì phụ thuộc ca hỏng; bốn file đó chạy lại sau khi sửa đạt 22/22. Chưa chạy lại cả bộ trong một lượt sau lần sửa này.
