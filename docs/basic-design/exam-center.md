# Basic Design — Luyện đề JLPT

Ngày 19/11/2026. Người dùng muốn một chỗ "vào là luyện đề", xem được mọi đề: đề chính thức các năm, đề Reng tự soạn, đề thi thử. Hai lựa chọn của người dùng:

- **Giáo viên mở đề** (không đổi database), thay vì học viên tự mở đề.
- **Soạn thêm 3 đề N5**, vì N5 chưa có đề Reng nào.

## Màn hình `/exams` (Luyện đề)

Mọi tài khoản đã đăng nhập; mục **Luyện đề** ở thanh đầu trang. Không cho máy tìm kiếm thu thập (`PRIVATE_PATHS`).

- **Trang ngắn (17/12/2026, người dùng yêu cầu):** mỗi lớp một tab, thêm tab **Bản in** cho giáo viên và chủ lớp; chỉ một lớp và không có bản in thì không có tab. Số cạnh tên lớp là số đề còn chờ người xem làm; trang mở ở lớp đầu tiên có đề như vậy. Mỗi tab có địa chỉ riêng (`/exams?class=<mã lớp>`, `/exams?view=print`) và trang chỉ đọc thư viện của lớp đang mở.
  - Đề đã mở xếp đề chưa xong trước, 6 đề một trang; thư viện và đề có sẵn 5 đề một trang; Bản in 8 đề một trang. Danh sách dài hơn một trang có ô tìm ("N4 2025").
  - Mỗi đề một dòng: tên, số phút và giờ đóng ở trái, nút hoặc kết quả ở phải (thay bảng có cột).
  - Đề chỉ mở được một lần thì rời thư viện khi đã mở: nó đã có trong danh sách đề đã mở, kèm Bản in và Mở lại.
  - Mở hay thêm đề xong, hoặc gặp lỗi, trang giữ nguyên tab của lớp và báo ở đầu.
- Mỗi lớp tiếng Nhật của người dùng có một mục; lớp không có đề và không có nguồn đề thì không hiện. Từ 30/11/2026 lớp mình làm chủ luôn hiện khi còn đề có sẵn để thêm.
  - Lớp đang học và lớp tự học: bảng **đề đã mở** gồm tên, số phút, giờ đóng đề (cột "Đóng lúc", trước 26/11/2026 ghi "Hạn bắt đầu") và kết quả.
    - Chưa làm: **Làm đề**. Đang làm: **Làm tiếp**. Quá giờ đóng hoặc giáo viên đã bấm Đóng bài: "Đề đã đóng" (từ 26/11/2026 xét cả Đóng bài).
    - Đã nộp: điểm ước tính /180, "Ước tính đỗ" hoặc lý do chưa đỗ, và **Xem kết quả**. Chưa tới lúc công bố điểm thì ghi "Đã nộp, chờ công bố điểm".
  - Lớp mình dạy: cùng bảng, thay kết quả bằng link tới bài nộp của lớp.
- Lớp mình làm chủ (lớp tự học hoặc lớp dạy) có thêm **Thư viện đề của lớp**, gồm các bài lớp ghim mà ghép được trọn đề:
  - **Đề chính thức** (sách 2012, 2018 trên jlpt.jp): một đề, nút **Mở đề này**; đã mở thì rời thư viện.
  - **Ngân hàng viết theo dạng đề** (mọi câu có nhãn dạng như `kanji-reading`, câu nghe có `jlpt:n5`/`jlpt:n4` và `section:n`): tên đề kế tiếp "Đề Reng N5 số k", nút **Mở đề này**. Đề ghép không trùng câu với các đề trước của lớp; hết câu mới vẫn mở được, đề mới lặp câu ra ít nhất.
  - **Không chú thích (27/11/2026, người dùng yêu cầu):** mỗi dòng chỉ có tên đề và nút, không ghi nguồn, "Đề trọn bộ", "Đã mở cho lớp" hay số đề còn ghép được. Đầu trang chỉ có tiêu đề "Luyện đề JLPT". Bảng đề đã mở bỏ cột Loại (tên đề đã nói loại); mục Bản in chỉ ghi tên đề, bỏ số "Đề 1" và số câu. Thông báo mở đề và lỗi rút còn một câu. Trang bắt đầu thi chỉ ghi: số phút tính từ lúc bấm Bắt đầu thi, hết giờ tự nộp, câu nghe phát một lần (bỏ cách chia giờ, lời khuyên chỗ ngồi, đếm ngược kỳ thi vì thanh đầu trang đã có). Kết quả JLPT bỏ câu giải thích "điểm chỉ là ước tính" (điểm đã ghi "ước tính") và đếm ngược. Còn giữ một dòng cảnh báo khi bài nguồn đang mở với học viên (lớp dạy). Bìa bản in vẫn ghi nguồn theo điều kiện dùng của jlpt.jp.
