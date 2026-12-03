# Xem lại kết quả từng câu — 03/12/2026

Người dùng mở trang kết quả một đề trên production (`/assignments/<id>/results#result-q58`) và nói: tìm câu sai rồi xem từng câu theo một danh sách dài như vậy thì xấu, không nắm được. Thiết kế ở [BD](../basic-design/exam-center.md#xem-lại-kết-quả-từng-câu--03122026) và [DD](../detail-design/phase-3.md#xem-lại-kết-quả-từng-câu--03122026).

## Vấn đề (đóng vai học viên)

Đề N5 67 câu (N4 80–85 câu) thành 67–85 thẻ dài, mỗi thẻ có lời nghe và giải thích. Học viên muốn đi qua các câu sai, nhưng: không thấy tổng thể câu nào đúng, câu nào sai; mỗi câu sai nằm rất xa nhau; đọc xong một câu phải cuộn tìm câu sai kế tiếp; không biết còn bao nhiêu câu sai. Bộ lọc "Sai" chỉ rút ngắn danh sách chứ không giúp đi từng câu.

## Quyết định

| Câu hỏi | Quyết định | Lý do |
|---|---|---|
| Danh sách dài hay từng câu? | Mặc định **từng câu một**; "Cả bài" giữ danh sách cũ (máy tính) | Học bằng cách xem lại từng lỗi; danh sách dài vẫn có ích để lướt hay tìm chữ |
| Bắt đầu ở đâu? | **Câu sai đầu tiên** (đúng hết thì câu 1) | Vào thẳng chỗ cần học |
| Cho thấy tổng thể thế nào? | **Danh sách câu** ✓/✗ theo phần của đề, kèm "sai N" mỗi phần | Biết ngay phần nào sai nhiều (nghe, đọc); không dựa vào màu |
| Đi qua câu sai | Nút **Câu sai tiếp/trước** và dòng "câu sai thứ 43/49" | Là việc học viên làm nhiều nhất; bỏ qua câu đúng |
| Dùng lại link `#result-q58` | Chuyển câu đổi hash; link và tải lại mở đúng câu; link "Nghe lại từng câu" dùng cùng cơ chế | Link bạn gửi và bảng điểm đang dùng sẵn hash này |
| Điện thoại | Luôn từng câu, Danh sách câu gập, chỉ hàng nút dưới câu | Không đẩy câu hỏi xuống; hàng nút trên chỉ tốn chỗ |
| Bộ lọc Tất cả/Sai/Đúng | Giữ nguyên (`?outcome=`); lọc Sai thì bản đồ và việc chuyển câu chỉ gồm câu sai | Không đổi hành vi, link cũ vẫn chạy |

## Đã kiểm tra

- **Giao diện thật (trình duyệt, dữ liệu local):** làm một đề N5 67 câu (chọn đáp án đầu mỗi câu để có lẫn đúng sai), nộp, xem trang kết quả ở 1440 px, điện thoại 390 px và nền tối. Chỉnh theo ảnh: bỏ hàng nút thứ hai (gộp Câu sai trước/tiếp cùng hàng), bỏ nhãn Đúng/Sai thừa ở dòng vị trí (thẻ câu đã có nhãn), ô số 44 px để mỗi phần gọn một hàng, nút gạt Từng câu/Cả bài đặt cùng dòng tiêu đề Danh sách câu để ô số dùng hết bề rộng, hàng nút trên bỏ ở điện thoại. Khoảng cách giữa các nút đã thẳng hàng (đo bằng tọa độ).
- **E2E Supabase `result-review.spec.ts`:** mở ở câu sai đầu tiên với đúng 1 thẻ; Danh sách câu có 67 ô trong 3 nhóm và dòng "N câu sai" khớp số ô sai; Câu sai tiếp luôn tới một câu sai có số lớn hơn, Câu sau/Câu trước đúng ±1; ô số mở câu 58, địa chỉ `#result-q58`, ← → đi tới 57 rồi 58; tải lại vẫn ở 58; link "Nghe lại từng câu" mở câu 44 có nút Nghe lại; Cả bài có đủ 67 thẻ rồi quay lại từng câu; lọc Sai thì Danh sách câu chỉ còn ô sai; điện thoại: bản đồ gập, không có nút Cả bài, chỉ có hàng nút dưới.
- **Sửa các spec cũ vì hành vi mới:** `exam-pause.spec.ts` và `listening.spec.ts` bấm Cả bài trước khi đếm mọi thẻ hoặc lời nghe.
- **Đạt:** `result-review`, `exam-pause`, `listening`, `classroom`, `n4-grammar-review`, `teaching-authoring`, `minna-teaching`, `question-authoring`, `match-question`, `answer-variants`.

## Duyệt tiếp các trang quanh đó

Làm một bài luyện hằng ngày trong lớp tự học (10 câu, toàn câu sai) rồi xem tiếp như học viên, bằng trình duyệt thật:

- **Lịch sử bài hằng ngày** (`/classes/<id>/daily-practice`): dùng cùng Xem lại từng câu; Danh sách câu chia ba phần, mở ở câu sai đầu tiên. Không có gì phải sửa.
- **Sổ lỗi:** các thẻ câu nghe sai chỉ có chữ "Giải thích và lời nghe" gập lại, không có audio, đúng cái khó đã nêu ban đầu (không có file nghe để đối chiếu). Đã thêm nút **Nghe lại** (Lùi 5 giây, Chậm 0,75x) dưới câu hỏi của thẻ câu nghe, dùng lại `ReviewAudio`; có khoảng cách với câu hỏi và đáp án. `result-review.spec.ts` kiểm có trình phát trong thẻ Sổ lỗi.
- **Ôn tập** (`/review`, mở từ Sổ lỗi): thẻ câu hiện đúng, không phải sửa.

## Chưa làm

- Trang chi tiết học viên của giáo viên giữ danh sách nhóm thu gọn như cũ, vì đó là bảng theo dõi nhiều bài chứ không phải học viên đang xem lại lỗi.
- Link "Câu sai" cho từng phần trong bảng "Câu đúng theo phần" (tới câu sai đầu tiên của phần đó) chưa làm; Danh sách câu đã cho nhảy tới phần đó.
- Chưa thử trên iPhone Safari thật.
