# Nghiệm thu dự kiến — Dịch vụ hỗ trợ giảng dạy

Ngày: 29/10/2026. Ca không có trong bảng kết quả bên dưới vẫn là **NOT RUN**. Không thay thế kết quả local ở phase-1 đến phase-5.

Bổ sung ngày 30/10/2026: [báo cáo bug UI và cải tiến luồng sử dụng](user-flow-review.md) theo dõi UI-01–UI-10, kết quả mới tại `ecface1` và phần còn mở. Kết quả ngày 29/10 bên dưới là lịch sử, không phải lượt nghiệm thu lại.

## Kết quả cục bộ đã chạy

Môi trường: máy dev, Supabase local (Podman), Chromium qua Playwright; test migration trên PostgreSQL nhúng (PGlite). Không dùng cloud hoặc tài khoản thật. Ngày chạy 29/10/2026.

| Ca | Kết quả | Bằng chứng |
|---|---|---|
| SV-01 | PASS (local) | Kích hoạt qua `/teach/start` với email đã xác minh; email chưa xác minh bị `email_unverified` ở RPC. `e2e-supabase/teaching-service.spec.ts`, `tests/teaching-service-migration.test.ts` |
| SV-02 | Một phần | Vai `authenticated` không sửa được `profiles.role`/`teacher_accounts` và không gọi được RPC service; đình chỉ đưa role về student, kích hoạt lại bị chặn. Chưa thử giả `user_metadata` qua UI |
| SV-03 | PASS (local) | Giáo viên đã kích hoạt vào lớp của giáo viên khác bằng mã và đọc bài được ghim |
| SV-04 | Một phần | Khách/người ngoài không đọc bài class, ghi chú hoặc API câu hỏi của version riêng; kiểm tra hai giáo viên trên mọi màn hình chưa chạy |
| SV-05 | PASS (local) | Lớp sức chứa 1: người thứ hai nhận `class_full`; vào lại khi đã là thành viên trả `already_member`, không chiếm thêm chỗ |
| SV-06 | PASS (local) | Hai người bấm vào lớp cùng lúc, đúng một người vào; rời lớp giải phóng chỗ và giữ lịch sử; giảm sức chứa dưới số đang học bị `capacity_below_members` |
| SV-07 | Một phần | Thành viên thấy link Meet; URL `javascript:`, sai host, có credentials hoặc HTTP bị từ chối ở form và ràng buộc DB. Trường hợp học sinh đã rời đọc link chưa có test riêng (trang lớp đã yêu cầu thành viên đang học) |
| SV-09 | Một phần | Bài v2: hướng dẫn/nghĩa tiếng Việt, chữ Hán gắn `lang=zh-Hans/zh-Hant` với font Trung của thiết bị, ô nhập chữ Hán/pinyin không chạy wanakana, nút Nghe chỉ dùng giọng Trung của thiết bị; flashcard bài Trung hiển thị chữ Hán `lang=zh-Hans`, pinyin, nghĩa và tạo lịch ôn SRS. Chưa có TTS web và kiểm tra font/audio trên thiết bị thật; bài Nhật cũ vẫn qua toàn bộ E2E |
| SV-10 | PASS (local) | `zh-exact-v1`: NFC và bỏ khoảng trắng đầu/cuối, giữ thanh điệu, khoảng trắng trong pinyin, giản/phồn thể (`謝謝` sai khi đáp án là `谢谢`); profile Nhật giữ quy tắc cũ. `tests/teaching-content.test.ts`, `e2e-supabase/teaching-authoring.spec.ts` |
| SV-11 | PASS (local) | Quyền view chỉ đọc đúng phiên bản được chia sẻ (không đọc bản mới nhất), không có nút sao chép; giáo viên khác/học viên không dùng được quyền; trang giao bài chỉ liệt kê bài mình sở hữu. `tests/lesson-sharing-migration.test.ts`, `e2e-supabase/lesson-sharing.spec.ts` |
| SV-12 | PASS (local) | Bản sao là nháp mới của người nhận, có nguồn và tên tác giả, không có ghi chú riêng; không mang câu test, lớp hay kết quả học viên (những dữ liệu này không nằm trong phiên bản) |
| SV-13 | Một phần | Gửi lại cùng requestId trả về đúng một bản sao, kể cả sau khi bị thu hồi. Bản sao độc lập theo cấu trúc dữ liệu; chưa có test riêng cho việc xuất bản lại bài nguồn |
| SV-14 | Một phần | Thu hồi chặn xem và sao chép mới, bản sao đã tạo vẫn mở được. Chưa có media riêng tư nên chưa kiểm tra TTL của signed URL |
| SV-26 | PASS (local) | Lớp lưu `subject`, `language_tag`, `instruction_language_tag` riêng; bài v2 lưu context (subject, languageTag, locale, instructionLanguageTag); không tự đổi giản/phồn |

Kết quả pilot tiếng Nhật theo Minna (29/10/2026):

| Ca | Kết quả | Bằng chứng |
|---|---|---|
| MJ-01 | PASS (local) | Bài mẫu 11 hợp lệ, xuất bản được nguyên trạng, đáp án trắc nghiệm phân bố nhiều vị trí, không lộ ghi chú/đáp án ở DTO học viên. `tests/japanese-lessons.test.ts` |
| MJ-02 | PASS (local) | Furigana, giọng đọc (đọc furigana, bỏ 〜), hash audio cũ không đổi, bảng dán Tab/gõ `|` và giới hạn, kiểm tra thiếu nội dung slide hội thoại/bảng, schema từ chối hàng lệch cột. `tests/japanese-lessons.test.ts` |
| MJ-03 | PASS (local) | Rời ô hoàn tất romaji còn dở (`yonin` → よにん) mà không đổi katakana/kanji đã nhập. `tests/romaji-input.test.ts`, `e2e-supabase/minna-teaching.spec.ts` |
| MJ-04 | PASS (local) | Trọn luồng trên trình duyệt: giáo viên kích hoạt, tạo bài 11 từ mẫu, xuất bản, chiếu bảng đếm/luyện thay thế/hội thoại; lớp tiếng Nhật mặc định có sức chứa và Meet; học viên tự đăng ký, xác minh email qua Mailpit, vào lớp, đọc bài (vừa 360px), làm bài 100%; giáo viên thấy kết quả. `e2e-supabase/minna-teaching.spec.ts` (3 lần liên tiếp đạt) |
| MJ-05 | PASS (local, thủ công) | Chrome trên dev server cổng 3017: link xác nhận trỏ đúng cổng 3017 sau khi sửa allowlist; học viên thử làm 14 câu được 92,9% (13/14), câu sai hiện đáp án và giải thích; 38 slide cao tối đa 676/720px. Phát hiện và sửa: n cuối chưa thành ん, chữ số toàn góc bị giãn, câu tóm tắt dành cho giáo viên hiện cho học viên |
| MJ-06 | NOT RUN | Giáo viên thật duyệt nội dung bài 11 và dạy thử một buổi Meet; đo thời gian chuẩn bị |
| MJ-08 | PASS (production, 29/10/2026) | https://reng-cyan.vercel.app: các trang chính trả 200 trong khoảng 0,3–1,3 giây, hàm chạy ở `sin1`, canonical theo `SITE_URL`; khóa server đọc được mọi bảng; một tài khoản học viên thử đăng ký xong vào thẳng "Lớp của tôi" khi tắt xác nhận email, rồi đã được xóa. Chưa chạy E2E trên production (bộ E2E chỉ cho stack local) |
| MJ-07 | PASS (local) | Bài luyện hằng ngày: tắt mặc định; người không phải chủ lớp và số câu ngoài 3–60 bị từ chối (từ 30/10/2026: 60 được nhận, 61 bị từ chối); mỗi lớp/ngày đúng một bài (chạy lại trả bài cũ), câu không thuộc phiên bản bị `invalid_items`, vai `authenticated` không đọc bảng run hay gọi RPC; chọn câu chưa dùng trước, dùng lâu nhất sau, ổn định theo ngày; ngày tính theo giờ Việt Nam. Giáo viên bật 7 câu, bấm giao hôm nay, cron chạy lại không tạo trùng, học viên thấy bài. `tests/daily-practice.test.ts`, `tests/daily-practice-migration.test.ts`, `e2e-supabase/minna-teaching.spec.ts` |
| MJ-09 | PASS (local) | Rà soát mọi trang theo 4 vai trò (khách, học viên, giáo viên, quản trị viên) ở 1280px và 360px: 86 lượt mở, không lỗi HTTP ngoài trang 404 cố ý, không lỗi console/JavaScript, không tràn ngang. Đã sửa: danh sách slide của editor tràn ngang trên điện thoại với tóm tắt dài, tóm tắt slide và danh sách mẫu câu hiện cú pháp furigana thô, ô hạn thuê/ghi chú ở trang quản trị mất viền, lời nhắc audio hướng dẫn giáo viên chạy script. Thêm trang `/guide`. Bấm link trước khi trang hydrate xong làm canonical của trang đầu tiên còn lại trong `<head>` suốt lượt xem (tái hiện cả trên production; crawler tải thẳng từng URL nên không ảnh hưởng), vì vậy E2E kiểm tra thẻ head sau khi tải lại trang. `e2e/seo.spec.ts`, `e2e-supabase/minna-teaching.spec.ts` |

