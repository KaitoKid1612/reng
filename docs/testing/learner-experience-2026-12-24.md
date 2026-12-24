# Trải nghiệm học viên và lối đi tiếp — 24/12/2026

Thiết kế: [UI](../12-ui-design.md#giữ-hứng-học-và-lối-đi-tiếp-24122026), [mục tiêu và huy chương](../basic-design/learner-motivation.md#mục-tiêu-ngày-và-huy-chương--24122026).

## Đã sửa

- Ngày hết bài, Ôn tập hết thẻ và cuối lượt học đều có nút đi tiếp; dấu hoa đỏ chỉ hiện khi hôm nay đã học.
- Mạng rớt làm trang chủ hiện như khách hoặc như ngày không có bài: nay tự đọc lại một lần, rồi báo và có nút Thử lại.
- Kết quả đề thi thử nói còn thiếu bao nhiêu điểm để đỗ; các phần có thanh so cùng độ dài.
- Sổ lỗi mời Ôn ngay cả khi chưa câu nào đến hạn: nay ghi lúc có lượt ôn tới.
- Khung đáp án chung làm mất class `transcript` của lời nghe (chữ vẫn hiện): đã trả lại.

## Đã kiểm tra

- `npm run check`: đạt, 731/731 test.
- `npm run test:e2e`: 54/54 với 3 worker.
- `npm run test:e2e:supabase` trên Supabase local: lượt đầu 54/57; một test luyện nghe hỏng vì class `transcript` nói trên, hai test sau nó trong cùng tệp không chạy. Sửa xong, chạy lại cả tệp `listening.spec.ts` đạt 4/4, gồm ba test đó.
- `npm run build`: đạt.
- Màn kết quả của lượt học kanji ở máy tính, theme sáng: axe không lỗi, không tràn ngang.
- Không có migration, không có audio mới.
- Kiểm tra local trước khi đưa lên production.
