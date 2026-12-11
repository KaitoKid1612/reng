# Rà soát toàn dự án và sửa — 11/12/2026

Người dùng yêu cầu rà soát dự án rồi sửa các điểm cần cải thiện. Rà soát chia ba mảng: bảo mật và dữ liệu, hiệu năng và kiến trúc, kiểm thử và tài liệu. Mỗi phát hiện quan trọng đều được đối chiếu lại với mã trước khi sửa.

## Đã sửa

| Vấn đề | Sửa | Commit |
|---|---|---|
| Học viên lưu được endpoint push tới host bất kỳ; gửi push không có timeout, gửi tuần tự, push chạy trước email. Một endpoint không bao giờ trả lời làm treo cron `student-reminders` tới 60 giây, nên không ai nhận email nhắc học, và lặp lại mỗi tối | Chỉ nhận endpoint của dịch vụ push trình duyệt (`lib/notifications/push-endpoint.ts`); timeout 5 giây; gửi các thiết bị của một người cùng lúc; tối đa 10 thiết bị mỗi người; push có ngân sách 15 giây, email dùng phần còn lại đến 45 giây; đọc tùy chọn nhắc theo từng phần 100 id | 46f4076 |
| Tóm tắt lớp cho giáo viên lọc `.in(assignment_id)` với mọi bài của lớp, không chia phần: lỗi khi lớp có khoảng 100 bài (khoảng 3 tháng bài hằng ngày) | `selectRowsIn` | 82f5f6e |
| `/exams`: mỗi bài nguồn hai truy vấn nối tiếp (đọc lại version đã có trong `listClassLessons`); `listTeacherClasses` chạy hai lần. Trang kết quả đề JLPT tải lịch sử mọi đề để lấy một số. Trang chi tiết học viên hai truy vấn mỗi bài giao | Dùng thẳng `versionId`, `cache()` câu hỏi theo version, trang truyền danh sách lớp vào `loadExamCenter`; `findJlptChange` chỉ đọc đề đang xem và đề trước cùng cấp; `loadAttemptsResultItems` đọc gộp theo phần | 04b8c35 |
| `/lessons` dựng lại mỗi request (`force-dynamic`, `select *` cả nội dung bài) | `revalidate = 3600`; xuất bản bài (Nhật và v2) và lưu trữ bài gọi `revalidatePath("/lessons")`. `next build` ghi `/lessons` là trang tĩnh, làm mới sau 1h | dc05091 |
| 146 ảnh đề (16,1 MB) chưa nén | Nén lại thành PNG bảng màu, giữ nguyên tên file vì đường dẫn đã nằm trong bài và bài giao trên production: 143 ảnh, còn 8,7 MB; so mắt ảnh tranh và ảnh chữ không khác | 0cd0947 |
| Build trên Vercel xóa `public/audio/lessons` mà không kiểm tra bucket: push trước `audio:upload` làm câu nghe mới 404 | `drop-hosted-audio.mjs` gửi HEAD cho từng MP3, thiếu file thì build dừng. Thử với bucket production: đủ 769 file (khoảng 22 giây), thêm một file giả thì exit 1 và giữ thư mục | 15e03d0 |
| Không test nào khẳng định mọi bảng có RLS và không cấp quyền thừa; PGlite không mô phỏng quyền mặc định của Supabase; 35 test chép cùng đoạn dựng role/auth | `tests/helpers/supabase-shell.ts` dùng chung; `tests/rls-coverage-migration.test.ts` bật quyền mặc định như Supabase rồi so quyền của `anon`/`authenticated` với danh sách cho phép. Thử thêm một bảng quên `revoke` thì test đỏ | 56aa432 |
| Lint không đỏ khi có cảnh báo; `@types/node` 26 trong khi chạy Node 24; 8 lỗ hổng ở công cụ dev | `eslint . --max-warnings 0`; `@types/node` 24.19.5; `npm audit fix` (dependency production vẫn 0 lỗ hổng) | 779502f |
| "Lượt nộp mới nhất" viết lại ở nhiều chỗ | `latestSubmittedAttempt` trong `lib/assignment.ts`, có test | 1b6eaa0 |
| CI chỉ chạy `npm run check`; E2E chưa chạy từ 03/11 | CI thêm `validate:data` và job E2E không dịch vụ (lỗi thì tải trace lên) | ac9e1ac |
| Spec bản in đề chờ 14 bản, thiếu hai đề Reng N3 | Sửa thành 16, Hướng dẫn nhắc đề N3 | 2607f84 |
| Webhook email: thân đã ký nhưng không phải JSON gây lỗi 500 | Trả `ignored` | 9edf4d1 |
| `docs/basic-design/n3-course.md` ghi hai ngân hàng không tồn tại | Trỏ tới `n3-jlpt-mock-standard.json` | 55079b3 |