Toàn bộ `e2e-supabase` (29 ca) và `e2e` (25 ca) đạt trên bản sao cô lập. `e2e/seo.spec.ts` (mô tả trang `/for-teachers`) từng lỗi một lần khi 25 ca dev chạy song song (hai thẻ meta trong lúc stream metadata), chạy lại riêng và trên HEAD đều đạt; chưa sửa vì ngoài phạm vi.

Kết quả soạn bài theo mẫu (lát B1 bản đầu):

| Ca | Kết quả | Bằng chứng |
|---|---|---|
| AU-01 | Một phần | Chọn một trong 4 mẫu và nhập mục tiêu nhỏ khi tạo bài; đối tượng, kiến thức đầu vào, độ khó, thứ tự sửa được; không cần scan/AI. Mẫu chưa có phần "ôn bài cũ" tự lấy từ bài trước |
| AU-02 | PASS (local) | Dán bảng từ Sheets/Excel: dòng tiêu đề bỏ qua, lỗi từng dòng (thiếu chữ Hán, cột đảo), trùng từ, thiếu pinyin chỉ cảnh báo; chỉ thêm sau khi bấm xác nhận |
| AU-03 | PASS (local) | Dựng slide xác định, xem số thay đổi trước khi áp dụng; dựng lại không nhân slide, giữ thứ tự, slide sửa tay, slide đã xóa và ghi chú giáo viên. Diff cũ không được kiểm theo revision; ghi đè giữa hai tab bị chặn ở bước lưu CAS |
| AU-04 | PASS (local) | Tạo khung câu chọn nghĩa/viết chữ Hán/viết pinyin từ từ vựng; câu thiếu đáp án không xác nhận được; sửa câu làm mất xác nhận; xuất bản bị chặn tới khi xác nhận lại |
| AU-05 | Một phần | Lưu nháp thiếu nội dung, tải lại đúng bản server, bước wizard lưu cùng nháp; CAS chặn tab cũ ở database. Chưa có E2E hai tab cho wizard và kiểm tra đổi tab preview trên mobile |
| AU-06 | PASS (local) | Xem trước slide/trang học viên không có ghi chú; xuất bản giữ bài riêng tư; giao lớp là bước riêng; học viên chỉ đọc version được ghim |
| AU-07 | PASS (local) | Tạo bản sao bài của mình và sao chép bài được chia sẻ đúng quyền thành nháp độc lập có nguồn; quyền view không sao chép được; bản sao không chia sẻ tiếp |
| AU-09 | NOT RUN | Chưa có TTS web/nghe duyệt audio cho bài Trung |
| CT-02 | PASS (local) | Như SV-10 |
| AD-01 | PASS (local) | ADMIN-01: khi bật duyệt, yêu cầu giảng dạy ở trạng thái chờ và chưa vào được `/teach`; quản trị viên duyệt thì dạy được, tạm dừng thì mất quyền và không tự kích hoạt lại. `tests/platform-admin-migration.test.ts`, `e2e-supabase/platform-admin.spec.ts` |
| AD-02 | PASS (local) | Người không phải quản trị viên nhận 404 ở `/admin`, vai `authenticated` không đọc/ghi được `platform_admins` và không gọi được RPC quản trị; mỗi thao tác quản trị có dòng nhật ký |
| AD-03 | PASS (local) | Hạn thuê đã qua hiện nhãn "Quá hạn thuê"; tắt duyệt thì giáo viên mới tự kích hoạt; trang quản trị không tràn ngang ở 360px |
| SEO-01 | PASS (local) | `robots.txt` chặn khu vực riêng tư và trỏ sitemap; `sitemap.xml` có trang công khai và bài công khai, không có `?version=`. `tests/site-seo.test.ts`, `e2e/seo.spec.ts` |
| SEO-02 | PASS (local) | `/for-teachers` có H1, tiêu đề, mô tả, canonical và JSON-LD FAQPage; trang bài có canonical không kèm phiên bản và JSON-LD LearningResource; slide có `noindex` |
| SEO-03 | NOT RUN | Xác minh Search Console, nộp sitemap và đo Core Web Vitals trên domain thật |
| CT-03 | Một phần | Ở 360px các trang `/teach`, tạo bài, thư viện, chia sẻ, trang đọc bài Trung và cả 5 bước wizard không tràn ngang (E2E); chữ Hán/pinyin có `lang` đúng. Chưa đo trên thiết bị thật, chưa kiểm tra bàn phím/tương phản thủ công |

Hồi quy đi kèm (lần chạy cuối ngày 29/10/2026): `npm run check` (87 test), `npm run test:e2e` 25/25 (gồm 4 ca SEO), `npm run test:e2e:supabase` 25/25 (gồm luồng Nhật cũ, 3 ca soạn/học/360px bài Trung, chia sẻ và quản trị) và `npm run build`.

Nguồn: [yêu cầu](../01-requirements.md), [BD](../basic-design/teaching-service.md), [DD dự kiến](../detail-design/teaching-service.md).

