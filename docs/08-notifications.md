# Nhắc bài

Rà soát dịch vụ Việt–Trung ngày 29/10/2026. Email local có bằng chứng giai đoạn 4; quota nhiều giáo viên và gửi thật chưa nghiệm thu. Giáo viên không tự bật đồng ý nhận tin thay học sinh; giao bài không tự phát sinh email ngoài lựa chọn người nhận.

## Chọn kênh

MVP dùng email opt-in và mục việc cần làm trong website. Từ 10/11/2026 có thêm Web Push (thông báo trình duyệt, mục bên dưới) vì production chưa gửi được email; Zalo OA ngoài phạm vi. Hiệu quả nhắc học cần đo trên lớp thử, không suy ra từ tỷ lệ mở email ước lượng. Không cam kết kênh miễn phí khi số giáo viên/lớp tăng.

## Dịch vụ gửi email

Quyết định 26/11/2026: production gửi email qua Gmail của người vận hành (`leviet1612@gmail.com`, máy chủ `smtp.gmail.com:465`, mật khẩu ứng dụng của Google). Lý do: Reng chưa có tên miền riêng (`reng-class.vercel.app` là tên miền của Vercel, không thêm được bản ghi DNS), mà Resend bắt buộc tên miền đã xác minh; số người dùng còn ít.

- Thư xác nhận email và đặt lại mật khẩu do Supabase gửi qua SMTP của Gmail (`[remotes.production.auth.email.smtp]` trong `supabase/config.toml`). Có SMTP riêng thì gói Free dùng được mẫu thư tiếng Việt và gửi tới mọi địa chỉ, không chỉ thành viên dự án.
- Giới hạn: Gmail cá nhân khoảng 500 thư mỗi 24 giờ (vượt thì Google khóa gửi tới 24 giờ); Supabase đặt 30 thư/giờ (`[remotes.production.auth.rate_limit]`). Đủ cho vài lớp; khi đông hơn thì chuyển sang tên miền riêng và một dịch vụ gửi thư.
- Mật khẩu ứng dụng mở được cả hộp thư của tài khoản: chỉ để ở `~/.config/reng/supabase-prod.env` và biến môi trường Vercel, không đưa vào git. Đổi mật khẩu Google thì mật khẩu ứng dụng bị hủy và thư ngừng gửi cho tới khi tạo lại.

Code gửi email nhắc học (`lib/server/email-provider.ts`) có adapter Resend cho gửi thật và Mailpit local. Tính ngân sách theo số người opt-in, loại email và retry; gói/provider khác cần kiểm chứng trước đổi, không đặt ngưỡng lớp cố định dựa trên free tier cũ.

Bản triển khai giai đoạn 4 dùng template chuỗi có escape và CSS inline (lib/notifications/templates.ts) thay cho react-email, vì email được dựng trong route handler cron. Local gửi vào Mailpit; production dùng Resend qua HTTP với Idempotency-Key. Chi tiết tại [DD giai đoạn 4](detail-design/phase-4.md).

## Cấu hình tên miền

Làm sai thì email vào thẳng spam và bạn không bao giờ biết.

1. Gửi từ tên miền riêng, ví dụ `nhacbai@reng.example`. Không gửi thư mang địa chỉ Gmail qua máy chủ của dịch vụ khác: thư sẽ trượt kiểm tra DMARC của Gmail và vào spam. Gửi bằng chính máy chủ SMTP của Gmail, như production từ 26/11/2026, thì không bị.
2. Thêm ba bản ghi DNS: SPF, DKIM, DMARC. Resend hướng dẫn từng bước, khoảng 20 phút.
3. Thêm header one-click unsubscribe.

Trước gửi thật kiểm tra yêu cầu domain/xác thực của đúng provider và nơi nhận, dùng địa chỉ gửi thuộc domain đã xác minh. DNS và khả năng gửi phải thử lại khi cấu hình thay đổi, không coi một lần cấu hình là đủ vĩnh viễn.