- **Thêm đề có sẵn (30/11/2026):** dưới Thư viện đề có mục gập **Thêm đề có sẵn của Reng (n đề)**, liệt kê các đề trọn bộ đi kèm Reng mà lớp chưa có: bốn đề jlpt.jp (N5/N4, 2018 và 2012) và các đề trong `content/jlpt/tests/`. Thư viện còn trống thì mục này mở sẵn (dòng "Thư viện chưa có đề…" đã bỏ ngày 17/12/2026)
  - Mỗi dòng: tên đề, link **Bản in** (để xem trước), nút **Thêm vào thư viện** (lúc chờ ghi "Đang thêm…", bấm đúp chỉ thêm một lần).
  - Bấm thêm: chủ lớp nhận đề thành một bài của mình (tạo một lần, dùng chung cho mọi lớp của họ, có ghi nguồn với đề jlpt.jp), bài được xuất bản và gắn vào lớp ở cuối danh sách. Bài đóng với học viên tới 07/12/2026 (hoặc mở ngay nếu đã qua ngày đó), nên học viên chỉ gặp câu hỏi trong đề thi thử. Trang cuộn về lớp, báo "Đã thêm đề vào thư viện của lớp…", đề hiện trong Thư viện đề với nút **Mở đề này**.
  - Trước đây việc này phải chạy `npm run official:sql` theo email giáo viên và tên lớp; script vẫn còn, cùng fingerprint nên bài tạo bằng script không bị tạo lại.
- Mở đề: đúng cấp của nguồn, số phút theo cấp (N5 90, N4 115), công bố điểm ngay sau khi nộp. Từ 25/12/2026 đề mở từ thư viện **không có hạn**, học viên làm lúc nào cũng được (trước đó đóng sau 30 ngày ở lớp tự học, 7 ngày ở lớp dạy). Giáo viên muốn có hạn thì đặt ở Sửa hoặc xóa, hoặc giao đề ở Thi thử JLPT với ô Mở đến. Dùng lại `publishJlptExam`. Xong thì trang cuộn tới đúng lớp đó: thông báo ngay dưới tên lớp ("Đã mở đề mới…" ở lớp mình học; ở lớp mình dạy thì báo đã mở cho lớp, vì giáo viên không có nút Làm đề) và dòng đề mới tô nền. Lỗi thì thông báo ở đầu trang.
- Bấm **Mở đề này** một lần chỉ mở một đề: trong lúc chờ nút ghi "Đang mở…" và bị khoá, bấm đúp không mở thêm đề.
- Lớp tự học: chủ lớp là học viên duy nhất, nên mở đề xong làm luôn được. Lớp dạy: chủ lớp mở, học viên thấy đề ở trang Luyện đề của mình.

## Bố cục (kiểm tra UI 19/11/2026)

- Máy tính (từ 1100 px): bảng của mọi lớp chung độ rộng cột, nên trang dài vẫn dò thẳng một cột. Loại, số phút, giờ đóng đề không xuống dòng.
- Cột kết quả: điểm /180 in đậm, kết luận và lý do chữ nhỏ bên dưới, **Xem kết quả** bên phải.
- Điện thoại: mỗi đề một khối, gồm tên đề, một dòng "Loại · số phút · Hạn bắt đầu …", rồi kết quả.

## Đề Reng đúng cấu trúc đề thật

