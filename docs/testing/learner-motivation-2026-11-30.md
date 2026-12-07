# Kiểm chứng — Động lực khi làm bài, kết quả so với lượt trước, tự nộp khi hết giờ (30/11/2026)

Thiết kế: [Bài tập và chấm điểm](../07-exercises-and-grading.md#phản-hồi-cho-học-viên--30112026).

## Hiện trạng trước khi sửa

Rà bằng tài khoản học viên trên Supabase local, desktop 1440 trước rồi điện thoại 390. Bài luyện tập hằng ngày 7 câu (đạt từ 70%) và đề thi thử N4 đã nộp.

| Chỗ | Trước | Vì sao kém hứng thú |
| --- | --- | --- |
| Đang làm bài luyện | Kiểm tra từng câu có tiếng và hiệu ứng đúng/sai, nhưng không có gì cộng dồn. | Tự học (kana, từ vựng) đã có chuỗi đúng; bài của lớp thì không. |
| Thanh dưới cùng | Chỉ có "Đã trả lời 3/7". | Không biết mình đang làm đúng bao nhiêu. |
| Kết quả bài luyện | Vòng 14% và ngay bên cạnh là số lớn "14,3%"; nhãn Chưa đạt. | Hai lần cùng một con số; điểm thấp chỉ là một con số, không nói còn thiếu bao nhiêu để đạt. |
| Làm lại | Lượt mới không so với lượt trước. | Không thấy mình tiến bộ. |
| Kết quả đề thi thử | Phiếu điểm /180; so với lần trước chỉ có ở bảng Thi thử JLPT trang Tiến độ. | Ngay lúc xem kết quả không thấy mình tiến hay lùi. |

**Lỗi tìm thấy khi rà:** đề hết giờ mà học viên chưa bấm Nộp bài. Trang Luyện đề ghi "Hết giờ, xem kết quả", nhưng lần đầu mở trang kết quả lại báo "Bạn chưa nộp lượt nào" kèm nút "Làm tiếp lượt đang làm"; tải lại mới thấy điểm. Server đã nộp hộ thành công (`submit_expired_attempt` trả `submitted`). Nhưng lần đọc lại danh sách lượt ngay sau đó trùng hệt lần đọc đầu, nên Next.js trả lại kết quả của lần đầu: Next ghi nhớ các `fetch` GET giống nhau trong cùng một lần dựng trang (`node_modules/next/dist/docs/01-app/03-api-reference/04-functions/fetch.md`, mục Memoization). Bài luyện quá hạn không nhận nộp muộn cũng đi cùng đường này, ở cả trang bài và trang kết quả.

## Đã sửa

- **Đang làm bài luyện:** câu đúng thứ 3 liên tiếp trở đi có nhãn "3 câu đúng liên tiếp!" kèm biểu tượng ngọn lửa. Chuỗi tính theo thứ tự câu trong bài, nên tải lại trang vẫn hiện như cũ. Thanh dưới cùng thêm "Đúng 4/5 câu đã kiểm tra"; trên điện thoại dòng này nằm cột trái, nút Nộp bài cao bằng ba dòng.
- **Kết quả bài luyện:** vòng tròn giữ phần trăm. Bên cạnh là một dòng tiêu đề:
  - "Đúng hết, xuất sắc!" khi đúng hết; "Đạt rồi!" (chữ xanh) khi đạt;
  - "Còn N điểm nữa là đạt" khi chưa đạt, với mức đạt làm tròn lên như khi chấm.

  Tiếp theo là dòng "6/7 điểm · đạt từ 5 điểm (70%)" và nhãn so với lượt trước: "Tăng 3 điểm so với lượt 1" (xanh), "Giảm…" hay "Bằng lượt 1" (màu trung tính, không tô đỏ để khỏi làm nản lượt sau). Lượt trước có tổng điểm khác (bài đã sửa) thì không so. Chưa đạt mà còn lượt thì có thêm dòng nhắc xem câu sai rồi bấm Làm lại. Bỏ số phần trăm lớn trùng với vòng tròn.
- **Kết quả đề thi thử:** dưới kết luận Đỗ/Chưa đỗ có nhãn "Tăng/Giảm N điểm so với lần thi thử trước". Lần trước là đề cùng cấp nộp ngay trước đó, cùng con số với bảng Thi thử JLPT.
- **Tự nộp khi hết giờ:** sau khi Reng nộp hộ, danh sách lượt được đọc lại với tín hiệu hủy riêng (`listUserAttempts(…, { fresh: true })`), nên Next.js không trả lại kết quả cũ. Lần đầu mở trang kết quả đã có phiếu điểm.

## Kiểm thử tự động

- `tests/practice-progress.test.ts` (4 test):
  - chuỗi đúng dừng ở câu sai hoặc câu chưa kiểm tra, cùng số câu đã kiểm tra và số câu đúng;
  - mức đạt làm tròn lên như khi chấm;
  - tiêu đề theo bốn mức: đúng hết, đạt, gần đạt, còn xa;
  - so với lượt trước, kể cả khi bỏ so vì khác tổng điểm, và câu chữ Tăng/Giảm/Bằng.
- `npm run check`: định dạng, lint, kiểm tra kiểu, 566/566 test đạt.
- E2E chạy cuối đợt (30/11/2026 chiều): bộ Supabase 51/51 đạt; bộ thường 42/42 đạt sau khi sửa `e2e/jlpt-kanji.spec.ts` (thẻ trong nhóm một bộ không còn dòng "Bộ"; nút Luyện bộ này được kiểm tra trước khi đổi sang nhóm khác, vì nhóm bị ẩn thì không tìm thấy nút).

## Kiểm tra trên trình duyệt (Supabase local, dev server, Playwright)

1. Bài luyện, lượt 1 (chọn sai gần hết): kết quả "Chưa đạt", 1/7.
2. Lượt 2: đúng câu 1, sai câu 2, đúng câu 3–7. Câu 5 hiện "3 câu đúng liên tiếp!", câu 7 hiện "5 câu đúng liên tiếp!", thanh dưới "Đúng 6/7 câu đã kiểm tra". Kết quả "Đạt rồi!", "6/7 điểm · đạt từ 5 điểm (70%)", "Tăng 5 điểm so với lượt 1".
3. Lượt 3 (3/7): "Còn 2 điểm nữa là đạt", "3/7 điểm · cần từ 5 điểm (70%)", "Giảm 3 điểm so với lượt 2" màu trung tính.
4. Lượt 4 trên điện thoại 390: nhãn chuỗi đúng và dòng "Đúng 4/5 câu đã kiểm tra" vừa thanh dưới cùng, không cuộn ngang; kết quả "Tăng 3 điểm so với lượt 3".
5. Đề thi thử N4 đã nộp: "Giảm 24 điểm so với lần thi thử trước" dưới kết luận, ở desktop 1440 và điện thoại 390 nền tối.
6. Tự nộp khi hết giờ: bắt đầu "Đề luyện N4 – Đề 1" và trả lời một câu, rồi lùi giờ bắt đầu 3 giờ trong database. Trang Luyện đề ghi "Hết giờ, xem kết quả". Trước khi sửa, lần đầu mở trang kết quả báo "Bạn chưa nộp lượt nào" (lặp lại được). Sau khi sửa, lần đầu đã hiện phiếu điểm và "Reng tự nộp lúc hết giờ … với các câu đã lưu".
7. axe (WCAG 2.1 AA): kết quả bài luyện (390 sáng, 1280 tối), kết quả đề thi (1440 sáng, 390 tối), màn hình làm bài có nhãn chuỗi đúng (1280 tối): không có lỗi. Không cuộn ngang.

## Việc học tiếp theo và câu sửa đúng — 07/12/2026

- `tests/learner-today.test.ts` kiểm tra việc đang diễn ra hoặc đến hạn được ưu tiên, và nút ôn có số lượng khi không có việc gấp.
- `e2e-supabase/teach-and-learn.spec.ts` kiểm tra bài hằng ngày là việc nổi bật trên trang lớp rộng 360 px.
- `e2e-supabase/classroom.spec.ts` kiểm tra một câu làm sai rồi sửa đúng được ghi nhận ở trang kết quả, và đề đang giữ điểm vẫn chỉ hiện biên nhận.