Email nhắc học phải có lựa chọn nhận tin và cách hủy. Không dùng phần này để kết luận miễn trừ pháp lý cho loại email nào; kiểm tra yêu cầu vận hành trước gửi thật. Bản hiện tại có header/link hủy theo DD phase-4; ví dụ:

```
List-Unsubscribe: <https://reng.example/unsubscribe/abc123>
List-Unsubscribe-Post: List-Unsubscribe=One-Click
```

Nó bảo vệ danh tiếng tên miền: học viên chán sẽ bấm hủy thay vì bấm "báo spam".

## Nguyên tắc nội dung

**Không có gì để nói thì đừng gửi.** Học viên hôm qua đã ôn hết thẻ, không có bài tập sắp hạn — bỏ qua ngày đó.

Email ngày nào cũng đến mà ngày nào cũng rỗng thì sau hai tuần không ai mở nữa. Đây là quy tắc quan trọng hơn mọi thứ khác trong file này.

## Ba loại email

### Hằng ngày cho học viên

Gửi 20h, chỉ khi có việc.

Nội dung:
- Tiêu đề có tên học viên và một con số cụ thể: "Hà ơi, hôm nay có 12 từ cần ôn". Không dùng "Nhắc nhở học tập hằng ngày" — cái đó trông như thư quảng cáo.
- Chuỗi ngày học liên tiếp. Người ta ngại làm đứt chuỗi hơn là ngại bỏ một buổi học.
- Số thẻ cần ôn, bài tập sắp hết hạn
- Một từ của ngày kèm câu ví dụ
- Một nút lớn duy nhất: "Ôn 12 thẻ ngay"
- Chân email: lý do nhận, link đổi tần suất, link hủy

Cho học viên chọn: hằng ngày, chỉ khi sắp hết hạn, hoặc tắt hẳn.

### Hằng tuần cho học viên

Tổng kết tuần: học bao nhiêu từ mới, điểm bài tập, so với tuần trước.

Đây mới là thứ tạo cảm giác tiến bộ. Email hằng ngày thúc hành động, email hằng tuần cho thấy kết quả.

### Hằng ngày cho giảng viên

Gửi 6h sáng. Tóm tắt lớp: ai nộp bài, câu nào cả lớp sai nhiều, ai đang bỏ bài.

Đọc trên đường tới lớp là biết buổi hôm nay cần chữa gì. Chỉ tốn thêm một email mỗi ngày.

## Tùy chọn và chống gửi trùng

Lưu lựa chọn tại notification_preferences theo `03`. Mặc định tắt; học viên chủ động đăng ký daily hoặc due_only, tổng kết tuần có lựa chọn riêng; giảng viên bật teacher_digest riêng. due_only nghĩa là bài chưa nộp có hạn trước khi hết ngày mai (giờ Việt Nam). Dùng ngày lịch thay vì "24 giờ tới" để cron Hobby có chạy lệch tới 59 phút cũng không sót bài. Mỗi lần gửi phải kiểm tra lại tùy chọn và việc còn cần làm. Ngày thống kê theo Asia/Ho_Chi_Minh.

Khóa `(user_id, email_type, for_date)` của email_log chống tạo trùng công việc, nhưng không tự bảo đảm API gửi chỉ thực hiện một lần.

