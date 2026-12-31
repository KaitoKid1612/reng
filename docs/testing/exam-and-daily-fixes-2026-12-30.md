# Đề Reng N3 và bài luyện hằng ngày — 30/12/2026

Ba lỗi tìm thấy khi rà Reng trước lớp N3. Đã sửa và kiểm tra trên Supabase local, chưa đưa lên production.

## Đã sửa

### Hai đề Reng N3 không mở được trong lớp

- **Ngân hàng không nạp được:** `content/review-banks/n3-jlpt-mock-standard.json` chưa có slide nào nên `bank:sql` từ chối. Nay có hai slide như ngân hàng N4, N5.
- **Nạp được thì thư viện vẫn trống:** bộ lọc "câu nghe phải đọc câu hỏi" bỏ nhầm 8 câu 発話表現, vì các câu này chỉ in lời hướng dẫn còn câu hỏi 何と言いますか nằm trong bản ghi. Thiếu 8 câu thì không đề nào đủ. Nay bộ lọc giữ loại câu này; các câu nghe N4 cũ in sẵn câu trả lời hoặc có bản ghi không đọc câu hỏi vẫn bị loại như trước.

### Bài hằng ngày để "Tự động" lấy câu của đề thi

Đề vừa thêm vào lớp là bài mở mới nhất, nên sáng hôm sau thành nguồn bài luyện: học viên gặp trước câu của đề. Nay "Tự động" bỏ qua đề thật và đề Reng. Chọn hẳn đề ở ô Lấy câu từ thì vẫn luyện bằng đề được. Lớp chỉ có đề đang mở thì trang lớp nói rõ lý do chưa có bài.

### Xóa bài hôm nay rồi không giao lại được

Bấm **Giao bài hôm nay ngay** sau khi xóa chỉ nhận "Hôm nay lớp đã có bài luyện", còn học viên không thấy bài nào. Nay nút này giao bài mới; bài cũ ở lại Thùng rác. Job sáng không tự giao lại ngày giáo viên đã xóa. Có migration `20261230044551_replace_trashed_daily_set`, không sửa dữ liệu đã có.

## Đã kiểm tra

- Nạp ngân hàng N3 bằng chính lệnh `bank:sql` vào một lớp N3 mới (16 bài tuần): 204 câu, 56 audio. Thư viện có đề số 1, số 2 và đề ghép; đề nào mở ra cũng đủ 102 câu (35/39/28), 140 phút.
- Nạp đề xong, lớp đó để Tự động vẫn lấy câu của bài tuần 1; lớp khác thêm đề N4 2018 từ thư viện cũng vậy. Lớp chỉ có đề N4 2018: báo chỉ có đề; chọn hẳn đề thì giao được 20 câu.
- Xóa bài 20 câu, đổi còn 5 câu, giao lại: có bài mới 5 câu, bấm lần nữa không tạo thêm. Khôi phục bài cũ thì lớp có hai bài. Giao lại mà không đổi gì thì vẫn là các câu cũ, trừ khi đã có học viên mở bài đó.
- Code mới trên database chưa có migration: vẫn báo "đã có bài" như trước, không lỗi. Web và migration lên theo thứ tự nào cũng được.
- Thông báo mới xem trên màn hình 1280, 390 và 360px, nền sáng và tối: không tràn ngang, không lỗi console.
- `npm run check` 742/742, `npm run build` đạt, E2E khách 54/54.
- E2E Supabase, 59 bài chạy bốn phần song song: 57 đạt, hai bài đỏ không do các sửa đổi này.
  - `exam-center` › in đề Reng: một lượt đăng nhập không tới được Auth local (cổng Supabase không ghi nhận yêu cầu) nên bài chờ hết 120 giây. Chạy lại sáu lần đều đạt.
  - `account-deletion`: chạy lại bốn lần thì hai lần đỏ. `getByRole("alert")` khớp cả thẻ báo chuyển trang ẩn của Next.js, nên đạt hay đỏ tùy lúc máy chủ trả lời. Đã sửa 31/12/2026: test chờ đúng dòng "Email hoặc mật khẩu chưa đúng", chạy lại năm lần đều đạt.

Database local thiếu dòng ghi của sáu migration cũ (schema thì đủ, so khớp với bản chạy lại từ đầu), nên `npx supabase migration up` từ chối. Migration mới được áp bằng `psql`, rồi ghi sổ bằng `npx supabase migration repair --local`.

## Còn lại

- Migration đã có trên production (xem bằng `migration list --linked` ngày 31/12/2026).
- Ngân hàng đề N3 chưa nạp vào lớp N3 trên production ([lệnh nạp](../content-authoring.md#đề-reng-n3-chuẩn--09122026)).
- Khi không nối được tới Auth, form đăng nhập vẫn báo "Email hoặc mật khẩu chưa đúng" (thấy ở lượt đăng nhập hỏng nói trên). Đã sửa 31/12/2026: báo chưa kết nối được và nhắc thử lại.
- Đề thêm vào lớp mở ngay cho học viên, nên họ đọc được câu hỏi và đáp án ở trang bài học trước khi thi ([ghi nhận 11/12/2026](review-fixes-2026-12-11.md)). Chưa đổi vì là quyết định sản phẩm.
