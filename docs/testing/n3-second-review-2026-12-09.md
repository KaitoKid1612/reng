# Soát lần hai nội dung N3 trước khi đưa lên — 09/12/2026

Người dùng yêu cầu soát kỹ lại trước khi đẩy lên production. Phạm vi: bài N3 12–16, hai đề Reng N3 chuẩn (ngân hàng `n3-jlpt-mock-standard`, nghe `n3-reng-exam-standard`) và `content/vocab/n3.json`. Mỗi phần giao cho một agent soát mới; agent không xem kết luận của lần soát đầu.

## Kết quả

| Phần | Sửa | Ghi chú |
|---|---|---|
| Bài 12 | 0 | |
| Bài 13 | 5 | 課長 dịch nhầm "phó phòng" → "trưởng phòng"; ví dụ 〜一方で dễ lẫn với 〜一方だ; bỏ furigana thừa (社会, 平日) |
| Bài 14–16 | 7 | Chỉ ở lời giải và nghĩa từ (在留カード, dấu cách, ghi chú めんど); lời giải câu nghe n3-u14-l-01 ghi "giải của thành phố" trong khi bản thoại chỉ nói giải chủ nhật |
| Đề, chữ/từ/ngữ pháp (116 câu) | 5 | composition-01 có hai thứ tự đúng; grammar-form-06 lộ đáp án orthography-01 (引っ越す); usage-02 普段 có hai câu đúng; phương án 肋 không phải chữ thường dùng; lời giải 迷子 |
| Đề, đọc hiểu (32 câu) | 6 | Không sai đáp án. Tuổi người cha có con học cấp 2 (30 → 40); hai thông báo tìm thông tin viết dài thêm (313 → 496 và 300 → 404 ký tự); câu hỏi "mua" sách trong khi bài chỉ nói cầm lên đọc |
| Đề, nghe (56 câu) | 1 | l-04: thẻ bảo hiểm giấy (保険証) ngừng cấp từ 12/2024 → đổi thành 資格確認書, tạo lại audio (`549270ec…`, xóa `f894f759…`) |
| Từ vựng N3 | 6 + 14 + 136 | 10 phương án sai đúng ra cũng điền được; nghĩa và mẹo (早口言葉); Hán Việt 内緒 |

Từ vựng còn một lỗi chung: khoảng 20 câu dùng đi dùng lại các phương án sai quá lộ (景色, 留守, 返事, 犯人, 赤ちゃん). 286 phương án trong 118 câu được thay bằng từ cùng chủ đề, cùng dạng. Một agent khác soát lại riêng 118 câu này và bắt thêm 4 phương án cũng điền được (配達/返品, 乗せる/のって, 鉄道/ほどう, 雑談/じょうだん). Câu 言語 được viết lại, vì hai phương án chỉ sai về sự thật chứ không sai về nghĩa câu.

## Sửa code

Dạng câu "chọn từ gần nghĩa" từng có thể lấy phương án sai là từ gần nghĩa của một từ khác mà nghĩa chồng lên đáp án, ví dụ まんぷく với いっぱい (đáp án: おなかがいっぱい), まなぶ với 自分で勉強する. Bộ lọc gần nghĩa ở `lib/vocab-practice.ts` nay coi hai từ là gần nghĩa khi giá trị gần nghĩa của từ này chứa giá trị của từ kia (giá trị từ 3 ký tự trở lên). Có test mới trong `tests/jlpt-vocab.test.ts`.

## Kiểm tra

- `npm run check` 657/657.
- Slide bài 13, 15, 16 đo lại ở 1280×720: không slide nào tràn.
- Sinh thử câu luyện trên 555 từ: không câu nào thiếu phương án. 232 từ có câu gần nghĩa.
- E2E chưa chạy (đợt tính năng).

## Để người dùng quyết định

- Bài 13, câu u13-grammar-not-always dùng 〜からといって, mẫu bài 16 mới dạy; lời giải có giải thích mẫu này.
- Đề, kanji-reading-03 配達 (đề 1) và -09 速達 (đề 2) cùng kiểm tra cách đọc 達＝たつ.
- Hai thông báo tìm thông tin vẫn ngắn hơn đề thật (khoảng 600 ký tự).
