# Đề thi thử Reng N3 — kiểm chứng 09/12/2026

Phạm vi: ngân hàng `content/review-banks/n3-jlpt-mock-standard.json` (204 câu), bộ nghe `content/listening/n3-reng-exam-standard.json` (56 câu, 56 MP3), hai đề cố định `reng-n3-1`, `reng-n3-2`.

## Soạn và soát

- 5 phần soạn song song (từ vựng 70 câu, ngữ pháp 46, đọc hiểu 32, nghe đề 1 28, nghe đề 2 28), mỗi phần một agent khác soát toàn bộ.
- Lỗi đã sửa khi soát, tiêu biểu:
  - phương án nhiễu cũng đúng: ことになった ở câu 一方だ, たばこはもうやめました ở câu nghe 48, 会社に早く着きたかったから ở câu nghe 36;
  - đọc sai không thực tế ở câu đọc kanji (まいぞく, のうりょうく, とっぜん);
  - phương án chính tả khác cách đọc (洋子, 新しく);
  - câu 水曜日 có thể trùng ngày lễ nên ghi rõ ５月１２日（水）;
  - hai đề lặp tình huống (lễ hội, chuyển nhà, sự kiện ngoài trời bị hoãn vì mưa).
- Ngày tháng kiểm bằng lịch thật; các phép tính phí trong 情報検索 tính lại.

## Kiểm tra tự động

- `tests/n3-jlpt-mock-bank.test.ts`: 204 câu hợp lệ, đủ nhãn `jlpt:n3`/`reng-exam:standard`/dạng, MP3 có đủ, ghép được 2 đề 35/39/28 không trùng câu, câu nghe giống hệt bộ nghe, không trùng mã câu bài tuần.
- `tests/jlpt-exam-sets.test.ts`: hai đề N3 đúng số câu và thứ tự từng dạng như đề thật, không trùng câu, giữ trọn đoạn văn, không dùng câu bài tuần, đáp án mỗi vị trí trong khoảng 1/6–1/3.
- `tests/exam-print.test.ts`: bản in N3 ghi 問題１…, N5/N4 giữ もんだい.
- `npm run check`: đạt.

## Giao diện

- Trang Luyện đề (giáo viên local) liệt kê **Đề thi thử Reng N3 số 1/2** trong nhóm N3; trang in `/exams/print/reng-n3-1` và `reng-n3-2` hiện đủ ba phần, 140 phút, không lỗi trang (Playwright 1280×900).
- Chưa làm thử đề trực tuyến trong lớp; E2E đầy đủ chưa chạy. Ngày 30/12/2026 làm thử thì phát hiện hai lỗi khiến lớp không mở được đề nào, [đã sửa](exam-and-daily-fixes-2026-12-30.md).
