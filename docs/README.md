# Reng — Tài liệu dịch vụ hỗ trợ giảng dạy

Reng hướng tới dịch vụ cho nhiều giáo viên: tạo lớp, trình chiếu và chia sẻ học liệu, bài tập, tiến độ và nhắc học; dạy video qua Google Meet bên ngoài. Pilot ưu tiên dạy tiếng Nhật theo trình tự Minna no Nihongo (bài mẫu Minna 1–50, bộ ôn ngữ pháp và mẹo làm đề N4, slide hội thoại/bảng, furigana — xem [biên soạn](content-authoring.md)); luồng Việt–Trung vẫn giữ. Đã có và chạy trên production thử (https://reng-class.vercel.app, từ 29/10/2026): đăng ký giáo viên có quản trị viên duyệt, soạn bài Nhật và Việt–Trung, lớp học, bài tập, luyện tập hằng ngày, ôn tập, chia sẻ/sao chép bài và SEO cho trang công khai; nhập scan và TTS web chưa triển khai. Kiến trúc hướng tới nhiều môn/ngôn ngữ, không triển khai đồng loạt trong MVP.

[Rà soát hiện trạng ngày 14/12/2026](testing/pilot-review-2026-12-14.md) đối chiếu mục tiêu pilot, tài liệu thiết kế và cách xử lý đáp án hiragana ở bài cũ.

## Bắt đầu từ đâu

| Bạn cần | Đọc theo thứ tự |
|---|---|
| Hiểu sản phẩm | [README gốc](../README.md) → [tổng quan](00-overview.md) → [yêu cầu](01-requirements.md) → [đối chiếu source](source-alignment.md) |
| Sửa mã nguồn | [coding standards](coding-standards.md) → [kiến trúc](02-architecture.md) → [dữ liệu](03-data-design.md) → BD/DD của tính năng (mục dưới). Rule cho agent ở [AGENTS.md](../AGENTS.md) |
| Làm giao diện | [thiết kế UI](12-ui-design.md) → [màn hình](04-screen-design.md) → báo cáo rà soát giao diện mới nhất |
| Soạn nội dung, audio | [biên soạn nội dung](content-authoring.md) → [audio](06-audio.md) → [hình minh họa](illustrations.md) → [quyền sử dụng](10-risks-costs-and-licenses.md) |
| Vận hành production | [vận hành](operations.md) → [kế hoạch POC và production thử](poc-setup.md) → [chuẩn bị staging](staging-setup.md) |

Tên file và thư mục dùng tiếng Anh; ngôn ngữ nội dung tài liệu vẫn là tiếng Việt.

## Tài liệu chung

| File | Nội dung | Đọc khi nào |
|---|---|---|
| `00-overview.md` | Mục tiêu, người dùng, phạm vi | Đọc đầu tiên |
| `01-requirements.md` | Yêu cầu chức năng và phi chức năng | Trước khi chốt phạm vi |
| `02-architecture.md` | Stack, kiến trúc runtime, lớp mã nguồn, luồng dữ liệu | Trước khi sửa mã nguồn |
| `03-data-design.md` | Schema JSON nội dung và database | **Chốt trước khi code** |
| `04-screen-design.md` | Danh sách màn hình, luồng chính | Trong giai đoạn basic design |
| [`05-slide-engine.md`](05-slide-engine.md) | Cơ chế render và trình chiếu slide | Khi làm phần bài giảng |
| `06-audio.md` | Pipeline sinh, lưu và phát audio | Khi làm phần phát âm, luyện nghe |
| [`07-exercises-and-grading.md`](07-exercises-and-grading.md) | Các dạng bài tập, logic chấm, báo cáo | **Chốt trước khi code** |
| [`08-notifications.md`](08-notifications.md) | Email nhắc bài và web push | Giai đoạn 4 trở đi |
| [`09-roadmap.md`](09-roadmap.md) | Chia giai đoạn, thứ tự làm | Lập kế hoạch |
| `10-risks-costs-and-licenses.md` | Giấy phép dữ liệu, chi phí, rủi ro | **Đọc trước khi dùng dữ liệu mở** |
| [`11-design-workflow.md`](11-design-workflow.md) | Làm basic design / detail design đến đâu | Đọc cùng README |
| `12-ui-design.md` | Hệ màu, typography, ngày giờ và số, nguyên tắc giao diện | Trước khi viết component |
| `coding-standards.md` | Quy ước đặt tên, cấu trúc, TypeScript, React, kiểm tra và git | Trước khi sửa mã nguồn |
| `operations.md` | Môi trường, biến môi trường, cron, migration, phát hành, lỗi hay gặp | Trước khi deploy hoặc áp migration |
| [`changelog.md`](changelog.md) | Nhật ký thay đổi theo ngày | Muốn biết gần đây có gì mới |
| `poc-setup.md` | Công cụ, chi phí, các bước dựng POC 10 giáo viên, trạng thái production thử, Google sign-in, SEO | Trước khi đăng ký hoặc đổi dịch vụ cloud |
| `staging-setup.md` | Checklist dựng staging và nghiệm thu dịch vụ | Khi dựng môi trường mới |
| `content-authoring.md` | Soạn bài Nhật/Trung, bài mẫu Minna, bài nghe, nâng cấp bài cho lớp | Khi soạn hoặc nạp nội dung |
| `illustrations.md` | Icon từ vựng, hội thoại bong bóng, hướng dẫn tạo ảnh AI | Khi làm hình cho bài Nhật |
| `source-alignment.md` | Mức đáp ứng 22 yêu cầu dịch vụ theo lát (23% lúc audit, khoảng 70% sau các lát đã triển khai; không phải test coverage) | Khi lập kế hoạch tiếp |
| `documentation-review.md` | Rà soát toàn bộ docs ngày 29/10/2026: phạm vi, truy vết và quyết định còn mở lúc đó; các đợt sau ở mục Báo cáo kiểm thử và rà soát | Khi cần lịch sử quyết định |
| [`legal/privacy-policy-draft.md`](legal/privacy-policy-draft.md), [`legal/terms-of-use-draft.md`](legal/terms-of-use-draft.md) | Chính sách quyền riêng tư và điều khoản sử dụng: đã công bố 12/11/2026 tại `/privacy`, `/terms`; hai file ghi chỗ đặt bản chính và khác biệt so với bản nháp | Khi thêm tính năng thu thập, lưu hoặc gửi dữ liệu cá nhân theo cách mới |

## Thiết kế theo tính năng

| Tính năng | Basic Design | Detail Design | Kiểm chứng |
|---|---|---|---|
| Giai đoạn 1 — kana, nền dự án | [BD](basic-design/phase-1.md) | [DD](detail-design/phase-1.md) | [checklist](testing/phase-1.md) |
| Giai đoạn 2 — bài giảng, trình chiếu | [BD](basic-design/phase-2.md) | [DD](detail-design/phase-2.md) | [checklist](testing/phase-2.md) |
| Giai đoạn 3 — lớp học, bài giao, làm bài, ôn tập FSRS, theo dõi | [BD](basic-design/phase-3.md) | [DD](detail-design/phase-3.md) | [checklist](testing/phase-3.md) |
| Giai đoạn 4 — editor bài học, nhập CSV, email nhắc bài | [BD](basic-design/phase-4.md) | [DD](detail-design/phase-4.md) | [checklist](testing/phase-4.md) |
| Giai đoạn 5 (phần A) — luyện nghe | [BD](basic-design/phase-5.md) | [DD](detail-design/phase-5.md) | [checklist](testing/phase-5.md) |
| Dịch vụ hỗ trợ giảng dạy (29/10/2026) | [BD](basic-design/teaching-service.md) | [DD](detail-design/teaching-service.md) | [nghiệm thu và kết quả local](testing/teaching-service.md) |
| Vừa dạy vừa học: lớp tự học, chặn chủ lớp tự vào lớp dạy (CR-20), nguồn bài luyện hằng ngày, nhật ký buổi dạy, cập nhật bài từ mẫu (02/11/2026) | [BD Luồng 7](basic-design/teaching-service.md#luồng-7--vừa-dạy-vừa-học-lớp-tự-học-nhật-ký-buổi-dạy-và-cập-nhật-bài-mẫu-02112026) | [DD](detail-design/teaching-service.md#vừa-dạy-vừa-học--đã-triển-khai-02112026) | [kiểm chứng](testing/teach-and-learn.md) |
| Lịch sử bài tập hằng ngày: điểm từng ngày như trang Sheet cũ, cho học viên và giáo viên (04/11/2026) | [BD](basic-design/teaching-service.md#lịch-sử-bài-tập-hằng-ngày--04112026) | [DD](detail-design/teaching-service.md#lịch-sử-bài-tập-hằng-ngày--04112026) | [kiểm chứng](testing/flow-fixes-2026-11-03.md#lịch-sử-bài-tập-hằng-ngày-04112026) |
| Luyện đề JLPT: đề chính thức, đề Reng đúng cấu trúc đề thật, thư viện đề của lớp (19/11/2026) | [BD](basic-design/exam-center.md) | [DD](detail-design/phase-3.md#thi-thử-jlpt--09112026) | [kiểm chứng](testing/exam-center-2026-11-19.md) |
| Lộ trình khóa học trên trang lớp, bảng xếp hạng tuần giữa các lớp của một giáo viên (20/11/2026) | [BD](basic-design/learner-motivation.md) | — | [kiểm chứng](testing/learner-motivation-2026-11-20.md) |
| Từ vựng N4 theo chủ đề, luyện theo dạng đề (19/11/2026); N3 bổ sung 555 từ (09/12/2026) | [BD](basic-design/jlpt-vocab.md) | — | [kiểm chứng](testing/jlpt-vocab-2026-11-19.md), [dễ đọc hơn 04/12](testing/jlpt-vocab-readability-2026-12-04.md), [thêm dạng câu 04/12](testing/jlpt-vocab-practice-kinds-2026-12-04.md), [N3 09/12](testing/n3-vocab-2026-12-09.md) |
| Khoá tiếng Trung HSK 1: 15 bài mẫu, trang 300 từ (31/12/2026) | [BD](basic-design/hsk1-course.md) | [DD](detail-design/teaching-service.md#khoá-tiếng-trung-hsk-1--31122026) | [kiểm chứng](testing/hsk1-course-2026-12-31.md) |
| Luyện kanji theo bài; Kanji N5/N4 theo cấp có âm Hán Việt và mẹo nhớ (18/11/2026); theo bộ thủ, chữ cùng phần âm (30/11/2026); flashcard và lịch ôn kanji (07/12/2026); học chữ mới từng lượt, thứ tự nét và tập viết (08/12/2026) | [BD](basic-design/kanji-practice.md), [Kanji N5/N4](basic-design/kanji-practice.md#kanji-n5n4-theo-cấp--18112026), [theo bộ](basic-design/kanji-practice.md#học-theo-bộ-thủ-và-chữ-cùng-phần-âm--30112026), [flashcard](basic-design/kanji-practice.md#flashcard-và-lịch-ôn-kanji-theo-cấp--07122026), [học chữ mới](basic-design/kanji-practice.md#học-chữ-mới-từng-lượt-thứ-tự-nét-và-tập-viết--08122026) | — | [kiểm chứng](testing/jlpt-kanji-2026-11-18.md), [theo bộ](testing/kanji-radicals-2026-11-30.md), [flashcard](testing/n3-foundation-2026-12-07.md), [học chữ mới](testing/kanji-learn-2026-12-08.md) |
| Ôn JLPT N3: lộ trình 30 tuần, tổ chức hai lớp, cấu trúc nội dung; cấp N3 trong đề thi thử và bài hằng ngày (07/12/2026) | [BD](basic-design/n3-course.md) | — | [kiểm chứng](testing/n3-foundation-2026-12-07.md), [rà soát](testing/n3-review-2026-12-07.md) |
| Tự nộp lượt bỏ dở khi hết hạn (05/11/2026) | [BD](basic-design/phase-3.md#tự-nộp-lượt-còn-mở-khi-hết-hạn--05112026) | [DD](detail-design/phase-3.md#tự-nộp-lượt-còn-mở-khi-hết-hạn--05112026) | [rà soát](testing/system-review-2026-11-05.md) |
| Furigana trong bài tập (05/11/2026) | [BD](basic-design/phase-3.md#furigana-trong-bài-tập--05112026) | [DD](detail-design/phase-3.md#furigana-trong-bài-tập--05112026) | [rà soát](testing/system-review-2026-11-05.md) |
| Sửa lỗi hiển thị bài đã giao (05/11/2026) | [BD](basic-design/phase-3.md#sửa-lỗi-hiển-thị-bài-đã-giao--05112026) | [DD](detail-design/phase-3.md#sửa-lỗi-hiển-thị-bài-đã-giao--05112026) | [rà soát](testing/system-review-2026-11-05.md) |
| Tin nhắn giao bài cho nhóm lớp (06/11/2026) | [BD](basic-design/phase-3.md#tin-nhắn-giao-bài-cho-nhóm-lớp--06112026) | [DD](detail-design/phase-3.md#tin-nhắn-giao-bài-cho-nhóm-lớp--06112026) | [rà soát](testing/project-audit-2026-11-06.md) |
| Điểm danh trong nhật ký buổi dạy (06/11/2026) | [BD](basic-design/teaching-service.md#điểm-danh-trong-nhật-ký-buổi-dạy--06112026) | [DD](detail-design/teaching-service.md#điểm-danh-trong-nhật-ký-buổi-dạy--06112026) | [rà soát](testing/project-audit-2026-11-06.md) |
| Số câu nghe mỗi ngày, bài 70 câu, mở lại slide (07/11/2026) | [BD](basic-design/teaching-service.md#số-câu-nghe-mỗi-ngày-bài-70-câu-và-mở-lại-slide--07112026) | [DD](detail-design/teaching-service.md#số-câu-nghe-mỗi-ngày-bài-70-câu-và-mở-lại-slide--0711-và-09112026) | [rà soát](testing/review-2026-11-09.md) |
| Thi thử JLPT N5/N4 (09/11/2026) | [BD](basic-design/phase-3.md#thi-thử-jlpt--09112026) | [DD](detail-design/phase-3.md#thi-thử-jlpt--09112026) | [kiểm chứng](testing/jlpt-mock-exam-2026-11-09.md) |
| Lịch sử thi thử JLPT trên trang Tiến độ và trang học viên (11/11/2026) | [BD](basic-design/phase-3.md#thi-thử-jlpt--09112026) | [DD](detail-design/phase-3.md#lịch-sử-thi-thử-jlpt--11112026) | [kiểm chứng](testing/cleanup-2026-11-11.md) |
| Phiên bản cũ gọn hơn (11/11/2026) | [BD](basic-design/teaching-service.md#phiên-bản-cũ-gọn-hơn--11112026) | — | [kiểm chứng](testing/cleanup-2026-11-11.md) |
| Trang Hướng dẫn dễ đọc hơn: thẻ chọn phần, mục lục theo khi cuộn, mỗi mục một thẻ (12/11/2026) | [BD](basic-design/teaching-service.md#trang-hướng-dẫn-dễ-đọc-hơn--12112026) | [DD](detail-design/teaching-service.md#trang-hướng-dẫn-dễ-đọc-hơn--12112026) | [rà soát](testing/ui-polish-2026-11-11.md#trang-hướng-dẫn-12112026) |
| Làm tiếp đề xuất giao diện: Hôm nay dạy gì ở trang chủ, tiến độ lớp, làm bài từng câu trên PC, ôn tập, lịch học và chuỗi ngày, âm thanh (11/11/2026) | [BD](basic-design/teaching-service.md#làm-tiếp-các-đề-xuất-giao-diện--11112026-chiều) | [DD](detail-design/teaching-service.md#làm-tiếp-các-đề-xuất-giao-diện--11112026-chiều) | [rà soát](testing/ui-polish-2026-11-11.md#đề-xuất-tiếp-theo-đã-làm-cùng-ngày) |
| Giao diện dễ dùng và sinh động hơn: trang chủ thành viên, mục lục trang lớp, tiến độ làm bài, hiệu ứng luyện tập (11/11/2026) | [BD](basic-design/teaching-service.md#giao-diện-dễ-dùng-và-sinh-động-hơn--11112026) | [DD](detail-design/teaching-service.md#giao-diện-dễ-dùng-và-sinh-động-hơn--11112026) | [rà soát](testing/ui-polish-2026-11-11.md) |
| Giao diện sáng và tối (10/11/2026) | — | [DD](detail-design/teaching-service.md#giao-diện-sáng-và-tối--10112026) | [rà soát](testing/code-review-2026-11-10.md#gộp-giao-diện-sáng-và-tối) |
| Tạm dừng đề thi thử và nghe lại audio ở trang kết quả (03/12/2026) | [BD](basic-design/exam-center.md#tạm-dừng-đề-và-nghe-lại-ở-kết-quả--03122026) | [DD](detail-design/phase-3.md#tạm-dừng-đề-và-nghe-lại-ở-kết-quả--03122026) | [kiểm chứng](testing/exam-pause-replay-2026-12-03.md) |
| Xem lại kết quả từng câu thay danh sách dài (03/12/2026) | [BD](basic-design/exam-center.md#xem-lại-kết-quả-từng-câu--03122026) | [DD](detail-design/phase-3.md#xem-lại-kết-quả-từng-câu--03122026) | [kiểm chứng](testing/result-review-2026-12-03.md) |
| Đề JLPT N4 tháng 07/2024, 12/2024, 07/2025 và 12/2025 với bản ghi âm gốc cắt theo câu (27/11/2026; hai đề 2024 thêm 30/11/2026) | [BD](basic-design/exam-center.md#đề-jlpt-n4-tháng-072025--27112026), [biên soạn 07/2024](content-authoring.md#đề-jlpt-n4-tháng-072024-30112026), [biên soạn 12/2024](content-authoring.md#đề-jlpt-n4-tháng-122024-30112026), [biên soạn 07](content-authoring.md#đề-jlpt-n4-tháng-072025-27112026), [biên soạn 12](content-authoring.md#đề-jlpt-n4-tháng-122025-27112026) | [DD](detail-design/phase-3.md#đề-trọn-bộ-ngoài-jlptjp-và-audio-thu-sẵn--27112026) | `tests/jlpt-recorded-tests.test.ts` |
| Bộ đề JLPT N5, N4 có bản in: đề chính thức 2018, 2012 và đề thi thử Reng cố định (23/11/2026) | [prompt](prompts/jlpt-exam-sets.md), [BD](basic-design/exam-center.md#bộ-đề-có-bản-in--23112026) | [DD](detail-design/phase-3.md#bộ-đề-cố-định-và-bản-in-jlpt--23112026) | [kiểm chứng](testing/jlpt-exam-sets-2026-11-23.md) |
| Thi đấu cả lớp ngay trên slide, học viên trả lời bằng điện thoại (18/11/2026) | [BD](basic-design/teaching-service.md#thi-đấu-cả-lớp--18112026) | [DD](detail-design/teaching-service.md#thi-đấu-cả-lớp--18112026) | [kiểm chứng](testing/teaching-service.md#thi-đấu-cả-lớp--18112026) |
| Mã QR trên slide của lớp (18/11/2026) | [slide](05-slide-engine.md#mã-qr-trên-slide--đã-làm-18112026) | [DD](detail-design/teaching-service.md#mã-qr-trên-slide-của-lớp--18112026) | [kiểm chứng](testing/teaching-service.md#mã-qr-trên-slide--18112026) |
| Đếm ngược kỳ thi JLPT, đồng hồ bài luyện theo cấu trúc đề (17/11/2026) | — | — | [đếm ngược](testing/teaching-service.md#đếm-ngược-kỳ-thi-jlpt-trên-mọi-trang--17112026), [đồng hồ](testing/teaching-service.md#đồng-hồ-bài-luyện-theo-cấu-trúc-đề-jlpt--17112026) |
| Mẫu ngữ pháp hay sai (18/11/2026); tra ngữ pháp cho người đã đăng nhập (23/11/2026) | — | — | [hay sai](testing/teaching-service.md#mẫu-ngữ-pháp-hay-sai--18112026), [tra ngữ pháp](testing/teaching-service.md#tra-ngữ-pháp-cho-người-đã-đăng-nhập-23112026) |
| Tổng ôn ngữ pháp N4 và mẹo làm đề N4 (16–17/11/2026) | [biên soạn](content-authoring.md#tổng-ôn-ngữ-pháp-n4), [mẹo N4](content-authoring.md#mẹo-học-và-thi-jlpt-n4) | — | [ôn ngữ pháp](testing/teaching-service.md#tổng-ôn-ngữ-pháp-n4--16112026), [mẹo](testing/teaching-service.md#mẹo-học-và-thi-jlpt-n4--16112026) |
| Bài mẫu Minna 16–50 (13–23/11/2026) | [biên soạn](content-authoring.md#bài-tiếng-nhật-theo-trình-tự-minna-no-nihongo-pilot) | — | [bài 16–26](testing/teaching-service.md#bài-mẫu-minna-26--19112026), [đối chiếu bài 26–50](testing/minna-lesson-26-coverage.md) |
| Nguồn đề JLPT và câu tự biên soạn (09–10/11/2026) | [biên soạn](content-authoring.md#nguồn-đề-jlpt-và-câu-tự-biên-soạn) | — | `tests/jlpt-original-drafts.test.ts` |
| Lịch sử bài tập từ Sheets (đã gỡ khỏi giao diện ngày 04/11/2026, dữ liệu còn giữ) | [BD](basic-design/learning-history.md) | [DD](detail-design/learning-history.md) | [kiểm chứng cũ](testing/learning-history.md) |
| Quản lý bài học/bài tập Nhật–Trung | [quy trình biên soạn/nâng cấp bài](content-authoring.md#quản-lý-và-nâng-cấp-bài-cho-lớp-nhậttrung) | — | [phạm vi, kết quả và checklist](testing/teaching-management.md) |

Luồng soạn bài được chốt: giáo viên tự soạn theo mẫu, bắt đầu bài dễ, nhập bảng → dựng slide → tạo câu luyện → giao lớp ([biên soạn nội dung](content-authoring.md)).

## Báo cáo kiểm thử và rà soát

Mới nhất ở trên. Mỗi báo cáo ghi trạng thái lúc viết; phần "còn lại" của báo cáo cũ có thể đã được làm ở báo cáo sau.

### 30/12/2026

- Đề Reng N3 mở được trong lớp, bài hằng ngày không lấy câu của đề, giao lại bài hôm nay sau khi xóa: [đã sửa, kết quả](testing/exam-and-daily-fixes-2026-12-30.md).

### 28/12/2026

- Rà giao diện bốn vai trò: [đã sửa, kết quả](testing/ui-check-2026-12-28.md).

### 25/12/2026

- Trang lớp, Giảng dạy, Đăng nhập, Ngữ pháp, Quản trị cùng phong cách trang chủ: [đã sửa, kết quả](testing/inner-pages-2026-12-25.md).
- Đề không hạn, bớt chú thích, thanh dưới đáy: [đã sửa, kết quả](testing/fewer-notes-and-open-exams-2026-12-25.md).

### 24/12/2026

- Trải nghiệm học viên, lối đi tiếp, huy chương, mất mạng: [phạm vi, kết quả](testing/learner-experience-2026-12-24.md).

### 23/12/2026

- Danh sách lớp, bài và danh mục một kiểu ở mọi vai trò: [lỗi đã sửa, kết quả](testing/lists-2026-12-23.md).

### 21/12/2026

- Giao diện điện thoại và máy tính, tốc độ ở phần mã: [số đo trước/sau, lỗi đã sửa](testing/ui-and-speed-2026-12-21.md).

### 17/12/2026

- Trang Luyện đề ngắn lại, đồng hồ JLPT, nộp bài cùng lúc chấp nhận đáp án: [kết quả](testing/exam-page-and-submit-race-2026-12-17.md).
- Rà soát giao diện web và điện thoại, mọi trang và vai trò: [kết quả](testing/ui-review-2026-12-17.md).
- Trang nhiều lớp, nhiều bài, mọi dạng câu trên điện thoại 360–390px: [kết quả](testing/many-items-phone-2026-12-18.md).
- Sửa, xóa bài đã giao, trang quản trị, trang chính mới và tốc độ: [số đo trước/sau, kiểm chứng](testing/manage-and-engage-2026-12-17.md).
- Trang ngắn lại bằng tab, danh sách chia trang và ô tìm: [số đo trước/sau, lỗi đã sửa](testing/shorter-pages-2026-12-17.md).

### 07/12/2026

- Học Kanji theo bộ thủ và xem màu từng thành phần trên thẻ: [thiết kế chi tiết](detail-design/kanji-learning.md), [kiểm thử](testing/kanji-radical-learning-2026-12-09.md).
- Học kanji từng lượt 5 chữ, thứ tự nét KanjiVG, ô tập viết và thẻ chữ gọn: [test, mở tay](testing/kanji-learn-2026-12-08.md).
- Nền N3 (cấu trúc đề 102 câu, chấm ba phần, bài hằng ngày N3, giới hạn 90/120 câu) và flashcard kanji có lịch ôn: [test, mở tay, còn lại](testing/n3-foundation-2026-12-07.md). Rà soát nội dung, logic và giao diện N3 cùng ngày: [báo cáo](testing/n3-review-2026-12-07.md).

### 04/12/2026

- Luyện từ vựng N4 thêm dạng chọn cách đọc, chọn từ theo nghĩa và chế độ Như đề: [cách tạo phương án, tỉ lệ, kiểm chứng](testing/jlpt-vocab-practice-kinds-2026-12-04.md).
- Trang Từ vựng N4 dễ đọc hơn: [vấn đề, thay đổi, kiểm chứng](testing/jlpt-vocab-readability-2026-12-04.md).

### 03/12/2026

- Tạm dừng đề thi thử (đồng hồ dừng tại chỗ, làm tiếp) và nghe lại audio từng câu ở trang kết quả: [kiểm chứng và các quyết định](testing/exam-pause-replay-2026-12-03.md).
- Xem lại kết quả từng câu (Danh sách câu ✓/✗, nhảy qua câu sai) thay danh sách dài: [kiểm chứng và các quyết định](testing/result-review-2026-12-03.md).

### 01/12/2026

- Bổ sung phạm vi N5: [đo độ phủ N5/N4, 148 câu mới, kết quả rà soát](testing/n5-coverage-2026-12-01.md).
- Rà giao diện giáo viên: [dòng hướng dẫn もんだい có furigana, các trang giáo viên ở 390/1280/1920](testing/ui-check-2026-12-01.md).

### 01/12/2026

- Bài đọc và ngân hàng của Việt: [đếm theo dạng, thêm 60 câu đọc, trần 600 câu](testing/n4-difficulty-2026-12-01.md#bài-đọc-và-ngân-hàng-của-việt-cùng-ngày).
- Đề N4 của Reng so với 7 đề thật và chính thức: [chấm 340 câu, phần nghe in sẵn câu hỏi đã sửa, đề xuất viết lại 13 câu](testing/n4-difficulty-2026-12-01.md).

### 30/11/2026

- Rà giao diện học viên buổi chiều: [kết quả thi thử gọn hơn, Tiến độ ghi /180, Kanji theo bộ bỏ dòng lặp](testing/ui-check-2026-11-30.md).
- Đối chiếu đề thi thử với đề JLPT thật: [điểm, sàn, giờ đề cũ và mới, phần nghe, việc cần người dùng quyết](testing/jlpt-realism-2026-11-30.md).
- Động lực khi làm bài và tự nộp khi hết giờ: [chuỗi câu đúng, kết quả so với lượt trước, trang kết quả sau khi Reng tự nộp](testing/learner-motivation-2026-11-30.md).
- Đề thi thử theo từng phần: [giờ và khoá từng phần, mở lại đề, phiếu điểm](testing/exam-sections-2026-11-30.md).
- Kanji theo bộ thủ và chữ cùng phần âm: [dữ liệu bộ theo Unihan, kiểm chứng trang](testing/kanji-radicals-2026-11-30.md).

### 25/11/2026

- Rà soát sâu UI, logic, luồng dùng và cách phát triển: [lỗi đã sửa (dữ liệu, học viên, giáo viên, hiệu năng), việc cần người dùng quyết, đề xuất còn lại, nhận xét quy trình](testing/deep-review-2026-11-25.md).
- Rà soát giao diện, dữ liệu, logic và câu chữ 26/11/2026: [luồng mời vào lớp, Hôm nay học gì, nộp hộ bài quá hạn, khoảng 190 chỗ câu chữ, việc cần người dùng quyết](testing/review-2026-11-26.md).
- Giao diện toàn site: [9 lỗi đã sửa (lưới slide, link trong đoạn văn, trình soạn nhảy dòng, focus khi lỗi, bản in đề…), đề xuất còn lại](testing/ui-check-2026-11-25.md).

### 23/11/2026

- Bộ đề JLPT N5, N4 có bản in: [đề chính thức, đề Reng cố định, bản in A4](testing/jlpt-exam-sets-2026-11-23.md).
- Bài mẫu Minna 26–50: đối chiếu từng bài với sách bản 2 ([bài 26](testing/minna-lesson-26-coverage.md), [27](testing/minna-lesson-27-coverage.md), [28](testing/minna-lesson-28-coverage.md), [29](testing/minna-lesson-29-coverage.md), [30](testing/minna-lesson-30-coverage.md), [31](testing/minna-lesson-31-coverage.md), [32](testing/minna-lesson-32-coverage.md), [33](testing/minna-lesson-33-coverage.md), [34](testing/minna-lesson-34-coverage.md), [35](testing/minna-lesson-35-coverage.md), [36](testing/minna-lesson-36-coverage.md), [37](testing/minna-lesson-37-coverage.md), [38](testing/minna-lesson-38-coverage.md), [39](testing/minna-lesson-39-coverage.md), [40](testing/minna-lesson-40-coverage.md), [41](testing/minna-lesson-41-coverage.md), [42](testing/minna-lesson-42-coverage.md), [43](testing/minna-lesson-43-coverage.md), [44](testing/minna-lesson-44-coverage.md), [45](testing/minna-lesson-45-coverage.md), [46](testing/minna-lesson-46-coverage.md), [47](testing/minna-lesson-47-coverage.md), [48](testing/minna-lesson-48-coverage.md), [49](testing/minna-lesson-49-coverage.md), [50](testing/minna-lesson-50-coverage.md)).
- Tra ngữ pháp cho người đã đăng nhập: [kiểm chứng](testing/teaching-service.md#tra-ngữ-pháp-cho-người-đã-đăng-nhập-23112026).

### 13–20/11/2026

- Đối chiếu bài Minna 1–26 với sách bản 2 (từ vựng, ngữ pháp, từ tham khảo) 20/11/2026: [kết quả từng bài](testing/minna-coverage-2026-11-20.md).
- Lộ trình khóa học và bảng xếp hạng tuần 20/11/2026: [thiết kế](basic-design/learner-motivation.md), [kiểm chứng](testing/learner-motivation-2026-11-20.md).
- Mã bài dễ đọc và thứ tự danh sách bài 20/11/2026: [rà soát mã trên giao diện, migration, test](testing/lesson-ids-order-2026-11-20.md).
- 4 đề Reng N4 chuẩn và nâng cao 19/11/2026: [dữ liệu, chống trùng, soát độc lập](testing/n4-reng-exams-2026-11-19.md).
- Ngân hàng bài hằng ngày N3, bài 1–5, 31/12/2026: [cách soạn, soát và mô phỏng](testing/n3-daily-bank-2026-12-31.md).
- 2 đề Reng N3 chuẩn 09/12/2026: [dữ liệu, bản in, soát độc lập](testing/n3-reng-exams-2026-12-09.md).
- Từ vựng N3 bổ sung 09/12/2026: [soát độc lập, dữ liệu, giao diện](testing/n3-vocab-2026-12-09.md).
- Soát lần hai bài N3 12–16, đề Reng N3 và từ vựng N3 09/12/2026: [kết quả](testing/n3-second-review-2026-12-09.md).
- Rà soát toàn dự án và sửa 11/12/2026: [đã sửa, kiểm chứng, việc cần quyết](testing/review-fixes-2026-12-11.md).
- Bớt chú thích và ghi nguồn trên các trang 09/12/2026: [phạm vi, kiểm tra](testing/fewer-notes-2026-12-09.md).
- Ngân hàng đề N4 19/11/2026: [cấu trúc, định dạng, câu nghe, furigana, hai đề chính thức](testing/n4-bank-audit-2026-11-19.md).
- Độ khó, độ lặp và phạm vi N4 27/11/2026: [chấm độ khó so với đề thật, lịch sử bài hằng ngày, câu bổ sung](testing/n4-difficulty-coverage-2026-11-27.md).
- Giao diện toàn site 18/11/2026: [bố cục mọi trang với khách, học viên, giáo viên và toàn bộ E2E](testing/site-ui-audit-2026-11-18.md).
- Kanji N5/N4 theo cấp: [dữ liệu, soát độc lập và kiểm chứng trang](testing/jlpt-kanji-2026-11-18.md).
- Bài hằng ngày theo cấu trúc đề JLPT: [phân tích độ lặp, nguồn số câu từng もんだい, kiểm chứng bộ chọn câu và ngân hàng N4 theo dạng đề](testing/jlpt-daily-format-2026-11-13.md).

### 11/11/2026

- Giao diện dễ dùng và sinh động hơn: [8 chỗ chưa hợp lý đã sửa, kiểm chứng trình duyệt và axe hai giao diện, đề xuất tiếp theo](testing/ui-polish-2026-11-11.md).
- Dọn mã và gọn giao diện: [mã thừa đã xóa, phiên bản cũ gập lại, Cập nhật từ mẫu chỉ khi khác mẫu, lịch sử thi thử JLPT, E2E cả đợt](testing/cleanup-2026-11-11.md).
- Nguồn đề JLPT thật: [rà soát khoảng 40 nguồn, chỉ hai tập đề chính thức trên jlpt.jp dùng được](testing/jlpt-official-sources-2026-11-11.md); [rà lại 35 nguồn ngày 23/11/2026](testing/jlpt-exam-sets-2026-11-23.md#nguồn-trên-mạng).

### 10/11/2026

- Rà soát quy ước mã nguồn và tài liệu: [script JLPT viết lại bằng TypeScript, tách file lớn, quy ước code đầy đủ, tài liệu và trang Hướng dẫn cập nhật theo tính năng mới](testing/code-review-2026-11-10.md).

### 09/11/2026

- Thi thử JLPT: [kiểm chứng logic, database, E2E và trình duyệt, lỗi bắt được, việc khi đưa lên production](testing/jlpt-mock-exam-2026-11-09.md).
- Rà soát sau đợt merge 07/11: [tên migration khớp production, số câu nghe mỗi ngày, lưu vị trí slide, CI và định dạng](testing/review-2026-11-09.md).

### 06/11/2026

- Rà soát giao diện, luồng và database: [quyền và quan hệ dữ liệu, 72 kịch bản E2E, crawl 326 trang, phát hiện còn lại, tin nhắn giao bài và điểm danh](testing/project-audit-2026-11-06.md).

### 05/11/2026

- Rà soát tài liệu, mã nguồn và trải nghiệm: [ngày giờ một định dạng, thuật ngữ giao bài, sổ tay vận hành, kiến trúc viết lại, phần còn lại](testing/system-review-2026-11-05.md).

### 04/11/2026

- Rà soát giao diện: [đã sửa (3 đợt), cách kiểm tra và các đề xuất còn lại theo thứ tự](testing/ux-review-2026-11-04.md).
- Kiểm tra các dạng bài tập: [từng dạng trên điện thoại, kết quả, Sổ lỗi, Ôn tập và những gì đã sửa](testing/question-types-review-2026-11-04.md).
- Bộ đề nghe Minna 1–15: [90 câu, cách nạp, sinh audio và kiểm tra](testing/listening-set-2026-11-04.md); hướng dẫn ở [soạn bài › Làm bài nghe](content-authoring.md#làm-bài-nghe).
- Kiểm tra cập nhật thư viện: [đã nâng bản vá, bản lớn còn giữ và lý do](testing/dependency-check-2026-11-04.md).

### 03/11/2026

- Lỗi luồng học và dạy: [chức năng đang lỗi trên production, phần đã sửa và phần cần quyết định](testing/flow-fixes-2026-11-03.md).
- Kiểm tra bố cục bằng code: [công cụ `npm run audit:layout`, lỗi tìm thấy và cách sửa](testing/layout-audit-2026-11-03.md).
- Đăng nhập bằng Google: [kiểm tra local và phần chưa thử](testing/google-sign-in-2026-11-03.md); [các bước bật trên Google Cloud, Supabase và Vercel](poc-setup.md#bật-đăng-nhập-bằng-google-03112026).
- Trang chung không gắn môn: [trang chủ, header, metadata và ảnh chia sẻ giới thiệu nơi dạy online chung, trang Tự học theo môn và phần còn gắn với ngôn ngữ](testing/platform-neutral-ui-2026-11-03.md).
- Công cụ giáo viên: [chấp nhận đáp án tương đương, từ chối yêu cầu giáo viên, audio tiếng Trung, danh sách ID dài](testing/teacher-tools-2026-11-03.md); [kịch bản học thử trên điện thoại](testing/device-trial-plan-2026-11-03.md).
- Soạn câu sắp xếp và đọc hiểu: [hai dạng bài mới trên cả hai trình soạn và câu kiểm tra riêng, lỗi mất đoạn văn khi sửa câu ngân hàng ôn và kiểm chứng](testing/question-authoring-2026-11-03.md).
- Sửa độ đúng dữ liệu học tập: [ID mục không bị cấp lại, hàng ôn, flashcard theo bản lớp ghim, thử lại khi mất phản hồi, chuỗi ngày học](testing/data-correctness-2026-11-03.md).
- Bài tập học viên cho cả tiếng Nhật và tiếng Trung: [chỗ gắn cứng tiếng Nhật đã sửa, luyện chữ Hán, kiểm tra ngôn ngữ ngân hàng ôn và phần còn lại](testing/exercise-languages-2026-11-03.md).

### 02/11/2026

- Rà soát độ dễ dùng và dạy online Nhật–Trung: [vấn đề đã sửa, số đo trước/sau, quy trình dạy một buổi và đề xuất tiếp theo](testing/user-flow-review-2026-11-02.md).
- Rà soát hiện trạng: [lỗi còn xác nhận được, giới hạn kiểm chứng và thứ tự ưu tiên](testing/project-health-2026-11-02.md). Lúc đó bộ kiểm tra đạt 161/161; báo cáo phân biệt lỗi source, việc vận hành cần nghiệm thu và cải tiến sản phẩm.
- [Rà soát lỗi lần 2](testing/code-review-2026-11-02.md): liên kết lịch sử hai bước, giữ chỉnh sửa trình soạn sau lần lưu mất phản hồi, sự cố triển khai trước migration và việc chờ áp lại.
- [Sửa điểm N5 ngày 01/11](testing/grading-correction-2026-11-02.md); [bổ sung ngân hàng ôn N4](testing/n4-review-bank.md).

### 30/10/2026

- [Bug UI, cải tiến đã giao, vấn đề còn mở và kết quả kiểm chứng](testing/user-flow-review.md). Các mục đề xuất và chưa kiểm thử được ghi trạng thái riêng.
- [Rà soát mã nguồn](testing/code-review-2026-10-30.md): lỗi đã sửa, lỗi còn mở và việc vận hành production khi chưa có email riêng.
- [Đổi domain pilot](testing/domain-change.md).

## Nguyên tắc xuyên suốt

Một nguồn nội dung draft dùng cho nhiều preview. Xuất bản tạo version bất biến; lớp ghim version, bài giao giữ snapshot. Sửa draft không tự đổi bài đang dạy hoặc điểm cũ. V1 Nhật và v2 Việt–Trung cùng chạy.

## Trạng thái tài liệu

Định hướng dịch vụ được cập nhật ngày 29/10/2026. Giai đoạn 1–4, phần A giai đoạn 5 và các lát dịch vụ đã ghi ở [đối chiếu source](source-alignment.md) đã có mã nguồn và chạy trên production thử từ 29/10/2026 cho lớp pilot; kết quả/giới hạn kiểm chứng xem checklist từng giai đoạn, chưa nghiệm thu đầy đủ với lớp học thật. Hướng dẫn khởi động tại README.md ở thư mục gốc.

Các quyết định trong tài liệu là đặc tả dự kiến, không phải tính năng đã hoàn thành. Phần nào đã triển khai thì cập nhật lại file tương ứng thay vì viết tài liệu mới. Mốc triển khai và tiêu chí nghiệm thu lấy theo `09-roadmap.md`; font, màu và kích thước lấy theo `12-ui-design.md`.

Đợt bổ sung này tập trung vào phiên bản nội dung, quyền truy cập, nộp bài, dữ liệu ôn tập và vận hành. Giá, quota, giấy phép và điều khoản dịch vụ trong tài liệu cũ chưa được kiểm chứng lại; phải xác minh từ nguồn chính thức trước khi chọn gói hoặc nhập dữ liệu bên ngoài.

## Phạm vi rà soát và phần còn mở

[Rà soát toàn bộ tài liệu](documentation-review.md) ghi phạm vi từng file, nguồn quyết định, phần đã đồng bộ và các lựa chọn provider/font/voice/gói còn phải xác minh trước tích hợp thật. Đợt này chỉ sửa Markdown, không viết code hoặc chạy dịch vụ mới. Không dùng chữ “đã có tài liệu” thay cho “đã triển khai/đã nghiệm thu”.