| Ca | Yêu cầu | Tình huống và kết quả cần đạt |
|---|---|---|
| SV-01 | SERVICE-01 | Giáo viên đăng ký, xác minh email, được server kích hoạt; chưa xác minh không được tạo lớp |
| SV-02 | SERVICE-01/02 | Sửa role/user_metadata hoặc giả user_id không cấp quyền; bị đình chỉ dạy không truy cập API giáo viên |
| SV-03 | SERVICE-01 | Một người vừa dạy lớp A vừa học lớp B; không mất lịch sử học hoặc quyền chủ lớp |
| SV-04 | SERVICE-02 | Hai giáo viên khác nhau không đọc/sửa lớp, nháp, notes, bài nộp, email hoặc media riêng của nhau qua UI/API/RLS/URL |
| SV-05 | CLASS-08 | Lớp 10 chỗ: nhận đủ 10; người 11 bị chặn; retry thành viên cũ không tăng số chỗ |
| SV-06 | CLASS-08 | Hai người tranh chỗ cuối, chỉ một vào được; rời/rejoin/đổi capacity không vượt sức chứa, không xóa lịch sử |
| SV-07 | CLASS-09 | Chủ lớp nhập link Meet hợp lệ, học sinh lớp đọc được; người ngoài/học sinh đã rời không đọc được; URL nguy hiểm bị từ chối |
| SV-08 | CLASS-09 | Dạy thử qua Meet: chỉ share tab slide, audio nghe được; presenter, notes, đáp án test và dashboard không lộ |
| SV-09 | LANG-01 | Bài Việt–Trung: hướng dẫn/nghĩa Việt, chữ Hán/pinyin/audio Trung, font/input/TTS đúng locale; không bật wanakana cho Trung; hồi quy riêng snapshot Nhật cũ |
| SV-10 | LANG-01 | Tiếng Trung giữ thanh điệu và phân biệt giản/phồn theo đáp án; tiếng Nhật giữ âm dài, âm ngắt và đáp án thay thế |
| SV-11 | SHARE-01 | View chỉ xem đúng version, không copy/edit/giao bài trực tiếp cho lớp; tài khoản khác không dùng được grant |
| SV-12 | SHARE-01/02 | Copy tạo draft riêng, đủ refs/media/nguồn; không có notes, test, thông tin lớp hoặc kết quả học sinh |
| SV-13 | SHARE-02 | Retry copy không nhân bài/asset; sửa/xuất bản bài nguồn không đổi bản sao hoặc assignment cũ |
| SV-14 | SHARE-01 | Thu hồi chặn xem/copy mới; URL media hết hiệu lực theo TTL; bản copy hợp lệ giữ hoạt động đúng điều kiện đã thông báo |
| SV-15 | SCAN-01 | Upload JPG/PNG/PDF đúng giới hạn; tệp hỏng/giả MIME/quá trang/quá dung lượng/PDF có mật khẩu bị từ chối rõ ràng |
| SV-16 | SCAN-01/OPS-02 | Job riêng tư: giáo viên khác không đọc file/status/output; quota và concurrency không vượt khi gửi song song |
| SV-17 | SCAN-02/03 | Bài in choice/fill nhận dạng thành draft, đối chiếu trang/vùng; thiếu đáp án hoặc câu chưa duyệt không xuất bản được |
| SV-18 | SCAN-02 | Chữ viết tay/bảng khó/không đọc được báo cần sửa, không bịa câu/đáp án; gợi ý AI chưa duyệt không được chấm |
| SV-19 | SCAN-02 | Worker lỗi/retry/timeout không mất sửa tay; conflict revision không ghi đè; import lặp chỉ tạo một draft |
| SV-20 | SCAN-02/SERVICE-02 | Ảnh nguồn có đáp án cuối trang không lọt vào ảnh học sinh, preview/PDF/media; test vẫn giữ policy after_due |
| SV-21 | SCAN-01/OPS-02 | Xóa nguồn/retention dọn OCR trung gian và job lỗi đúng hạn; không làm hỏng asset còn được bài xuất bản dùng |
| SV-22 | GRADE-01 | Choice/fill tự chấm từ snapshot; dạng chưa hỗ trợ bị chặn khi xuất bản. Sau khi có chấm tay: chờ chấm không thành 0 |
| SV-23 | SERVICE-02 | Bài nộp trùng chỉ chấm một lần; tiến độ và báo cáo đúng lớp; chưa nộp khác 0 điểm |
| SV-24 | OPS-02 | Email chỉ đến thành viên đủ điều kiện và đã đồng ý; rời lớp/đã nộp/tắt nhắc được loại khi gửi, job retry không nhân gửi |
| SV-25 | SCAN-03 | So sánh nhập tay và sửa OCR trên bộ scan được phép dùng: ghi thời gian, số lỗi, câu sửa, chi phí/trang và phản hồi giáo viên |
| SV-26 | LANG-01 | Môn học, ngôn ngữ hướng dẫn và ngôn ngữ nội dung được lưu riêng; giao diện Việt không tự đổi bài Trung giản/phồn hoặc biến thành môn tiếng Việt |

Bộ thử MVP cần hai giáo viên tiếng Trung, học sinh Việt Nam thuộc hai lớp khác nhau, một lớp capacity 10 và nội dung Việt–Trung có quyền sử dụng. Dữ liệu Nhật hiện có dùng kiểm tra hồi quy, không phải khóa học mới bắt buộc để ra mắt. Không dùng email/tệp của học sinh thật trong automated test. Dạy qua Meet và chất lượng OCR/font/audio cần kiểm chứng thủ công trên thiết bị thật; ghi bằng chứng và giới hạn trước nghiệm thu.

## Nghiệm thu soạn bài theo mẫu — toàn bộ NOT RUN

| Ca | Yêu cầu | Tình huống và kết quả cần đạt |
|---|---|---|
| AU-01 | AUTHOR-01/07 | Chọn từng mẫu, nhập mục tiêu nhỏ; bài đầu bỏ ôn cũ được, có đường soạn tay không cần scan/AI; giáo viên sửa thứ tự/độ khó được |
| AU-02 | AUTHOR-02 | Dán bảng Trung/pinyin/nghĩa Việt/ví dụ; giữ thanh điệu/giản-phồn, lỗi/duplicate rõ từng dòng; preview không tự ghi dữ liệu lỗi |
| AU-03 | AUTHOR-03 | Dựng slide đúng thứ tự, chữ dài đọc đủ trên 1280×720, một nội dung dùng chung refs; dựng lại không nhân slide hoặc mất sửa tay, diff cũ bị chặn khi revision đổi |
| AU-04 | AUTHOR-04 | Tạo choice/fill từ từ/câu, thiếu đáp án/lựa chọn hoặc chưa duyệt không xuất bản; sửa câu/đáp án làm mất xác nhận, không dùng câu luyện lộ sẵn làm test bí mật |
| AU-05 | AUTHOR-05 | Lưu draft thiếu nội dung, quay lại bước/tải lại/tiếp tục đúng bản server; hai tab báo conflict; chỉ báo đã lưu khi server xác nhận, mobile không mất dữ liệu khi đổi tab preview |
| AU-06 | AUTHOR-05 | Xem trước vai học sinh không lộ notes/test; publish không tự public/giao/email; giao đúng version/lớp/hạn, retry không tạo trùng, lỗi giao không mất version đã xuất bản |
| AU-07 | AUTHOR-06 | Dùng lại bài riêng hoặc copy đúng grant tạo draft độc lập có nguồn; không mang lớp/hạn/điểm/notes người khác; view không copy được, đổi mẫu không sửa snapshot cũ |
| AU-08 | AUTHOR-07/08 | Một giáo viên soạn bài nhập môn với một mục tiêu nhỏ, dạy thử và giao/làm/chấm một practice; ghi thời gian chuyên môn và thời gian thao tác riêng, đếm chỗ cần hỗ trợ và kiểm tra mục tiêu dưới 30 phút |
| AU-09 | AUTHOR-02/05 | Audio chưa có/đang tạo/chưa nghe duyệt/sẵn sàng hiển thị đúng; thiếu media chặn loại câu cần audio; luồng tạo/duyệt audio trên web không đòi giáo viên chạy CLI |

Đo AU-08 trước khi làm nhiều mẫu/OCR; giáo viên chuyên môn duyệt nội dung Việt–Trung minh họa, không dùng tên bài mẫu như bằng chứng chất lượng giáo trình. Những ca trên là tiêu chí sản phẩm mới, chưa được kiểm chứng bởi bộ tests code hiện tại.

## Kiểm chứng hợp đồng chung — toàn bộ NOT RUN

| Ca | Yêu cầu/phạm vi | Kết quả cần đạt |
|---|---|---|
| CT-01 | DATA-01/LANG-01 | Reader/slide/presenter/PDF/assignment cùng context version; sửa draft không đổi metadata hoặc điểm cũ; v1 tiếp tục chạy |
| CT-02 | LANG-01/EX-02 | Profile Trung NFC+trim giữ thanh điệu/khoảng trắng pinyin/dấu câu/giản-phồn; chỉ đáp án khai báo được nhận; profile Nhật không đổi |
| CT-03 | AUTHOR-02/03/UI | Chữ Hán/pinyin/nghĩa và nội dung dài đúng font/lang ở 360px và 1280×720; bàn phím, focus, reduced motion và tương phản kiểm tra được |
| CT-04 | SERVICE-02/API | Payload sai/schema lạ/quá dung lượng/origin sai/quota hết bị chặn; mã lỗi/field dễ xử lý, không lộ SQL/token/dữ liệu riêng |
| CT-05 | DATA-03/SHARE-02/SCAN-02 | requestId retry trả kết quả cũ; cùng key khác payload bị conflict; revision sai không overwrite và không nhân asset/job/bản copy |
| CT-06 | OPS-01 | Migration nâng từ dữ liệu v1 không mất bài/điểm/quyền; flag dừng v2 không hỏng reader; khôi phục DB/media đã thử với bằng chứng |
| CT-07 | Audio | Locale Trung không fallback Nhật; đổi text/voice làm mất duyệt; draft đổi khi worker chạy không gắn audio cũ vào câu mới; nghe duyệt thật được lưu |
| CT-08 | OPS-02 | Quota, lease/retry và retention nguồn/OCR đúng; asset còn snapshot không bị xóa; nhà cung cấp chưa bật trả trạng thái chưa sẵn sàng |
| CT-09 | SERVICE/OPS | Giáo viên độc lập tạo lớp, soạn một bài dễ, dạy qua Meet, giao/nộp/chấm/theo dõi/nhắc trọn luồng; ghi thời gian, chi phí và phản hồi |

