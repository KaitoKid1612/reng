# Giao diện điện thoại, máy tính và tốc độ — 21/12/2026

Yêu cầu: tìm chỗ giao diện chưa hợp lý trên điện thoại và máy tính, và cải thiện tốc độ ở phần mã (phần cấu hình máy chủ không đổi được).

Thiết kế: [giao diện](../12-ui-design.md#trang-chính-giữ-người-học-17122026), [chi tiết](../detail-design/teaching-service.md#giao-diện-và-tốc-độ--21122026).

## Cách làm

- Bản build production ở máy (`next start`), Supabase local, tài khoản thử nhiều dữ liệu: học viên ở 9 lớp (52 bài), giáo viên 9 lớp (lớp chính 15 học viên, 46 bài, 23 bài học), quản trị viên.
- 30 trang của bốn vai trò ở 390 × 844 và 1440 × 900: ảnh chụp cả trang, số màn hình, tràn ngang, dung lượng CSS/JS/font. `npm run audit:layout` cho học viên và giáo viên (80 lượt trang mỗi vai).
- Đếm lượt gọi Supabase của từng trang qua log gateway (Kong) của stack local.
- Kiểm tra cấu hình xác thực production chỉ bằng JWKS công khai: khóa ES256, nên `getClaims()` trong `proxy.ts` tự xác minh token, không gọi mạng; JWKS được thư viện cache chung 10 phút.

## Tốc độ

| Đo | Trước | Sau |
|---|---|---|
| Gọi `/api/me` khi chuyển 5 trang | 5 lượt (mỗi lượt: Auth + 3 truy vấn) | 0 |
| Trang chủ đã đăng nhập | `/api/me` xong mới gọi `/api/me/agenda` | hai request song song |
| CSS mỗi trang phải tải (nén) | 150 KB | 139 KB (CSS reveal.js chỉ còn ở trang trình chiếu) |
| Lượt gọi dữ liệu `/classes/[id]` | 36 (16 lần tải toàn văn bài học chỉ để lấy mẫu ngữ pháp) | 21 |
| `/classes` | 30 | 22 |
| `/progress` | 36 | 28 |
| `/api/me/agenda` | 23 | 15 |
| Độ giật bố cục (CLS) trang chủ giáo viên, điện thoại | 0,21 | 0 |

- Liên kết ngữ pháp (trang lớp, làm bài, kết quả, luyện tập hằng ngày) nay đọc `content->grammar` trong một truy vấn; kết quả trùng cách cũ ở cả 400 cặp học viên–lớp của dữ liệu local (171 cặp có liên kết).
- Bài của nhiều lớp đọc trong một truy vấn thay vì mỗi lớp một lần.
- Đổi trang không còn dựng lại toàn bộ cây React dưới `AudioProvider`.
- CLS trang chủ đo ở mạng 9 Mbps, trễ 80 ms: học viên 0,020 (điện thoại) và 0,005 (máy tính), giáo viên 0 và 0,006. Trước đây ô giữ chỗ cao 60% màn hình đẩy Đi tới và chân trang xuống; ngày của giáo viên ngắn nên hai khối này nhảy lên khi tải xong. Nay Đi tới hiện cùng nội dung ngày, và trang chủ cao gần một màn hình.
- Trang trình chiếu: so computed style của mọi phần tử trong slide trước và sau khi chuyển CSS reveal.js (3 slide × 2 cỡ màn hình). Lần đầu lệch màu thanh tiến độ (vàng thành trắng), đã sửa; còn lại chỉ là trạng thái giữa hiệu ứng chuyển slide.

## Giao diện đã sửa

| Lỗi | Nơi |
|---|---|
| Nút "Làm tiếp" bị bẻ thành hai dòng | Hôm nay học gì trên máy tính, mọi danh sách có nút |
| Thứ, ngày dính sát tiêu đề "Hôm nay học gì" | trang chủ, máy tính |
| Nút của việc chính nằm dưới màn hình đầu (lời chào ba dòng, thẻ chuyên cần đứng trước) | trang chủ điện thoại: nút nay ở y≈530 trên màn 844 |
| Hàng nút ma (Hướng dẫn, Tài khoản, Đăng xuất…) lơ lửng cuối trang, khoảng cách lệch | Lớp của tôi, Giảng dạy |
| "Cài đặt nhắc học" và "Đăng xuất" ngay dưới tiêu đề Tiến độ | chuyển xuống hàng liên kết cuối trang |
| Liên kết dính sát đoạn văn dưới/trên nó | "Nhập từ vựng… CSV/Excel" (Giảng dạy), "Ôn tập ngay" (Tiến độ, nay là nút) |
| "Mời thêm học viên" rơi xuống dòng riêng dưới hai nút | đầu trang lớp của giáo viên |
| Furigana đè lên dòng chữ phía trên | đề in `/exams/print/*` (khoảng 20 chỗ mỗi đề), đáp án ở Sổ lỗi |
| Thanh Trả lời / Bỏ qua dính đáy che đáp án mà không có ranh giới | Ôn tập trên máy tính: thêm đường kẻ trên |

Sau khi sửa, `audit:layout` không còn lỗi ở các trang trên; trang in đề còn cảnh báo "lệch tâm 21px" ở câu nghe có hình, là bố cục cố ý (số câu căn đỉnh hình).

## Còn lại, chưa sửa

- Font: khai báo `@font-face` của Noto Sans JP (400, 700) và Klee One chiếm khoảng 100 KB CSS nén trên mọi trang (được trình duyệt cache sau lần đầu). Klee One dùng ở nhiều trang tự học nên chưa tách theo trang.
- `/jlpt-vocab/n4` (1 MB HTML, 8.197 phần tử) và `/jlpt-kanji/n5` (5.209 phần tử) vẽ sẵn mọi từ để máy tìm kiếm đọc được và link `#vocab-…` mở đúng chỗ; là trang tĩnh, cache ở CDN.
- Trang làm bài ở chế độ từng câu vẫn vẽ mọi câu (đề 98 câu: 5.318 phần tử) và ẩn câu khác; đổi cách này đụng tới lưu nháp nên chưa làm.
- Lớp của tôi vẫn lặp lại khối Hôm nay học gì của trang chủ.
- Chưa đo trên production và điện thoại thật.

## Kiểm thử tự động

- `npm run check`: đạt, 700 bài (thêm `tests/account-refresh.test.ts`).
- E2E thường: 51/51 (lượt đầu một bài flashcard kanji chập chờn khi cả bộ chạy song song trên dev server; chạy riêng 3 lần và chạy lại cả bộ đều đạt).
- E2E Supabase: 57/57. Hai bài (`listening.spec.ts`, `minna-teaching.spec.ts`) hỏng cả trên mã trước đợt này vì từ 18/12 trang một học viên của giáo viên gập bài nộp gần nhất; đã cập nhật bài test để mở khối trước khi kiểm tra. Sau lần sửa cuối ở trang chủ, chạy lại `classroom`, `account-deletion`, `platform-admin`: 12/12.
- Trình duyệt thật (bản build): đăng nhập, mở trang chủ, chuyển 5 trang, mở Tài khoản rồi đăng xuất: menu đúng vai trò ở mỗi bước, không lỗi console.