1. Tạo job pending với idempotency_key cố định từ khóa ghép; nếu đã tồn tại thì dùng job đó.
2. Worker nhận job bằng cập nhật nguyên tử sang sending, tăng attempts và đặt lease_until để hai worker không gửi cùng lúc.
3. Gửi với cùng idempotency_key khi provider hỗ trợ; thành công lưu provider_message_id, sent_at và status sent.
4. Lỗi chắc chắn chưa gửi thì đánh failed để retry có backoff và giới hạn số lần. Không xóa lịch sử lỗi. Vì mỗi cron chạy một lần một ngày, lần thử lại đầu là 5 giây sau, ngay trong lượt chạy (`deliverPendingEmails` giành hàng đợi thêm một vòng nếu còn giờ); lần sau chờ 15 phút rồi 60 phút, tức lượt cron kế tiếp (từ 11/12/2026). Bản tổng hợp sáng cho giáo viên còn sót quá 12:00 cùng ngày thì lượt khác (lượt 20:00) hủy; lượt tổng hợp, kể cả chạy tay, vẫn gửi.
5. Timeout không rõ provider đã gửi hay chưa: đối soát theo provider_message_id/idempotency key trước khi thử lại. Nếu provider không hỗ trợ chống trùng hoặc hết cửa sổ chống trùng thì cần xử lý thủ công; không hứa exactly-once.
6. Worker chết được tiếp nhận lại sau khi lease hết hạn, vẫn theo quy tắc đối soát trên.

Link hủy dùng token ngẫu nhiên hoặc chữ ký có phạm vi, không dùng user_id thuần. Hủy cập nhật tùy chọn ngay và vô hiệu hóa các job chưa gửi. Webhook phải xác thực chữ ký, xử lý sự kiện lặp an toàn; bounce/complaint dừng gửi tới địa chỉ đó cho tới khi xử lý.

## Theo dõi mở email

Cột `opened_at` lấy từ webhook đã xác thực. Tín hiệu mở email có thể thiếu hoặc bị proxy tải tự động; không dùng riêng tín hiệu này để kết luận học viên ngừng học.

Tiến độ/bài nộp trong website là căn cứ chính để giáo viên xem ai cần hỗ trợ. Không tự nhắn qua kênh khác hoặc coi không mở email là không học.

## Lịch chạy

| Email | Giờ VN | Cron (UTC) |
|---|---|---|
| Nhắc học viên | 20:00 | `0 13 * * *` |
| Tóm tắt giảng viên | 06:00 | `0 23 * * *` |
| Tổng kết tuần | Chủ nhật 19:00 | `0 12 * * 0` |

Vercel Cron chạy theo UTC. Việt Nam là UTC+7, không có giờ mùa hè nên không phải lo lệch theo mùa.

## Web Push

**Đã làm 10/11/2026** theo lựa chọn của người dùng (nhắc học bằng thông báo trình duyệt trước, email sau).