## Kiểm chứng

- `npm run check`: 661 test pass, lint không cảnh báo.
- `npm run build` thành công.
- E2E không dịch vụ: 49/49. Lần đầu 3 test lỗi vì mã được sửa trong lúc chạy (dev server dựng lại); chạy lại không sửa gì thì pass.
- E2E Supabase local: 54/54 (53 ở lần chạy đầu; spec bản in sửa rồi chạy lại `exam-center.spec.ts` 4/4). Các luồng có trang vừa sửa (Luyện đề, kết quả đề JLPT, báo cáo lớp) nằm trong bộ này.
- Chưa thử push thật trên thiết bị (như trước, cần khóa VAPID production).

## Chưa sửa, cần người dùng quyết

- **Xác minh email giáo viên:** production tắt xác nhận email (`enable_confirmations = false`, để học viên vào lớp ngay), nên kiểm tra `email_unverified` khi kích hoạt giáo viên luôn qua. Người đăng ký bằng email của người khác có thể nhận bài được chia sẻ tới email đó. Muốn chặn thì cần một bước xác minh riêng cho giáo viên, ví dụ mã gửi qua email lúc kích hoạt, hoặc chỉ cho kích hoạt bằng tài khoản Google.
- **`secure_password_change`:** bật lên thì Supabase đòi mã xác thực lại khi phiên đăng nhập đã quá 24 giờ. Trang đổi mật khẩu hiện chỉ hỏi mật khẩu cũ, nên cần làm thêm bước nhập mã trước khi bật.
- **Xem đáp án trong lúc thi:** khi bài nguồn của đề đang mở, học viên xem được đáp án trong bài học. Trang Luyện đề đã báo điều này cho giáo viên ("Bài nguồn đang mở…"), và giáo viên có thể đóng bài nguồn. Muốn chặn hẳn thì là thay đổi sản phẩm.

## Không làm và lý do

- **Gỡ zod khỏi bundle trình duyệt:** 17 module phía client dùng zod, kể cả nút Đăng xuất có trên mọi trang. Chunk zod (khoảng 32 KB gzip) dùng chung và được cache sau lần tải đầu. Muốn gỡ phải viết lại phần kiểm tra dữ liệu ở 17 chỗ, lợi không đáng so với rủi ro.
- **CSP chặt (nonce):** nonce buộc mọi trang render động, mất trang tĩnh và cache vừa thêm. Chưa thấy chỗ nào có thể chèn script.
- **Đưa MP3 ra khỏi lịch sử git (`.git` 201 MB):** phải viết lại lịch sử và force-push, điều AGENTS.md cấm.
- **Tách file lớn:** `attempt-runner.tsx` (một component 715 dòng), `lib/server/assignments.ts` (khoảng 1.200 dòng) và `app/actions/classes.ts` (19 action). Đây là màn làm bài và chấm bài, nên tách thành một đợt riêng, có E2E ngay sau mỗi bước.