Ca CT-03 cần đo thủ công và thiết bị thật; CT-06 là nghiệm thu vận hành, không phải kết quả từ unit test. Chỉ cập nhật NOT RUN khi có người thực hiện, môi trường, thời điểm và bằng chứng.

## Mẫu ngữ pháp hay sai — 18/11/2026

Thiết kế ở [DD](../detail-design/teaching-service.md) (mục Tổng ôn ngữ pháp N4). Môi trường: Supabase local (Podman), Chromium headless.

- **E2E:** `e2e-supabase/n4-grammar-review.spec.ts` nay giao hai câu cùng mẫu 〜ば (n4g4-q01, n4g4-q02); học viên trả lời đúng câu đầu, sai câu sau, nộp bài. Trang lớp hiện mục **Mẫu ngữ pháp hay sai** với "Sai 1/2 lần · lần gần nhất … · Tổng ôn N4 · 4 – Điều kiện và thời gian" và link Ôn lại mẫu tới `#n4g-ba-form` của bài trong lớp. Spec 3/3 đạt.
- **Giao diện:** mục ở 1280px và 390px không cuộn ngang; axe 0 lỗi; không lỗi console.
- **Test:** `tests/grammar-weak-points.test.ts` (mẫu còn sai ở lần gần nhất đứng trước, theo tỉ lệ sai; mẫu luôn đúng và câu không thẻ bị bỏ; chỉ mẫu lớp mở được; tối đa 8). `npm run check` đạt.

## Thi đấu cả lớp — 18/11/2026