- **Bật:** trang Cài đặt › **Nhắc học**, mục **Thông báo trên thiết bị này**, chỉ hiện khi server có khóa VAPID. Trình duyệt chỉ hỏi quyền khi người dùng bấm **Bật thông báo trên thiết bị này**, không hỏi lúc mở trang. Trang báo riêng các trường hợp: trình duyệt không hỗ trợ; iPhone, iPad chưa thêm Reng vào màn hình chính (`app/manifest.ts`, chế độ `standalone`, biểu tượng 192/512); quyền đã bị chặn. Bật xong có **Gửi thử** và **Tắt trên thiết bị này**. Nếu tần suất nhắc đang là Không nhắc, bật thông báo đổi nó thành hằng ngày.
- **Lưu:** `push_subscriptions` (endpoint `https`, khóa `p256dh`/`auth`, user agent, số lần lỗi) và `push_log` (mỗi người, mỗi loại, mỗi ngày một dòng), migration `20261110112415_web_push.sql`; chỉ `service_role` đọc ghi. Endpoint phải thuộc dịch vụ push của trình duyệt (FCM, Mozilla, Windows, Apple; `lib/notifications/push-endpoint.ts`), nên không ai lưu được một địa chỉ tùy ý để server gửi tới. Mỗi người giữ tối đa 10 thiết bị, thiết bị cũ nhất bị thay. Một trình duyệt có một endpoint: người khác đăng nhập và bật trên trình duyệt đó thì thiết bị chuyển sang người đó. Đăng xuất hủy đăng ký trong trình duyệt (`SignOutButton`); dòng trên server tự xóa lần gửi sau khi dịch vụ push trả 404/410. Xóa tài khoản xóa cả hai bảng của người đó.
- **Gửi:** job `student-reminders` lúc 20:00 (`sendPushReminders`, `lib/server/push.ts`) chạy cả khi chưa có email: với mỗi người có thiết bị và tần suất nhắc khác Không nhắc, dùng chung `describeReminderWork` với email ("không có việc thì không gửi"), giành chỗ trong `push_log` trước rồi mới gửi, nên chạy lại cùng tối không gửi trùng. Nội dung một dòng (`describeReminderPush`): số bài cần làm kèm bài đầu tiên và hạn, số thẻ cần ôn; bấm vào mở Lớp của tôi. Thư viện `web-push` 3.6.7 mã hóa `aes128gcm`, ký VAPID, TTL 12 giờ. Thiết bị lỗi 5 lần liên tiếp (lỗi khác 404/410) bị gỡ. Mỗi lần gửi chờ tối đa 5 giây, các thiết bị của một người gửi cùng lúc, mỗi lượt xử lý 6 người cùng lúc theo thứ tự xáo mới mỗi tối (nếu hết giờ thì người bị bỏ không phải luôn là cùng những người), và phần push chỉ dùng 15 giây đầu của lượt cron; sau đó không giành thêm người nào (trả về `skipped`); lỗi của một người không dừng cả nhóm (`Promise.allSettled`, đếm vào `failed`), email dùng phần còn lại đến mốc 45 giây và thư chưa gửi kịp ở lại hàng đợi cho lượt sau. Thiết bị lưu trước khi có kiểm tra endpoint mà không thuộc dịch vụ push nào bị gỡ ở lần gửi kế tiếp.
- **Service worker** `public/sw.js` chỉ hiện thông báo và mở trang khi bấm (chỉ đường dẫn trong site), không cache gì.
- **Kiểm chứng local:** `tests/push-message.test.ts`, `tests/web-push-migration.test.ts`; chạy job hai lần với một dịch vụ push giả qua HTTPS (một thiết bị nhận, một thiết bị trả 410): lần đầu gửi một thông báo và gỡ thiết bị hỏng, lần sau không gửi; luồng Bật, Gửi thử, Tắt trên trang cài đặt với trình duyệt giả lập quyền (Chromium headless luôn báo quyền bị chặn và không có dịch vụ push). Chưa thử trên thiết bị thật: cần khóa VAPID trên production.
- **Production (11/11/2026):** migration `20261110112415` đã áp, khóa VAPID có trên Vercel trước bản deploy `31f13dd`; `/manifest.webmanifest` và `/sw.js` trả 200. Người dùng đã bật và gửi thử trên thiết bị thật.
- Chưa làm: nhắc bằng push cho tóm tắt lớp của giáo viên và tổng kết tuần; tin gấp kiểu "bài hết hạn trong 2 giờ" (Hobby chỉ cho cron mỗi ngày một lần).

Lưu ý: iOS chỉ hỗ trợ web push khi người dùng đã thêm trang vào màn hình chính; trang cài đặt và trang Hướng dẫn có các bước.

## Thời điểm xin quyền

Đừng hỏi ngay lúc học viên mở trang lần đầu — gần như ai cũng từ chối.

Hỏi sau khi học viên hoàn thành phiên ôn đầu tiên, lúc họ đang có cảm giác tích cực: "Nhắc bạn ôn mỗi tối nhé?"

## Phạm vi dịch vụ nhiều giáo viên

Dịch vụ mới giữ opt-in và job idempotency hiện tại. Giáo viên chỉ xem việc cần nhắc của lớp mình; không xem địa chỉ email/lịch học ngoài phạm vi. Trước khi gửi, kiểm tra lại membership, trạng thái nộp, hạn và lựa chọn nhận tin. Mã/lời mời lớp không tự đăng ký nhận email. Bổ sung quota/tốc độ gửi theo giáo viên và audit trước mở nhiều giáo viên; chưa triển khai quota này. Không đưa signed URL scan, đáp án test, notes hay link Meet riêng vào email digest không đúng đối tượng.