- Ngân hàng viết theo dạng đề, đủ câu cho mọi dạng của cấp (`fillsJlptTest`), cho ra đề đúng số câu và thứ tự như đề thật (`composeJlptExam`, `jlptTestParts`):
  - **N4: 85 câu.** Từ vựng 7/5/8/4/4; ngữ pháp và đọc hiểu 13/4/4/3/3/2; nghe 8/7/5/8.
  - **N5: 67 câu.** Từ vựng 7/5/6/3; ngữ pháp và đọc hiểu 9/4/4/2/2/1; nghe 7/6/5/6.
  - **N3: 102 câu** (từ 07/12/2026). Từ vựng 8/6/11/5/5; ngữ pháp và đọc hiểu 13/5/5/4/6/4/2 (thêm 内容理解（長文）); nghe 6/6/3/4/9 (thêm 概要理解). Giờ 30/70/40 phút; chấm ba phần /60, mỗi phần sàn 19, tổng đỗ từ 95 ([BD N3](n3-course.md#phần-nền-n3-đã-làm--07122026)).
- Mỗi dạng chọn câu chưa ra ở các đề trước của lớp. Câu cùng đoạn văn đi liền nhau.
- Ngân hàng thiếu một dạng thì quay về cách cũ (`JLPT_PRESETS`: N5 25/20/20, N4 và N3 25/25/20).
- Form **Thi thử JLPT** ở trang Giao bài xem trước đúng con số này.

| Cấp | Đề chính thức | Đề Reng (không trùng câu) |
| --- | --- | --- |
| N4 | 2012 (97 câu), 2018 (98 câu) | 2 đề từ ngân hàng hằng ngày; thêm 2 đề chuẩn và 2 đề nâng cao ở ngân hàng riêng (19/11/2026, [kiểm chứng](../testing/n4-reng-exams-2026-11-19.md)) |
| N5 | 2012 (89 câu), 2018 (91 câu) | 3 đề (ngân hàng mới `n5-jlpt-mock.json`) |

## Bộ đề có bản in — 23/11/2026

Người dùng muốn mỗi cấp N5, N4 có 3 đề hoàn chỉnh, làm được trên Reng và in ra giấy được, ưu tiên đề đã từng thi có nguồn hợp pháp ([prompt](../prompts/jlpt-exam-sets.md)).

| Cấp | Đề 1 | Đề 2 | Đề 3 |
| --- | --- | --- | --- |
| N5 | Đề chính thức tập 2018 (91 câu) | Đề chính thức tập 2012 (89 câu) | Đề thi thử Reng N5 số 1 (67 câu, từ `n5-jlpt-mock.json`) |
| N4 | Đề chính thức tập 2018 (98 câu) | Đề chính thức tập 2012 (97 câu) | Đề thi thử Reng N4 số 1 (85 câu, từ `n4-jlpt-mock-standard.json`) |

- Rà lại nguồn trên mạng ngày 23/11/2026: jlpt.jp vẫn chỉ có hai tập đề chính thức; 問題例 2009 chỉ là câu mẫu (N5 29, N4 34 câu, dạng đề trước 2010), không đủ một đề. Vì vậy Đề 3 là đề thi thử Reng.
- **Đề thi thử Reng cố định:** ghi sẵn danh sách câu trong `content/jlpt/reng-exam-sets.json`, đúng cấu trúc `jlptTestParts`, giữ mã câu của ngân hàng. Tên đề "Đề thi thử Reng N5 số 1", không ghi tháng năm thi, không gọi là đề thi cũ.
  - Lớp ghim ngân hàng chứa đủ câu của đề thì Thư viện đề có thêm dòng đề cố định, nút **Mở đề này** (mở một lần) và link **Bản in**.
  - Câu của đề cố định tính là đã ra: số đề còn ghép được của ngân hàng giảm, và đề Reng ghép sau không lặp câu. Số thứ tự "Đề Reng N5 số k" của ngân hàng không tính đề cố định.
  - Phần nghe N5 lấy từ 32 câu nghe mới (41–72), vì 40 câu nghe đầu cũng nằm trong ngân hàng ôn hằng ngày của lớp Minna.
- **Bản in** (`/exams/print/<mã đề>`): chỉ giáo viên đang làm chủ một lớp tiếng Nhật còn hoạt động mở được, vì bản in có đáp án. Học viên thấy thông báo, không thấy đề. Bản in không đổi lịch mở hay đóng đề của lớp.
  - Bốn tập: **Đề** và **Phiếu trả lời** cho học viên; **Đáp án và giải thích**, **Lời thoại nghe** cho giáo viên.
  - A4 dọc, đen trắng. Mỗi phần thi (言語知識（文字・語彙）, 言語知識（文法）・読解, 聴解) bắt đầu trang mới, ghi số phút như đề thật. Không cắt một câu hay một đoạn đọc qua hai trang.
  - Đầu tập ghi cấp, tên đề, thời gian và dòng nguồn: 出典 jlpt.jp cho đề chính thức, "Đề thi thử do Reng biên soạn, không phải đề thi thật." cho đề Reng.
  - Câu nghe có mã QR tới file MP3 của câu; tập Lời thoại nghe có thêm link và, với đề chính thức, link bản ghi âm gốc trên jlpt.jp.
  - Nút **In / Lưu PDF** mở hộp thoại in của trình duyệt.
- Trang Luyện đề có mục **Bản in đề JLPT** (giáo viên và chủ lớp). Mục "Đề mẫu chính thức trên mạng" (link tới jlpt.jp) đã bỏ ngày 27/11/2026 theo yêu cầu người dùng.
- **Đề nào cũng có bản in (27/11/2026):** danh sách Bản in đề JLPT có thêm hai đề N4 trọn bộ (07/2025, 12/2025; thứ tự: đề jlpt.jp, đề trọn bộ, đề Reng). Ở Thư viện đề, dòng đề jlpt.jp và đề trọn bộ có link Bản in như đề Reng cố định. Từ 27/11/2026 dòng ngân hàng ghép đề cũng có Bản in: in đúng đề kế tiếp ("Đề Reng N5 số k") mà nút Mở đề này sẽ mở, vì đề ghép dùng hạt giống cố định theo lớp, bài và số đề đã mở; chỉ khác nếu lớp mở một đề khác xen vào giữa lúc in và lúc mở. Trong danh sách đề đã mở của lớp, chủ lớp có link Bản in cạnh tên mọi đề, kể cả đề ghép: in đúng các câu lớp đã làm. Bìa đề trọn bộ không có dòng nguồn hay dòng "đề thi thử Reng".
- Hướng dẫn in ở [/guide](../../app/guide/page.tsx), mục "In đề JLPT ra giấy".

## Đề JLPT N4 tháng 07/2025 — 27/11/2026

Cùng ngày có thêm đề tháng 12/2025, làm giống hệt (thiếu 文字・語彙 câu 6–10 do ảnh đề không có). Ngày 30/11/2026 thêm đề tháng 07/2024 và 12/2024 (mỗi đề đủ 85 câu, từ PDF và bản ghi nghe), đứng đầu các đề trọn bộ theo thứ tự thời gian.

Người dùng đưa một đề N4 trọn bộ (câu hỏi, đáp án, ảnh trang đề và file nghe MP3) và muốn giao cho lớp của mình.

- Đề vào Reng như đề chính thức: một bài riêng, làm một lượt, đủ mọi câu theo thứ tự đề, có giờ như đề thật. Tên trong Thư viện đề là tên bài ("Đề JLPT N4 tháng 07/2025").
- Phần nghe phát bản ghi âm gốc, mỗi câu một đoạn; học viên thấy lời thoại sau khi trả lời như các câu nghe khác.
- Chưa có bản in A4 cho đề này (bản in chỉ có ở các đề trong mục Bản in đề JLPT).
- Dữ liệu và cách nạp ở [soạn nội dung](../content-authoring.md#đề-jlpt-n4-tháng-072025-27112026).

## Giờ từng phần, làm lại và phiếu điểm — 30/11/2026

Người dùng muốn đề thi thử đúng như kỳ thi thật: có giờ và khoá giờ cho từng phần, đề đã ra làm lại được, điểm chấm theo mức đỗ của JLPT. Hai lựa chọn của người dùng: **chủ lớp mở lại đề** (không phải học viên tự bấm làm lại) và **nộp sớm một phần thì sang phần sau ngay**, phần sau có đủ giờ của nó.

- **Làm theo từng phần:** đề chia ba phần như đề thật, mỗi phần một giờ riêng (N4: chữ Hán – từ vựng 25, ngữ pháp – đọc hiểu 55, nghe hiểu 35 phút; N5: 20, 40, 30). Đề không có phần nghe chỉ có các phần còn lại.
  - Trang chỉ hiện câu của phần đang làm; đầu phần ghi "Phần 1/3: Chữ Hán – từ vựng · câu 1–21", đồng hồ đếm giờ còn lại của phần.
  - Hết giờ phần nào thì phần đó khoá và tự sang phần sau, có dòng báo "Hết giờ phần 1…". Phần cuối hết giờ thì tự nộp.
  - Làm xong sớm: bấm **Nộp phần này**, xác nhận (có số câu trống của phần), phần sau bắt đầu ngay với đủ số phút; giờ thừa bỏ đi. Không quay lại phần đã qua.
  - Server cũng khoá: lưu hay nộp đáp án cho phần đã qua hoặc phần chưa tới đều không được nhận.
  - Trang bắt đầu thi ghi số phút từng phần và các quy tắc trên trong một đoạn (thay câu "số phút tính từ lúc bấm Bắt đầu thi" của 27/11/2026).
- **Làm tiếp:** đồng hồ vẫn chạy khi đóng trang; mở lại thì vào đúng phần đang tới giờ. Đề đã quá giờ mà chưa nộp hiện "Hết giờ, xem kết quả" thay vì "Làm tiếp". Từ 03/12/2026 học viên cần nghỉ thì bấm **Tạm dừng** để dừng đồng hồ ([bên dưới](#tạm-dừng-đề-và-nghe-lại-ở-kết-quả--03122026)); đóng trang mà không bấm thì đồng hồ vẫn chạy như phòng thi.
- **Làm lại:** mỗi đề vẫn một lượt. Chủ lớp có nút **Mở lại** cạnh tên đề trong bảng đề đã mở (mọi loại đề): mở một đề mới cùng câu, cùng thứ tự, tên "… — lần 2", không có hạn (đề công bố điểm sau hạn thì đóng sau 30 ngày). Kết quả lần trước giữ nguyên để so sánh. Lớp tự học tự mở lại được; lớp dạy thì giáo viên quyết khi nào cho làm lại.
- **Chấm điểm theo mức đỗ JLPT:** cách chấm đã đúng quy tắc đỗ của JLPT N4/N5 từ trước (ngôn ngữ – đọc hiểu /120 sàn 38, nghe hiểu /60 sàn 19, tổng /180 đỗ từ 80 ở N5, 90 ở N4; phải đạt cả ba). Trang kết quả nay trình bày như phiếu điểm: ba dòng, mỗi dòng điểm, mức cần đạt và Đạt/Chưa đạt. Từ 07/12/2026 đề N3 có bốn dòng (kiến thức ngôn ngữ, đọc hiểu, nghe hiểu, mỗi phần /60 sàn 19, rồi tổng /180 đỗ từ 95); bảng thi thử ở trang Tiến độ gộp hai cột điểm phần thành một cột **Điểm từng phần** ("Ngôn ngữ 30/60 · Đọc 25/60 · Nghe 40/60"). Điểm vẫn là ước tính quy đổi theo tỉ lệ câu đúng, vì JLPT chấm theo độ khó từng câu mà Reng không có.

- **Rà giao diện cùng ngày (desktop 1280/1440/1920, điện thoại 390, nền tối):**
  - Trang bắt đầu thi liệt kê ba phần thành từng dòng (tên phần, số câu, số phút) và ba gạch đầu dòng quy tắc, thay đoạn văn dài. Đề đã nộp ghi "Bạn đã nộp đề này." (trước là "đã dùng hết số lượt"); chủ lớp tự học có thêm nút **Làm lại đề này**.
  - Đang thi: dưới tên phần có dải các phần (phần đã khoá có dấu ✓, phần đang làm tô màu, phần sau ghi số phút; điện thoại chỉ ghi tên phần đang làm). Thanh dưới đếm câu đã trả lời của phần đang làm ("Phần này: đã trả lời 3/21"), dòng dưới đồng hồ chỉ còn "Hết giờ tự sang phần 2". Các ô Hạn, Lượt làm, Xem điểm ẩn trong lúc thi để câu đầu lên cao hơn.
  - Kết quả: tổng /180 và kết luận đứng đầu, cạnh ba thanh điểm (ngôn ngữ – đọc hiểu, nghe hiểu, tổng), mỗi thanh có vạch mức cần đạt và nhãn Đạt/Chưa đạt; giờ nộp, thời gian làm và số câu đúng ghi một dòng dưới kết luận. Bỏ ô phần trăm (1,5%) vì là điểm thứ hai dễ nhầm. Câu đúng theo phần thành danh sách một dòng mỗi phần. Đáp án sai của học viên tô đỏ như ở sổ lỗi.
  - Trang Luyện đề: nút Mở lại chỉ hiện khi học viên chủ lớp đã nộp, đề đã đóng hoặc đã hết giờ (lớp mình dạy thì luôn hiện), để không mở thừa đề khi chưa làm.

Chi tiết ở [DD](../detail-design/phase-3.md#giờ-từng-phần-mở-lại-đề-phiếu-điểm--30112026); kiểm chứng ở [báo cáo](../testing/exam-sections-2026-11-30.md).

## Đối chiếu với đề thật — 30/11/2026

Người dùng hỏi cách chấm, điểm liệt, phần nghe và cấu trúc đã giống đề thi thật chưa. Đối chiếu với trang chính thức của jlpt.jp ([kiểm chứng](../testing/jlpt-realism-2026-11-30.md)):

- **Giống đề thật:**
  - Điểm: hai phần tính điểm, ngôn ngữ – đọc hiểu /120 sàn 38, nghe /60 sàn 19, tổng /180 đỗ từ 80 (N5) hoặc 90 (N4). Phải đạt cả ba; đề thiếu phần thì không ước tính điểm.
  - Giờ từng phần theo lịch rút gọn từ kỳ thi 12/2020 cho đề theo cấu trúc hiện nay.
  - Số câu và thứ tự dạng câu của đề chính thức, đề N4 thật và đề Reng.
  - Phần nghe phát một lần. Câu 発話表現 và 即時応答 chỉ có tiếng, màn hình chỉ ghi 1, 2, 3; 発話表現 có tranh.
- **Đã sửa:**
  - Đề viết theo cấu trúc trước 12/2020 (đề chính thức 2012, 2018 và hai đề sách N4, 33–35 câu mỗi phần chữ/đọc) lấy giờ của đề cũ: N4 30/60/35 = 125 phút, N5 25/50/30 = 105 phút. Trước đây các đề này chỉ được 115 hoặc 90 phút. Việc nhận ra đề cũ dựa trên số câu (`isJlptTestBefore2020`, `jlptSectionMinutes`).
  - 10 câu nghe 発話表現/即時応答 trong ngân hàng N4 hằng ngày in sẵn câu trả lời mà bản ghi chỉ đọc câu hỏi. Câu loại này dễ hơn đề thật, nên từ nay không được chọn vào đề thi thử (`asksLikeJlptTest`, `listExamQuestions`). Bài luyện hằng ngày vẫn dùng chúng. Ngân hàng vẫn đủ câu cho đề 85 câu.
- **Làm thêm theo lựa chọn của người dùng (cùng ngày):**
  - **Phần nghe liền một mạch như phòng thi.** Trong phần Nghe hiểu của đề chia phần, câu không còn nút Nghe; thẻ câu chỉ ghi "Audio tự phát khi tới lượt câu này" hoặc "Đã phát".
    - Thanh dưới cùng có dòng trạng thái: "Đang phát câu 71 (1/28)", rồi "Câu 71: còn 12 giây chọn đáp án, rồi sang câu 72", rồi câu sau tự phát và trang chuyển tới câu đó.
    - Thời gian chọn đáp án sau mỗi câu lấy theo khoảng làm bài đo được trong bản ghi đề N4 thật 12/2025: 課題理解, ポイント理解 12 giây; 発話表現 10 giây; 即時応答 8 giây (`lib/exam-listening.ts`). jlpt.jp không công bố số giây.
    - Audio: mỗi câu vẫn là một file MP3 riêng. Đề thật dùng đoạn cắt từ bản ghi gốc (gồm cả 20 giây đọc lựa chọn của もんだい２); đề Reng dùng giọng máy. Cả phần nghe phát bằng một trình phát duy nhất, để điện thoại (nhất là iPhone) chỉ cần bấm một lần ở đầu. Trong lúc một câu đang phát, file của câu sau được tải trước, nên câu sau bắt đầu ngay, không phải chờ tải.
    - Khác phòng thi: đoạn hướng dẫn và câu ví dụ (れい) đầu mỗi もんだい không phát. Lời hướng dẫn hiện bằng chữ ở câu đầu của もんだい.
    - Vào phần nghe là tự phát nếu trình duyệt cho phát tiếng. Nếu bị chặn (thường gặp trên điện thoại sau khi tải lại trang) thì có nút **Bắt đầu phần nghe** hoặc **Phát tiếp từ câu k**.
    - Tải lại trang thì phát tiếp từ câu chưa nghe; câu đã nghe (đã lưu `listens`) không phát lại.
    - Audio lỗi trước khi phát (hoặc quá 20 giây chưa tải xong) thì có nút **Thử lại** và **Bỏ qua câu này**. Thử lại không tính lượt nghe; bỏ qua thì câu đó tính là đã nghe để các câu sau phát tiếp. Audio bị ngắt giữa chừng thì tính là đã nghe và sang thời gian chọn đáp án.
    - Nộp phần hoặc nộp bài thất bại (mất mạng) thì phần nghe chờ ở nút "Phát tiếp từ câu k".
    - Thời gian ngắn hơn giờ chính thức (đề mở với giờ cũ, giáo viên tự rút ngắn) vẫn để phần nghe đủ số phút; các phần khác chia phần còn lại.
    - Bắt đầu thi sát hạn chót: trang ghi rõ phần nào sẽ không kịp làm.
    - Nộp phần hoặc nộp bài thì dừng ngay.
    - Đề không chia phần (ví dụ đề chỉ có phần nghe) giữ nút Nghe một lần ở từng câu.
  - **Đề không theo cấu trúc đề thật vẫn ra được nhưng ghi rõ.** Ví dụ đề ghép từ ngân hàng thiếu dạng câu (N5 25/20/20) hoặc đề còn thiếu câu (N4 07/2026: 70 câu). Form Thi thử JLPT, trang bắt đầu thi và phiếu điểm đều ghi "Đề này không theo đúng cấu trúc đề thật (65 câu, đề N5 thật có 67 câu), nên điểm /180 chỉ để tham khảo" (`describeJlptStructureGap`). Đề đúng cấu trúc hiện nay, hoặc đề cũ đủ phần nghe, không có dòng này.
- **Tờ đề nghe như đề thật (01/12/2026):** câu nghe của đề Reng in "もんだいN　kばん" và lời hướng dẫn của もんだい ở câu đầu; câu hỏi và tình huống chỉ có trong bản ghi, như tờ đề thật. Câu mà bản ghi không đọc câu hỏi thì không vào đề ghép từ ngân hàng ([kiểm chứng](../testing/n4-difficulty-2026-12-01.md)). Câu 発話表現 của đề Reng N3 chỉ in lời hướng dẫn nên không thuộc loại này; trước 30/12/2026 chúng bị loại nhầm, làm lớp không mở được đề Reng N3 nào ([kiểm chứng](../testing/exam-and-daily-fixes-2026-12-30.md)).
- **Đề không lẫn vào bài luyện hằng ngày (30/12/2026):** nguồn "Tự động" của bài hằng ngày bỏ qua đề thi, để học viên gặp câu của đề lần đầu khi thi ([BD](teaching-service.md)).
- **Còn khác đề thật:** điểm là tỉ lệ câu đúng quy đổi. JLPT dùng điểm quy đổi theo độ khó từng câu (scaled score), nên đây chỉ là ước tính.

## Tạm dừng đề và nghe lại ở kết quả — 03/12/2026

Người dùng muốn (1) mở lại đề đang làm dở và tạm dừng được, đồng hồ ngừng đếm đúng chỗ đó; (2) ở trang kết quả của đề nghe có nút phát lại audio của từng câu, vì làm xong chỉ thấy đáp án và lời giải mà không có file nghe để đối chiếu. Quyết định cách làm (người dùng giao cho Reng cân nhắc luồng và giao diện):

**Tạm dừng**

- Chỉ đề thi thử có giờ (`assignment_exams`) tạm dừng được; bài luyện thường, luyện hằng ngày không có nút này.
- **Nút Tạm dừng nằm cạnh đồng hồ** ở thanh dưới ("Phần 1/3: còn 19:58 [⏸ Tạm dừng]"), vì nó là nút của chính đồng hồ; điện thoại giữ đồng hồ và nút trên một dòng. Không có hộp xác nhận (làm tiếp là hoàn tác được). Trang bắt đầu thi nói trước cách nghỉ giữa chừng.
- Bấm Tạm dừng: Reng lưu bài trước, rồi dừng đồng hồ trên máy chủ. Mất mạng hoặc lưu lỗi thì chưa dừng, đồng hồ vẫn chạy và trang báo rõ; không bao giờ dừng mà mất đáp án.
- **Trang đề đang tạm dừng không hiện câu hỏi** (câu hỏi cũng không được gửi tới trình duyệt): đồng hồ đã dừng thì không ai được xem đề hay làm thêm. Trang ghi giờ dừng, phần đang ở, **còn lại của phần**, **còn lại cả đề**, số câu đã trả lời, nút **Làm tiếp** lớn. Mở lại trang, đổi máy, tải lại vẫn thấy đúng trang này.
- **Làm tiếp:** đồng hồ chạy tiếp đúng từ số giây còn lại lúc dừng, không tính thời gian nghỉ. Trang Luyện đề ghi "Đang tạm dừng, đồng hồ chưa chạy" cạnh nút Làm tiếp.
- **Giờ đóng đề của lớp không dừng:** tạm dừng không kéo dài hạn đóng đề. Tới hạn mà chưa làm tiếp thì Reng nộp các câu đã lưu như mọi đề quá hạn; trang tạm dừng ghi giờ đóng đề.
- Tab cũ còn hiện câu hỏi của đề đã dừng ở nơi khác không lưu thêm được: báo "Đề đang tạm dừng ở tab hoặc thiết bị khác" và nút Tải lại.
- **Phần nghe không tạm dừng được:** như phòng thi, phần nghe phát liền một mạch, nên trong phần Nghe hiểu của đề chia phần nút Tạm dừng ẩn, và máy chủ từ chối cả yêu cầu gọi thẳng (mã `listening`, đồng hồ vẫn chạy). Nếu cho dừng thì học viên có thể bấm Tạm dừng giữa một câu để nghe lại câu đó. Các phần trước đó vẫn tạm dừng được; trang bắt đầu thi và Hướng dẫn nói trước, và hộp "Nộp phần 2?" báo khi phần sau là Nghe hiểu (audio phát ngay lúc nộp, mỗi câu một lần, không tạm dừng được; đeo tai nghe và chỉnh âm lượng trước), để học viên nghỉ trước khi sang phần nghe. Đề không chia phần (một đồng hồ) không bị khoá. Luyện hằng ngày không có tạm dừng: bài hằng ngày không cần chặt như luyện đề (người dùng quyết 03/12/2026).

**Nghe lại ở trang kết quả**

- Mỗi câu nghe có trình phát ngay dưới câu hỏi và trước đáp án, lời nghe: **Nghe lại**, **Lùi 5 giây**, **Chậm 0,75x**. Nghe bao nhiêu lần cũng được, không tính lượt nghe, không đổi điểm. Bắt đầu một clip thì clip khác đang phát dừng.
- Trong bảng "Câu đúng theo phần" dòng Nghe hiểu có link **Nghe lại từng câu** nhảy tới câu nghe đầu tiên của phần xem lại (đề 67 câu có 24 câu nghe ở cuối danh sách). Không thêm câu chú thích nào khác, theo yêu cầu "không chú thích" ngày 27/11/2026.
- Có ở mọi trang kết quả có câu nghe, ở lịch sử bài hằng ngày (cùng thành phần `ResultRow`) và ở **Sổ lỗi** (thẻ câu nghe sai có nút Nghe lại dưới câu hỏi, trước đáp án, vì đó là chỗ học viên quay lại ôn lỗi); chỉ hiện sau khi học viên được xem đáp án.
- Link nghe bản ghi gốc trên jlpt.jp của đề chính thức vẫn còn.

Chi tiết ở [DD](../detail-design/phase-3.md#tạm-dừng-đề-và-nghe-lại-ở-kết-quả--03122026); kiểm chứng ở [báo cáo](../testing/exam-pause-replay-2026-12-03.md).

## Xem lại kết quả từng câu — 03/12/2026

Người dùng xem trang kết quả của một đề trên production (`/assignments/<id>/results#result-q58`) và nói: tìm câu sai rồi xem từng câu trong một danh sách dài như vậy thì xấu, không nắm được. Một đề 67–85 câu thành 67–85 thẻ dài (có bản dịch lời nghe, giải thích), nên học viên phải cuộn rất xa và không biết mình còn bao nhiêu câu sai.

Cách làm, dùng chung cho trang kết quả và lịch sử bài hằng ngày:

- **Mặc định xem từng câu một, mở ở câu sai đầu tiên** (đúng hết thì ở câu 1). Học viên vào thẳng chỗ cần học.
- **Danh sách câu** ở trên cùng, luôn mở trên máy tính: mọi câu là một ô số có ✓ (đúng) hoặc ✗ (sai), màu xanh hoặc đỏ nhưng không dựa vào màu. Đề JLPT chia theo phần (Chữ Hán – từ vựng, Ngữ pháp – đọc hiểu, Nghe hiểu) kèm "sai N" của từng phần; bài thường là một nhóm. Bấm ô để tới câu đó. Điện thoại gập sẵn để câu hỏi không bị đẩy xuống.
- **Chuyển câu:** hàng nút ở trên và dưới câu: **Câu trước / Câu sau**, và **Câu sai trước / Câu sai tiếp** đi thẳng qua các câu sai, bỏ qua câu đúng; dòng giữa ghi "Câu 58 · câu sai thứ 43/49". Phím ← → chuyển câu. Bấm nút ở dưới một câu dài thì câu mới được đưa lên đầu màn hình. Điện thoại chỉ giữ hàng nút ở dưới câu (hàng ở trên chỉ làm câu hỏi xuống thấp hơn).
- **Địa chỉ giữ chỗ:** chuyển câu thì địa chỉ đổi thành `#result-q<số>`; tải lại hoặc gửi link vẫn mở đúng câu. Link "Nghe lại từng câu" ở bảng điểm dùng đúng cơ chế này (tới câu nghe đầu tiên).
- **Cả bài:** nút gạt Từng câu / Cả bài (nhớ theo trình duyệt, như trang làm bài) đưa danh sách dài trở lại cho ai muốn xem một lượt; bấm ô số thì cuộn tới câu. Điện thoại luôn xem từng câu.
- **Bộ lọc Tất cả / Sai / Đúng giữ nguyên** (đường dẫn `?outcome=`): lọc "Sai" thì Danh sách câu và việc chuyển câu chỉ gồm câu sai. Dòng "Hiển thị n / m câu." giữ nguyên.
- Mỗi câu vẫn là `ResultRow` cũ (đáp án của bạn, đáp án đúng, lời nghe, giải thích, link ôn mẫu, nút Nghe lại). Chuyển câu thì phát audio đang chạy dừng, vì câu cũ bị gỡ khỏi trang.

Chi tiết ở [DD](../detail-design/phase-3.md#xem-lại-kết-quả-từng-câu--03122026); kiểm chứng ở [báo cáo](../testing/result-review-2026-12-03.md).

## Điểm thi thử của cả lớp — 07/12/2026

Lớp ôn N3 thi thử hằng tháng (từ tháng 4/2027 hằng tuần). Giáo viên cần biết phần nào kéo cả lớp xuống, nhất là đọc hiểu, phần N3 tính điểm riêng. Trước đây phải mở từng học viên mới biết.

Trang theo dõi lớp có mục **Thi thử JLPT** (sau Học viên, có trong thanh mục lục) khi lớp đã giao đề thi thử:

- **Dòng tóm tắt đề mới nhất:** "Thi thử N3 — tháng 6 (N3): 5/7 bạn đã nộp, 2 bạn ước tính đỗ. Dưới điểm sàn: đọc hiểu 3 bạn, nghe hiểu 1 bạn."
- **Bảng từng học viên** của đề mới nhất: mỗi phần điểm một cột (N3 ba cột Kiến thức ngôn ngữ, Đọc hiểu, Nghe hiểu; N5/N4 hai cột), Tổng /180 và Kết quả như bảng lịch sử của học viên ("Ước tính đỗ", "Chưa đỗ: đọc hiểu dưới điểm sàn"). Phần dưới sàn tô màu sai kèm chữ "dưới sàn", nên không chỉ dựa vào màu. Bạn điểm thấp nhất đứng đầu, sau đó bạn có bài nộp nhưng đề thiếu phần nên chưa ước tính, cuối cùng bạn "Chưa nộp". Tên mở trang học viên, nơi có điểm từng đề của bạn đó.
- **Các đề trước:** tối đa 5 đề cũ hơn (cộng đề mới nhất là 6), mỗi đề một dòng: số bạn nộp, số bạn ước tính đỗ, điểm trung bình từng phần, tổng trung bình.
- **Cách tính giống phiếu điểm của học viên:** lượt nộp mới nhất của mỗi học viên đang trong lớp, câu bỏ trống tính sai, quy đổi theo phần điểm của cấp. Giáo viên xem được ngay cả khi học viên chưa được xem kết quả (bài kiểm tra xem sau hạn). Chủ lớp dạy không được tính (CR-20).

Chi tiết ở [DD](../detail-design/teaching-service.md#điểm-thi-thử-của-cả-lớp--07122026); kiểm chứng ở [báo cáo](../testing/n3-foundation-2026-12-07.md#điểm-thi-thử-của-cả-lớp).

## Không làm

- Học viên tự mở đề ở lớp mình không làm chủ: cần thêm migration. Người dùng chọn để giáo viên mở.

Chi tiết dữ liệu ngân hàng N5 ở [soạn nội dung](../content-authoring.md#đề-reng-n5-theo-cấu-trúc-đề--19112026); kiểm chứng ở [báo cáo](../testing/exam-center-2026-11-19.md).