Thiết kế ở [BD](../basic-design/teaching-service.md#thi-đấu-cả-lớp--18112026). Môi trường: Supabase local (Podman) đã áp `20261118040000_live_quizzes.sql`, `next dev` ở 127.0.0.1:3017, Chromium headless qua Playwright; giáo viên teacher@reng.local trình chiếu ở 1280px, hai học viên thử (tạo bằng admin API local) trên điện thoại 390px.

- **Luồng đủ:** mở phòng 5 câu × 10 giây trên bài có 26 câu dùng được → hai học viên quét link vào phòng, tên hiện trên màn hình chung → tải lại trang slide thì phòng tự mở lại đúng chỗ → Bắt đầu → điện thoại không nhận đáp án khi câu đang mở (`question.answer` null) → hai người trả lời, đáp án tự hiện ngay; số người chọn mỗi phương án [1, 1, 0, 0], An đúng +870 điểm, Bình "Chưa đúng." → câu 2 chỉ An trả lời, đáp án tự hiện sau 9–10 giây, Bình thấy "Bạn chưa trả lời câu này." → Kết thúc sớm: bảng xếp hạng và "Bạn hạng 1/2 với 870 điểm (1/5 câu đúng)". Người ngoài lớp mở link thấy "Không vào được phòng này…".
- **Bàn phím:** khi khung thi đấu mở, phím mũi tên không đổi slide phía sau.
- **Giao diện:** 1280/1440/1920px và 390px không cuộn ngang. axe trên khung giáo viên và trang điện thoại ở mọi bước (chọn, phòng chờ, câu hỏi, đáp án, kết quả): 0 lỗi, kể cả trang điện thoại ở giao diện tối. Lần đầu axe báo thiếu tương phản ở phương án bị làm mờ khi hiện đáp án; đã đổi sang lùi bằng viền và chữ cái, thêm nhãn "✓ Đáp án" / "Bạn chọn" để không chỉ dựa vào màu. Không có lỗi console.
- **Test:** `tests/live-quiz.test.ts` (lọc câu, rút câu theo khúc, xếp hạng có đồng hạng, đếm lựa chọn), `tests/live-quiz-migration.test.ts` trên PGlite (không cấp quyền cho anon/authenticated, chủ lớp khác bị từ chối, lượt mới kết thúc lượt cũ, người ngoài và chủ lớp không vào phòng, không trả lời ở phòng chờ, revision cũ bị từ chối, điểm câu trả lời nhanh 900–1000, lần bấm thứ hai trả lại đáp án đầu, quá giờ cộng 1 giây thì đóng, next sau câu cuối kết thúc, lớp tự học không mở được), `tests/data-export.test.ts` (đáp án thi đấu chỉ vào file khi đã hiện). `npm run check` 426/426. E2E `e2e-supabase/teach-and-learn.spec.ts` thêm kịch bản giáo viên mở phòng, học viên vào bằng link, trả lời, đáp án tự hiện, kết thúc: spec 5/5 đạt.
- **E2E cuối đợt (18/11/2026, gồm ngân hàng Minna 1–25, mã QR và thi đấu):** `npm run test:e2e` 36/36. `npm run test:e2e:supabase` 45 đạt, 1 hỏng, 1 không chạy (bước sau trong cùng file). Ca hỏng là `authoring.spec.ts` › nhập từ vựng: trang trình soạn mở ngay sau khi nhập CSV gặp `TypeError: fetch failed` khi server gọi Supabase local qua Podman (Postgres và PostgREST không ghi lỗi). Ca này chập chờn (đạt 1/5 lần trên mã mới) và cũng hỏng 1/2 lần trên `54ad0c0` (trước đợt), nên không do đợt này gây ra; mở trang đó bằng tay trên dev server không lỗi. Mọi ca khác, gồm thi đấu cả lớp và mã QR, đạt.
- **Production:** người dùng áp migration bằng `npx supabase db push --linked` ngày 18/11/2026 (kết quả lệnh: "Applying migration 20261118040000_live_quizzes.sql... Finished supabase db push.").

### Số câu và câu cần chữa lại — 07/12/2026

Codex rà lượt thi đấu cho buổi N3 và thấy bài N3 tuần 1 có 8 câu dùng được làm hai nút 10 và 15 cùng hiện "8 câu"; màn kết thúc cũng chưa cho giáo viên biết câu nào cần chữa.

- **Test:** `tests/live-quiz.test.ts` thêm hai ca. Các mức câu không lặp (3 → [3], 8 → [5, 8], 10 → [5, 10], 12 → [5, 10, 12], 40 → [5, 10, 15]; nút "8 câu" gửi 10). Câu cần chữa lại: câu cả phòng đúng bị bỏ qua, người không trả lời tính là chưa đúng, câu chưa chiếu (kết thúc sớm) không tính, xếp câu nhiều người chưa đúng lên trước, phương án sai phổ biến nhất đúng. `npm run check` 603/603.
- **E2E:** `e2e-supabase/teach-and-learn.spec.ts` kiểm màn kết thúc theo kết quả của học viên: đúng thì "Cả lớp trả lời đúng hết 1 câu.", sai thì mục "Câu cần chữa lại" có "Câu 1 · 1/1 bạn chưa đúng" và đáp án. Spec 5/5 đạt trên Supabase local (đã áp hai migration N3 ngày 07/12 bằng psql).
- **Sửa 08/12/2026 sau rà soát trước khi đẩy:** bạn vào giữa chừng không còn bị tính chưa đúng các câu trước khi vào; "x/y" lấy y theo số bạn có mặt ở câu. `tests/live-quiz.test.ts` thêm hai ca (vào muộn, vào muộn nhưng vẫn trả lời). Quy tắc "kết thúc khi câu cuối còn giờ thì không tính người chưa trả lời" đã bỏ trước khi đẩy: giáo viên chỉ kết thúc được sau khi hiện đáp án, lúc đã khóa trả lời, nên quy tắc đó làm mất người thật sự bỏ lỡ câu cuối. Ô số câu bài hằng ngày chỉ hiện mức đủ đề của cấp đang chọn (`tests/daily-practice.test.ts`).
- **Giao diện:** chụp khung chọn ở 1440px và màn kết thúc ở 1440px và 760px với một câu sai ("Đáp án: だい · Nhiều bạn chọn: かい"); không tràn, không xuống dòng lạ. axe trên khung giáo viên ở màn kết thúc có mục mới: 0 lỗi ở nền sáng và nền tối.

## Mã QR trên slide — 18/11/2026

Thiết kế ở [slide engine](../05-slide-engine.md#mã-qr-trên-slide--đã-làm-18112026). Môi trường: Supabase local (Podman), `next dev` ở 127.0.0.1:3017, Chromium headless qua Playwright, tài khoản thử teacher@reng.local.

- **Đích của mã:** lớp có 8 bài giao đã xuất bản cho bài đang chiếu (6 bài hằng ngày, 1 bài kiểm tra quá hạn không cho nộp muộn, 1 bài luyện không hạn). Khung chỉ hiện bài luyện không hạn, rồi "Mở bài này trên điện thoại" và "Vào lớp" (mã lớp dạng `J3SQ-V7RA`, link `/join-class?code=…`), khớp truy vấn đọc thẳng database.
- **Quyền:** mở slide không có `?class=` hoặc với class id của lớp không sở hữu thì không có nút Mã QR.
- **Bàn phím:** Esc đóng khung mà không mở chế độ xem tổng của reveal.js; Q mở rồi đóng lại.
- **Giao diện:** 1280/1440/1920px mã rộng 408/420/420px cạnh tên và hạn nộp, không cuộn ngang; 390px mã 320px phía trên chữ, khung tự cuộn. axe trên khung mở: 0 lỗi. Không có lỗi console.
- **Test:** `tests/slide-qr.test.ts` (thứ tự đích, hạn nộp và mã lớp, bỏ bài quá hạn, giữ bài cho nộp muộn, link bài giao production vừa phiên bản 4 ở mức sửa lỗi L); `npm run check` đạt. Thêm bước QR vào `e2e-supabase/teach-and-learn.spec.ts` (mã Vào lớp, mã bài học, Esc giữ nguyên slide); chạy riêng spec này trên Supabase local: 4/4 đạt. Toàn bộ hai bộ E2E chạy cuối đợt.

## Đếm ngược kỳ thi JLPT trên mọi trang — 17/11/2026

| Kiểm tra | Kết quả |
| --- | --- |
| `tests/jlpt.test.ts`: hôm thi theo giờ Việt Nam (16:59 UTC vẫn là ngày thi), hôm sau chuyển sang tháng 12, sau tháng 12 sang tháng 7 năm sau, các năm 2028–2031 tính đúng Chủ nhật đầu tháng | Đạt |
| Server dev, Playwright: trang chủ 1280 và 1920, `/self-study`, `/guide` 390, trang chủ 360 hiện "Còn 19 ngày tới kỳ thi JLPT · Chủ nhật 06/12/2026", không tràn ngang, không lỗi console | Đạt |
| Bấm **Ẩn** thì thanh mất và tải lại vẫn ẩn | Đạt |
| Điện thoại 360: chữ gọn "Còn 19 ngày tới JLPT · 06/12", một dòng cao 34px dưới đầu trang 72px, kể cả câu dài nhất "Còn 209 ngày … 04/07 (dự kiến)"; 320 thì xuống hai dòng, không tràn. `e2e/navigation.spec.ts` kiểm tra đầu trang gập dưới 90px và thanh một dòng | Đạt |
| Đặt giờ trình duyệt sang 07/12/2026 (giờ Việt Nam): "Còn 209 ngày … 04/07/2027 (dự kiến)"; ngày 06/12: "Hôm nay thi JLPT. Chúc bạn thi tốt!" | Đạt |

## Đồng hồ bài luyện theo cấu trúc đề JLPT — 17/11/2026

Bài luyện ở lớp chia câu theo cấu trúc đề JLPT có đồng hồ đếm lên so với giờ đề thật, và trang kết quả ghi thời gian đã làm. Thiết kế ở [DD](../detail-design/teaching-service.md).

- **PASS unit** (`tests/jlpt.test.ts`):
  - Số câu mỗi phần của đề N4 là 28/29/28.
  - Bài 67 câu N4 được 25/55/13 phút, hết lúc +93 phút.
  - Bài nhỏ hơn được phần nhỏ hơn; bài không theo thứ tự phần thì không có đồng hồ.
  - Thời gian làm ghi "52 phút" hoặc "1 giờ 5 phút"; quá 6 giờ hoặc giờ ngược thì không ghi.
- **PASS Supabase local** (spec tạm, đã xóa):
  - Tạo lớp tự học, nạp ngân hàng N4 bằng `bank:sql --class`, chọn "Theo cấu trúc đề JLPT N4", 67 câu, giao bài hôm nay.
  - Lớp không đặt số câu nghe nên bài chia 22/23/22, đồng hồ ghi "đề thật khoảng 92 phút" và "phần 1/3, Chữ Hán – từ vựng (câu 1–22)".
  - Ẩn đồng hồ thì tải lại vẫn ẩn; hiện lại được.
  - Trang 360px không cuộn ngang. Trên điện thoại chỉ hiện một dòng đồng hồ, để thanh Nộp bài không che câu hỏi.
  - Nộp xong, trang kết quả và trang luyện tập hằng ngày ghi "Làm trong 1 phút (đề thật khoảng 92 phút)". Ảnh 1280px và 360px đã xem.
- **PASS:** `npm run check` 417/417; `npm run test:e2e:supabase` 46/46; `npm run test:e2e` 36/36.
- **Production:** lớp "Ôn JLPT N4 – Việt" đặt 10 câu nghe, nên bài hằng ngày là 28/29/10 câu, khoảng 93 phút.

## Soát bộ mẹo N4 và xuống dòng ở slide câu luyện — 17/11/2026

- **Soát độc lập 7 bài mẹo:** mỗi bài một agent soát (thông tin đề thi đối chiếu jlpt.jp và hướng dẫn dự thi 2026), sửa 3–18 chỗ mỗi bài. Lỗi chính:
  - Bài 3: câu q02 có phương án もらって cũng đúng (かぜを もらう), đã thay.
  - Bài 4: hai câu ★ và ví dụ mẫu xếp được hai cách; một mẹo sai về ★.
  - Bài 2 và 6: slide để lộ đáp án câu luyện ngay sau nó.
  - Bài 1 và 7: quy định bút chì sửa theo hướng dẫn dự thi 2026 (No.2, HB, B hoặc 2B); giờ có mặt là 受付時間; lịch ôn dời sang 17/11.
- **Xuống dòng:** bộ đo tạm thêm kiểm tra đề và phương án ở slide câu luyện. Lần đầu: 32 slide để mẩu lẻ ở dòng cuối, có chỗ ngắt giữa từ (「痛／いです」).
  - `app/styles/slides.css`: chữ lớn trên slide dùng `text-wrap: pretty`. Đề và phương án câu luyện dùng `word-break: keep-all`, nên chỉ xuống dòng ở dấu cách; cụm quá dài vẫn được ngắt nhờ `overflow-wrap: anywhere`.
  - Đo lại 271 slide câu luyện của 40 bài mẫu (Minna 1–25, ngữ pháp N4, mẹo N4): không còn chỗ ngắt giữa từ. 7 slide có dòng cuối ngắn nhưng là trọn một cụm (「います。」, 「（　）。」), đã xem ảnh.
  - Đo lại toàn bộ slide 7 bài mẹo sau khi soát: sạch.
- **PASS:** `npm run check` 415/415; `npm run test:e2e:supabase` 46/46; `npm run test:e2e` 36/36.
- **Production 17/11/2026:** theo yêu cầu, 16 bài được đưa vào lớp "Ôn JLPT N4 – Việt" bằng đúng các RPC app dùng (`insert_lesson_copy`, `publish_lesson`, `upsert_class_lesson`) cho tài khoản chủ lớp. Chạy thử có hoàn tác trước rồi mới chạy thật.
  - 9 bài tổng ôn được tạo từ mẫu, ở phiên bản 1.
  - 7 bài mẹo đã tạo trước đó: nháp trùng bản mẫu cũ (không có chỉnh sửa riêng), được cập nhật từ mẫu và xuất bản phiên bản mới.
  - Vị trí trong lớp 2–17, mở ngay. 4 bài cũ của lớp giữ nguyên.
  - Đọc lại sau khi chạy: nội dung 16 phiên bản khớp đúng bản mẫu; lớp có 111 mẫu ngữ pháp; 110 thẻ `grammar:` của ngân hàng N4 phiên bản 9 đều có bài giải thích trong lớp; chủ lớp đang là thành viên, nên link Tra ngữ pháp và Ôn lại mẫu hiện được.

## Mẹo học và thi JLPT N4 — 16/11/2026

Thêm 7 bài mẫu khóa `n4-tips` (195 slide, 140 câu luyện) và mục riêng ở trang Tạo bài mới. Nội dung ở [hướng dẫn nội dung](../content-authoring.md#mẹo-học-và-thi-jlpt-n4).

- **PASS local:**
  - Mỗi bài: `findPublishProblems` và `findFuriganaProblems` rỗng, xuất bản giữ nguyên nội dung, 20 câu với đáp án 5/5/5/5.
  - `tests/japanese-lessons.test.ts`: thứ tự đăng ký, đủ loại slide của bài mẹo.
  - `npm run check`: 415/415.
- **PASS Supabase local, đo slide** (spec tạm, đã xóa): tạo và xuất bản 7 bài mẹo cùng bản đồ ngữ pháp đã sửa, đo 217 slide.
  - Lần đầu bắt được ký hiệu ✗／✕ không có font (bài 5, 6), và 2 slide câu luyện bài 4 kèm bài văn 700 ký tự bị cắt.
  - Đã đổi sang ×. Bỏ 2 slide đó và nhắc làm câu 16–20 ở phần câu luyện. Đo lại sạch.
  - Ảnh ghép bài 2 và 7 đã xem bằng mắt.
  - Bảng Hán Việt → 音読み, ngoại lệ, っ, 分／本, bẫy trường âm và bộ thủ của bài 2 đã được dò tay từng chữ.
- **E2E:** `n4-grammar-review` và `minna-teaching` đạt 8/8 hai lần liên tiếp.
  - Lần chạy đầu có một lỗi ngẫu nhiên ở bài Minna 11 (ô trả lời trống sau khi tải lại), trùng lúc server dev vừa khởi động ("WebServer aborted").
  - Phần đó không đổi trong đợt này.

## Tổng ôn ngữ pháp N4 — 16/11/2026

Thêm 9 bài mẫu khóa `n4-grammar` (bản đồ + 8 bài chủ đề, 111 mẫu, 320 câu luyện), link Tra ngữ pháp của lớp và link Ôn lại mẫu. Thiết kế ở [DD](../detail-design/teaching-service.md), nội dung ở [hướng dẫn nội dung](../content-authoring.md#tổng-ôn-ngữ-pháp-n4).

- **PASS local:**
  - Mỗi bài: `findPublishProblems` và `findFuriganaProblems` rỗng, xuất bản giữ nguyên nội dung, 40 câu với đáp án 10/10/10/10, mỗi mẫu có ít nhất 2 câu, mỗi câu có thẻ mẫu của chính bài.
  - `tests/japanese-lessons.test.ts`: thứ tự đăng ký; bài chủ đề có đủ loại slide (trừ từ vựng); bản đồ có mọi mẫu; mã mẫu không trùng giữa các bài; mọi thẻ `grammar:` của ngân hàng N4 hằng ngày trỏ tới một mẫu có thật.
  - `tests/grammar-links.test.ts`: đọc thẻ, bài đầu tiên thắng, link giữ phiên bản và lớp.
  - `npm run check`.
- **PASS Supabase local, đo slide** (spec Playwright tạm, đã xóa): tạo và xuất bản cả 9 bài từ mẫu, đo 365 slide ở 1280×720 theo cùng tiêu chí với bài Minna 18–25.
  - Lần đo đầu bắt được ký hiệu ✗／✕ không font nào của trang phủ (3 bảng) và 3 câu ví dụ để lẻ 「す。」 ở dòng cuối. Đã đổi sang ×, rút ngắn câu rồi đo lại sạch.
  - Ảnh ghép slide của bản đồ và bài 5 đã xem bằng mắt.
- **PASS Supabase local, `e2e-supabase/n4-grammar-review.spec.ts`:**
  - Giáo viên tạo **Tổng ôn N4 · 4** từ mẫu, xuất bản, thêm vào lớp và giao một câu luyện có thẻ 〜ば.
  - Học viên thấy link tra cứu ở trang lớp và trang làm bài (tab mới). Trang `/grammar?class=…` có 14 mẫu, tìm "càng" ra 〜ば〜ほど, link giữ phiên bản và lớp, trang vừa 360px.
  - Kiểm tra câu và trang kết quả đều có link **Ôn lại mẫu** tới `#n4g-ba-form`.
  - Người không phải thành viên mở `/grammar?class=…` nhận 404.
  - Ảnh màn làm bài, lời giải và trang tra cứu đã xem ở 1280px và 360px.
- **PASS E2E đầy đủ:** `npm run test:e2e:supabase` 46/46 (gồm spec mới) và `npm run test:e2e` 36/36.
- **Ngân hàng N4 hằng ngày:** 105/160 câu ngữ pháp được gắn thẻ mẫu; nội dung câu không đổi (bỏ thẻ thì trùng với bản trong git). 55 câu không gắn vì hỏi trợ từ, từ nối hoặc mẫu N5 không có trong bộ.
- **Production 16/11/2026:**
  - Ngân hàng N4 đã nạp lại bằng `bank:sql --lesson n4-viet-review-bank --commit`, thành phiên bản 9: 479 câu, 105 câu có thẻ mẫu. Lớp "Ôn JLPT N4 – Việt" vẫn lấy bài hằng ngày từ phiên bản mới nhất, 67 câu mỗi ngày.
  - Chưa làm: tạo 9 bài từ mẫu và thêm vào lớp đó. Link Ôn lại mẫu chỉ hiện khi các bài đã có trong lớp.

## Bài mẫu Minna 26 — 19/11/2026

Thêm `content/starters/minna-2-26.json` (khóa `minna-2`, Sơ cấp II), đăng ký sau bài 25. Trang Tạo bài mới ghi "Bài 1–26".
- **PASS local:**
  - `tests/japanese-lessons.test.ts` 48/48: xuất bản được ngay, đủ loại slide, vị trí đáp án 10/10/10/10, câu điền chỉ hiragana.
  - `npm run check`.
- **PASS Supabase local:** script Playwright tạm (không commit) xuất bản bài bằng `publish_lesson` cho giáo viên thử, rồi đi qua 38 slide ở khung 1280×720 với mọi fragment hiện:
  - không slide nào tràn hay phải thu nhỏ;
  - không ô bảng, câu hội thoại, dòng mẫu câu hay thẻ từ nào xuống dòng (bỏ qua furigana);
  - câu ví dụ không để mẩu ≤ 4 ký tự ở dòng cuối;
  - chữ Nhật hiển thị bằng Noto Sans JP;
  - trang đọc bài không cuộn ngang ở 360 và 1280 px;
  - không lỗi console.
- Trang Tạo bài mới có thẻ bài 26 ("Sơ cấp II · 40 từ vựng · 6 mẫu câu · 38 slide · 50 câu luyện"). Bấm **Tạo bài 26 từ mẫu** mở bản nháp trong trình soạn.
- **Lỗi đã sửa nhờ đo và xem ảnh:**
  - Bảng luyện nhờ lịch sự xuống dòng.
  - Hai mẫu câu dài ngắt dòng; rút gọn, phần giải thích chuyển sang dòng nghĩa.
  - Một câu ví dụ để mẩu 3 ký tự ở dòng cuối.
  - Bốn slide quiz có phương án dài bị bẻ 2–4 dòng: phần chung đưa lên đề, phương án còn một dòng.
- **Chưa làm:**
  - Production: giáo viên tạo bài bằng nút sau khi bản này deploy.
  - Đối chiếu 40 từ với sách bản 2: không có danh sách bản 2 công khai đáng tin.
  - E2E đầy đủ chưa chạy lại.

## Bài mẫu Minna 18–25 — 16/11/2026

Thêm `content/starters/minna-1-18.json` … `minna-1-25.json` và đăng ký theo thứ tự bài. Số từ, mẫu câu và slide ở [hướng dẫn nội dung](../content-authoring.md). Mỗi bài có 50 câu luyện: 40 câu chọn chia đều 10/10/10/10 vị trí đáp án và 10 câu điền hiragana.

- **PASS local:**
  - `npm run lesson:import` cho từng file.
  - `findPublishProblems` và `findFuriganaProblems` trả về rỗng.
  - `tests/japanese-lessons.test.ts`, gồm kiểm tra mỗi vị trí đáp án chiếm 18–32%.
  - `npm run check`.
- **PASS Supabase local:** một spec Playwright tạm (đã xóa) dùng tài khoản giáo viên thử, tạo từng bài 16–25 từ mẫu, xuất bản rồi kiểm tra:
  - Mỗi slide ở khung 1280×720, hiện mọi fragment: không phần tử nào tràn khung; không ô bảng, câu hội thoại hay dòng mẫu câu nào xuống dòng (đếm dòng bỏ qua furigana); câu ví dụ xuống dòng không để lại mẩu ≤ 4 ký tự ở dòng cuối.
  - Mọi ký tự kana/kanji trên slide và trang đọc bài hiển thị bằng Noto Sans JP (hoặc Klee One); mọi ký tự có font face phủ.
  - Trình soạn và trang đọc bài không cuộn ngang ở 360px; trang đọc không cuộn ngang ở 1280px.
  - Console không có lỗi.
- **Xem ảnh:** ảnh ghép mọi slide của từng bài được xem bằng mắt.
- **Lỗi đã sửa nhờ đo:**
  - Chữ Nhật trong câu tiếng Việt hiển thị sai font, có ở cả bài 16 và 17 cũ (xem DD).
  - 14 mẫu câu bài 18, 21, 23, 24 dài nên ngắt dòng giữa từ trên slide; đã rút gọn và chuyển phần giải thích sang dòng nghĩa.
  - Thẻ "みんなの アンケート" (tên riêng trong sách) bị bỏ khỏi bài 22.
- **Chưa làm:**
  - Xuất bản lên production và gắn vào lớp. Giáo viên tạo bài bằng **Tạo bài N từ mẫu** sau khi bản này deploy.
  - E2E đầy đủ chưa chạy lại cho đợt này.
  - Hai từ bài 18 (インターネット, とくに) có nguồn không thống nhất; giáo viên nên xem lại.

## Bài mẫu Minna 17 — 16/11/2026

Thêm `content/starters/minna-1-17.json` và đăng ký sau bài 16: 40 từ, 6 mục ngữ pháp đúng trình tự bài 17, 37 slide (7 bảng, 3 hội thoại), 50 câu luyện (40 choice chia đều 10/10/10/10 vị trí đáp án, 10 fill hiragana). Ví dụ, hội thoại và bài tập tự biên soạn.

- PASS local: `npm run lesson:import -- --file content/starters/minna-1-17.json`; `findPublishProblems` và `findFuriganaProblems` trả về danh sách rỗng.
- PASS local: `tests/japanese-lessons.test.ts` (22/22) và `npm run check`.
- PASS Supabase local: một spec Playwright tạm tạo bài 16 và 17 từ mẫu bằng tài khoản giáo viên thử, xuất bản rồi mở từng slide ở khung 1280×720 (hiện mọi fragment). Không slide nào tràn khỏi khung, không lỗi console; bài 16 cho cùng kết quả như lần đo 13/11. Xem ảnh các slide bảng và hội thoại; hai dòng bị xuống hàng (slide 23 và 35) được rút ngắn. Spec tạm đã xóa sau khi đo.
- Chưa làm: xuất bản lên production và gắn vào lớp. Giáo viên tạo bài bằng **Tạo bài 17 từ mẫu** sau khi bản này deploy.

## Bài mẫu Minna 16 — 13/11/2026

Thêm `content/starters/minna-1-16.json` và đăng ký sau bài 15: 40 từ, 5 mục ngữ pháp đúng trình tự bài 16, 34 slide (6 bảng, 3 hội thoại), 50 câu luyện (40 choice, 10 fill hiragana). Ví dụ và hội thoại tự biên soạn; đối chiếu chủ điểm với đề cương của nhà xuất bản, không chép nội dung giáo trình.

- PASS local: `npm run lesson:import -- --file content/starters/minna-1-16.json` và `findPublishProblems` trả về danh sách rỗng.
- PASS local: `tests/japanese-lessons.test.ts` và `tests/lesson-visuals.test.ts`; đo bản HTML của 34 slide trong Chromium ở khung 1280×720, không có slide tràn ngang hoặc dọc.
- PASS local: 8/8 ca Playwright trong `e2e/lessons.spec.ts`; `npm run check` đạt Prettier, ESLint, TypeScript và 99/100 test, còn `tests/pipeline.test.ts` lỗi sẵn ở bước audio dry-run (không liên quan Bài 16).
- PASS production database: xuất bản `minna-1-viet-lesson-16` phiên bản 1 (`6cce0f3b-0a21-42be-8e69-369709a33c28`), gắn vào lớp ở thứ tự 16. Nội dung JSONB trùng hoàn toàn file nguồn; giáo viên và hai học viên trong lớp đọc được 34 slide qua `read_lesson_version`. Chưa kiểm tra trực tiếp giao diện production trong trình duyệt.

## Bài mẫu Minna 15 — 04/11/2026

Thêm `content/starters/minna-1-15.json` và đăng ký sau bài 14: 40 từ (12 từ có icon), 5 mục ngữ pháp, 34 slide (6 bảng, 3 hội thoại), 50 câu luyện (36 choice chia đều 9/9/9/9 vị trí, 14 fill hiragana).

- PASS local: `npm run check`, gồm test chung của bài mẫu và test hình.
- Rà nội dung trước khi đăng ký: sửa một hàng bảng biển báo còn sót chữ nháp, thay hai thẻ ôn không cần bằng từ dùng trong hội thoại (つかいかた, ききます).
- PASS local, Supabase local: tạo bài từ mẫu, xuất bản, đo từng slide trong deck 1280×720: không slide nào tràn.
- E2E chưa chạy (đợt này tạm hoãn E2E).

## Bài mẫu Minna 14 — 04/11/2026

Thêm `content/starters/minna-1-14.json` và đăng ký sau bài 13: 48 từ (11 từ có icon, 20 động từ có ghi chú nhóm và thể て), 5 mục ngữ pháp, 35 slide (6 bảng, 3 hội thoại), 50 câu luyện (36 choice chia đều 9/9/9/9 vị trí, 14 fill hiragana).

- PASS local: `npm run check`, gồm test chung của bài mẫu và test hình.
- Rà nội dung trước khi đăng ký: bỏ một phương án nhiễu dùng thể ない (chưa học tới bài 17).
- PASS local, Supabase local: tạo bài từ mẫu, xuất bản, đo từng slide trong deck 1280×720: không slide nào tràn.
- E2E chưa chạy (đợt này tạm hoãn E2E).

## Slide tự thu nhỏ khi vẫn quá cao — 03/11/2026

- PASS local: slide "Mục tiêu buổi học" của bài 3 (403 px) không bị đổi. Chèn thêm 14 dòng ghi chú cho slide cao 795 px, chuyển slide đi rồi quay lại: nội dung được thu về zoom 0,889, slide cao 721 px (reveal làm tròn 1 px), không chữ nào bị cắt.
- PASS local: bài 7 và bài 10 không có slide nào tràn sau thay đổi.
- E2E chưa chạy (đợt này tạm hoãn E2E).

## Bài mẫu Minna 10 — 03/11/2026

Thêm `content/starters/minna-1-10.json` và đăng ký sau bài 9: 48 từ (12 từ có icon), 5 mục ngữ pháp, 37 slide (6 bảng, 3 hội thoại), 50 câu luyện (36 choice chia đều 9/9/9/9 vị trí, 14 fill hiragana). Bộ bài mẫu giờ liền mạch từ bài 1 đến 13.

- PASS local: `npm run check`, gồm test chung của bài mẫu và test hình.
- PASS local, Supabase local: tạo bài từ mẫu, xuất bản, đo từng slide trong deck 1280×720: không slide nào tràn.
- PASS local: trang Tạo bài mới liệt kê 13 bài mẫu theo thứ tự; `npm run audit:layout` ở 360/768/1280px không có lỗi hay cảnh báo.
- E2E chưa chạy (đợt này tạm hoãn E2E).

## Bài mẫu Minna 9 — 03/11/2026

Thêm `content/starters/minna-1-09.json` và đăng ký sau bài 8: 48 từ (14 từ có icon), 5 mục ngữ pháp, 35 slide (5 bảng, 3 hội thoại), 50 câu luyện (36 choice chia đều 9/9/9/9 vị trí, 14 fill hiragana).

- PASS local: `npm run check`, gồm test chung của bài mẫu và test hình.
- Rà nội dung trước khi đăng ký: sửa đề dùng thể ngắn chưa học (こなかった), hàng bảng dùng 作ります chưa học, và đáp án viết こんばんは dễ nhầm với câu chào.
- PASS local, Supabase local: lần đầu slide mẫu câu về mức độ cao 723 px. Đã rút gọn giải thích của bài, và thêm bố cục mẫu câu gọn dựa trên độ rộng chữ. Bản bài cũ (giải thích dài) giờ cũng vừa khung. Bài 1–9, 11, 12, 13 không còn slide nào tràn.
- PASS local: trong khung xem trước của Presenter, hội thoại thường, gọn, dày đều giữ chữ 18 px và nghĩa 14 px; slide mẫu câu gọn là 26/16 px.
- E2E chưa chạy (đợt này tạm hoãn E2E).

## Bài mẫu Minna 8 — 03/11/2026

Thêm `content/starters/minna-1-08.json` và đăng ký sau bài 7: 50 từ (16 từ có icon), 5 mục ngữ pháp, 36 slide (5 bảng, 3 hội thoại), 50 câu luyện (36 choice chia đều 9/9/9/9 vị trí, 14 fill hiragana).

- PASS local: `npm run check`, gồm test chung của bài mẫu và test hình.
- PASS local, Supabase local: tạo bài từ mẫu, xuất bản, đo từng slide trong deck 1280×720: không slide nào tràn.
- Rà nội dung trước khi đăng ký: bỏ một câu ví dụ bỏ lửng và hai câu dùng từ chưa học (こおり, のぼります).
- E2E chưa chạy (đợt này tạm hoãn E2E).

## Bài mẫu Minna 7 — 03/11/2026

Thêm `content/starters/minna-1-07.json` và đăng ký sau bài 6: 48 từ (19 từ có icon), 5 mục ngữ pháp, 36 slide (6 bảng, 3 hội thoại), 50 câu luyện (36 choice chia đều 9/9/9/9 vị trí, 14 fill hiragana).

- PASS local: `npm run check`, gồm test chung của bài mẫu và test hình.
- PASS local, Supabase local: tạo bài từ mẫu, xuất bản, đo từng slide trong deck 1280×720. Lần đầu slide ví dụ của 「…」は 〜ごで なんですか cao 790 px, vì hai câu hỏi-đáp dài xuống dòng. Đã thêm bố cục ví dụ dày. Sau sửa, bài 1–7, 11, 12, 13 không còn slide nào tràn.
- E2E chưa chạy (đợt này tạm hoãn E2E).

## Bài mẫu Minna 6 — 03/11/2026

Thêm `content/starters/minna-1-06.json` và đăng ký sau bài 5: 48 từ (28 từ có icon), 5 mục ngữ pháp, 37 slide (6 bảng, 3 hội thoại), 50 câu luyện (36 choice chia đều 9/9/9/9 vị trí, 14 fill hiragana).

- PASS local: `npm run check`, gồm test chung của bài mẫu và test hình.
- PASS local, Supabase local: tạo bài từ mẫu, xuất bản, đo từng slide trong deck 1280×720: không slide nào tràn, kể cả bảng 3 cột "Đồng ý và từ chối" và hội thoại 6 lượt có câu dài.
- E2E chưa chạy (đợt này tạm hoãn E2E).

## Bài mẫu Minna 5 — 03/11/2026

Thêm `content/starters/minna-1-05.json` và đăng ký sau bài 4: 47 từ (17 từ có icon), 5 mục ngữ pháp, 38 slide (7 bảng, 3 hội thoại), 50 câu luyện (36 choice chia đều 9/9/9/9 vị trí, 14 fill hiragana).

- PASS local: `npm run check`, gồm test chung của bài mẫu và test hình. Lần đầu schema chặn bảng có ô tiêu đề cột trống; đã đặt tên cột.
- PASS local, Supabase local: tạo bài từ mẫu, xuất bản, đo từng slide trong deck 1280×720: không slide nào tràn, kể cả bảng 12 hàng "Ngày trong tháng".
- E2E chưa chạy (đợt này tạm hoãn E2E).

## Bài mẫu Minna 4 — 03/11/2026

Thêm `content/starters/minna-1-04.json` và đăng ký sau bài 3: 48 từ (13 từ có icon), 5 mục ngữ pháp, 38 slide (7 bảng, 3 hội thoại), 50 câu luyện (36 choice chia đều 9/9/9/9 vị trí, 14 fill hiragana).

- PASS local: `npm run check`, gồm test chung của bài mẫu và test hình.
- PASS local, Supabase local: tạo bài từ mẫu, xuất bản, đo từng slide trong deck 1280×720. Lần đầu bảng "Đọc giờ" (8 hàng) cao 733 px. Đã đổi ngưỡng bảng gọn sang trên 7 hàng. Sau sửa, bài 1, 2, 3, 4, 11, 12, 13 không còn slide nào tràn.
- E2E chưa chạy (đợt này tạm hoãn E2E).

## Bài mẫu Minna 3 — 03/11/2026

Thêm `content/starters/minna-1-03.json` và đăng ký trong `STARTER_LESSONS` sau bài 2: 52 từ (24 từ có icon), 5 mục ngữ pháp, 39 slide (6 bảng, 3 hội thoại), 50 câu luyện (36 choice với đáp án chia đều 9/9/9/9 vị trí, 14 fill hiragana).

- PASS local: `npm run check`. Test chung của bài mẫu (xuất bản được ngay, đủ loại slide, đáp án nhiều vị trí, câu điền chỉ hiragana, bản công khai không lộ ghi chú và đáp án) và test hình (mọi icon tồn tại).
- PASS local, Supabase local: tạo bài từ mẫu bằng tài khoản giáo viên thử, xuất bản, rồi đi qua từng slide trong deck 1280×720 và đo chiều cao, chiều rộng. Lần đầu ba slide hội thoại tràn (745, 750 và 865 px). Nguyên nhân là ngưỡng bố cục hội thoại, không phải nội dung bài; đã sửa ngưỡng và thêm bố cục dày. Sau sửa, bài 1, 2, 3, 11, 12, 13 không còn slide nào tràn.
- E2E chưa chạy (đợt này tạm hoãn E2E).

## Bài mẫu Minna 13 — 02/11/2026

Thêm `content/starters/minna-1-13.json` và đăng ký trong `STARTER_LESSONS`: 46 từ, 5 mục ngữ pháp, 41 slide (5 bảng, 4 hội thoại), 50 câu luyện (30 choice, 20 fill hiragana, gồm 10 câu đọc kanji). Kiểm tra tham chiếu xác nhận mọi từ vựng và mục ngữ pháp đều có trên slide.

- PASS local: `npm run check` (Prettier, ESLint, TypeScript, 151 test). Test chung của bài mẫu bao gồm schema, chuyển nháp sang nội dung xuất bản, đáp án trắc nghiệm phân bố nhiều vị trí, đáp án điền hiragana và ẩn ghi chú/đáp án khỏi dữ liệu học viên.
- PASS local: `npm run test:e2e` (35 ca hồi quy, gồm reader/slide/presenter/PDF và hướng dẫn ở 360px). Bộ này dùng catalog công khai local; chưa xác minh thao tác tạo/xuất bản/giao bài 13 với tài khoản trên cloud.
- Chưa triển khai hoặc thay dữ liệu bài/lớp trên cloud. Giáo viên duyệt chuyên môn và xuất bản bản nháp trước khi giao lớp.

## Tra ngữ pháp cho người đã đăng nhập (23/11/2026)

Trên production, thẻ **Tra ngữ pháp** ở Tự học mở `/grammar`, nhưng trang chỉ hiện "Chưa có bài học công khai" vì mọi bài đều thuộc lớp. Nay trang tra trong bài các lớp mình học và (giáo viên) bài mình đã xuất bản.

- PASS local: `npm run check` (Prettier, ESLint, TypeScript, 481 test, thêm `tests/grammar-search.test.ts`).
- PASS browser local (Supabase local, 390px), đi từ Tự học → Tra ngữ pháp: khách thấy 10 mẫu của bài công khai mẫu; học viên trong lớp có bài 27–28 thấy 28 mẫu, tìm "しか" ra 2 mẫu, bấm mở `/lessons/<bài 27>?version=…&class=…#g2705` và mục hiện ra; giáo viên thấy mẫu của các bài mình đã xuất bản. Không có lỗi JS, không tràn ngang.
- E2E chưa chạy (đợt này tạm hoãn E2E).
