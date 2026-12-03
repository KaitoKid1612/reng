# Tạm dừng đề thi thử và nghe lại audio ở trang kết quả — 03/12/2026

Người dùng muốn: (1) mở lại đề làm dở và **tạm dừng** được, đồng hồ ngừng đếm đúng chỗ đó; (2) đề nghe có nút **phát lại audio từng câu** ở trang kết quả, vì làm xong chỉ thấy đáp án và lời giải, không có file nghe để đối chiếu; (3) kiểm kỹ cách làm, luồng và giao diện cho hợp lý. Thiết kế ở [BD](../basic-design/exam-center.md#tạm-dừng-đề-và-nghe-lại-ở-kết-quả--03122026) và [DD](../detail-design/phase-3.md#tạm-dừng-đề-và-nghe-lại-ở-kết-quả--03122026).

## Quyết định và lý do

| Câu hỏi | Quyết định | Lý do |
|---|---|---|
| Đồng hồ dừng thế nào? | Máy chủ ghi `paused_at`; Làm tiếp dịch `started_at` và mốc nộp phần (`finishedSections`) đúng số giây đã nghỉ | Cả giờ làm bài, giờ từng phần và nộp tự động đều suy ra từ một `started_at`, nên dịch một mốc là đủ, không phải sửa từng chỗ tính giờ |
| Có thể sửa `started_at` từ trình duyệt không? | Không. Trigger `guard_submission_change` chỉ cho đổi trong hàm `resume_attempt` (cài `reng.resume`), và đúng bằng số giây nghỉ | `started_at` vẫn bất biến với mọi đường khác, nên không ai tự cộng giờ cho mình |
| Tạm dừng có kéo dài hạn đóng đề của lớp không? | Không. Tới hạn mà chưa làm tiếp thì nộp các câu đã lưu như mọi đề quá hạn | Tạm dừng là nghỉ trong giờ làm bài, không phải gia hạn |
| Trang đang tạm dừng có hiện câu hỏi không? | Không, và câu hỏi không được gửi tới trình duyệt | Đồng hồ đã dừng thì không được xem đề hay làm thêm |
| Mất mạng lúc bấm Tạm dừng | Chưa dừng, đồng hồ vẫn chạy, trang báo rõ | Không bao giờ dừng mà mất đáp án |
| Tạm dừng ở phần nghe | **Khoá** (người dùng chọn): nút ẩn trong phần Nghe hiểu của đề chia phần, máy chủ từ chối yêu cầu gọi thẳng (409 `listening`); các phần trước vẫn tạm dừng được | Phần nghe phát liền một mạch như phòng thi; cho dừng thì bấm Tạm dừng giữa một câu là nghe lại được câu đó. Khoá cả ở máy chủ để không lách được bằng gọi API. Đề một đồng hồ (không chia phần) không khoá |
| Luyện hằng ngày có tạm dừng không? | Không (người dùng quyết) | Bài hằng ngày không cần chặt như luyện đề |
| Nghe lại ở kết quả | Trình phát "Nghe lại" ngay dưới câu hỏi mỗi câu nghe, không đếm lượt, không giới hạn; một clip tại một thời điểm; link "Nghe lại từng câu" ở dòng Nghe hiểu | Đối chiếu ngay tại câu, cạnh đáp án và lời nghe |

## Đã kiểm tra

- **Kiểm thử migration (PGlite)** — `tests/exam-pause-migration.test.ts`:
  - đề không có `assignment_exams` không tạm dừng được;
  - tạm dừng hai lần không đổi giờ dừng; lưu và nộp trong lúc dừng trả `paused`;
  - lượt đang dừng không bị tính hết giờ theo thời gian; tới hạn chót của lớp vẫn bị nộp, giờ nộp là hạn chót;
  - sửa `started_at` trực tiếp bị trigger từ chối;
  - Làm tiếp dịch `started_at`, cộng `paused_total`, dịch `finishedSections` và tăng `draft_revision`;
  - tạm dừng trong phút ân hạn sau giờ hết đề trả `past_due`.
- **Kiểm thử đơn vị** — `tests/exam-sections.test.ts` (`examStandingAt`), `tests/exam-pause.test.ts` (`summarizePausedExam`: phần đang ở, giờ còn lại, số câu đã trả lời; `isPauseLockedAt`: khoá ở phần nghe kể cả khi nộp sớm phần đọc, không khoá ở phần đọc, không khoá khi hết giờ hoặc đề một đồng hồ).
- **`npm run check`:** format, lint, typecheck và 585/585 kiểm thử đạt.
- **E2E Supabase local:**
  - `exam-pause.spec.ts` đạt: lớp tự học, đề N5 số 1; học viên trả lời một câu, Tạm dừng, trang đề đang tạm dừng không có câu hỏi và không có đồng hồ, `paused_at` ghi trong DB; `PUT /draft` từ tab cũ trả 409 `paused`; tải lại sau 4 giây vẫn đúng giờ còn lại; trang Luyện đề ghi "Đang tạm dừng, đồng hồ chưa chạy"; Làm tiếp: câu trả lời còn, đồng hồ chênh dưới 8 giây so với trước khi dừng, `paused_at` rỗng, `paused_total` khác 0. Nộp sang phần 2: vẫn có nút Tạm dừng. Nộp sang phần nghe: không còn nút Tạm dừng, `POST /pause` trả 409 `listening` và `paused_at` vẫn rỗng. Nộp bài: 24 trình phát "Nghe lại", không có bộ đếm lượt, link "Nghe lại từng câu" đưa tới `#result-q44`, phát câu 45 thì câu 44 dừng.
  - `exam-center.spec.ts`, `jlpt-mock-exam.spec.ts`, `listening.spec.ts` đạt.
  - Sửa hai số cũ của `exam-center.spec.ts` không do đợt này: bản in đề JLPT 13 → 14 dòng và "Thêm đề có sẵn của Reng" 11 → 12 đề (10 → 11 sau khi thêm một đề), vì đề N5 07/2024 mới thêm ở các commit trước.
- **Xem giao diện thật (trình duyệt headless, dữ liệu local):** trang đề đang tạm dừng, thanh đồng hồ có nút Tạm dừng, trang kết quả có trình phát; ở 1280 và 1920 (máy tính) rồi 390 (điện thoại), nền sáng và tối. Các chỗ đã sửa sau khi xem: ô thông tin xuống dòng xấu (lưới `2fr 1fr 1fr 1fr` từ 700px, hai cột trên điện thoại), khoảng cách trên nút Làm tiếp, nút Làm tiếp chiếm cả bề rộng trên điện thoại, bỏ câu gợi ý thừa. Console và lỗi trang trong luồng thật sạch.

## Duyệt như học viên (03/12/2026)

Đi lại cả luồng như một học viên làm đề ngay trước kỳ thi, bằng trình duyệt thật ở 1440 px rồi 390 px: Luyện đề → trang bắt đầu thi → làm → Tạm dừng → trang tạm dừng → Luyện đề → Làm tiếp → nộp từng phần → phần nghe → nộp bài → kết quả → nghe lại (cả nền tối). Tìm ra và đã sửa:

| Thấy gì | Sửa |
|---|---|
| Trang tạm dừng: ô "Còn lại của phần này" xuống dòng, cao hơn các ô khác (bảng bị giới hạn 760 px) | Nhãn ngắn "Phần này còn", "Cả đề còn"; bảng rộng tới 880 px |
| Điện thoại: thanh tiến độ ở thanh dưới bị bóp còn vài điểm ảnh | Thanh có chiều rộng tối thiểu và tự xuống dòng khi hết chỗ |
| Bấm "Nộp phần 2" là audio phát ngay mà hộp xác nhận không báo, trong khi phần nghe không tạm dừng được | Hộp xác nhận báo trước: audio phát ngay, một lần mỗi câu, không tạm dừng, đeo tai nghe và chỉnh âm lượng trước |
| Trang bắt đầu thi: hai dòng về tạm dừng và phần nghe lặp ý | Gộp và rút gọn |

## Chưa làm, ghi lại

- **Giáo viên xem bài của học viên** chưa có trình phát (kết quả của họ là trang khác); việc học viên tự đối chiếu mới là yêu cầu.

## Trước khi đẩy lên production

Migration `20261203090000_exam_pause` thêm cột `paused_at`, `paused_total` và thay các hàm `check_open_attempt`, `list_expired_attempts`, `submit_expired_attempt`, `guard_submission_change`. Mã mới đọc `paused_at`, nên phải chạy `npx supabase db push --linked` (người dùng chạy) **trước** khi đẩy mã. Migration chỉ thêm cột và hàm, không đụng dữ liệu hiện có (lượt đang làm có `paused_at` rỗng, chạy như cũ).
