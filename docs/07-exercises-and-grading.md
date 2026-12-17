# Bài tập và chấm điểm

Hợp đồng đi cùng schema ở 03. Nền grading/classroom Nhật đã có mã nguồn và bằng chứng local ở testing/phase-3.md và phase-5.md; profile chấm Trung `zh-exact-v1` và soạn theo mẫu đã có bản local (xem [nghiệm thu dịch vụ](testing/teaching-service.md)); scan và chấm tay vẫn là thiết kế chưa triển khai. Không đánh dấu tiêu chí dịch vụ đạt chỉ vì unit tests nền đã qua.

## Dạng bài và cách nhập

| Dạng | Tương tác | Quy tắc chấm bản đầu |
|---|---|---|
| choice | Chọn một hoặc nhiều lựa chọn | Tập chỉ số trùng hoàn toàn với đáp án; không tính thứ tự chọn |
| fill | Gõ theo `inputMode`: hiragana/katakana/tiếng Nhật (romaji tự đổi kana, nhận IME), chữ Hán (IME tiếng Trung), pinyin (số thanh tự đổi dấu: `ni3` → `nǐ`), tiếng Việt | Chuỗi chuẩn hóa theo profile (`ja-default-v1` hoặc `zh-exact-v1`) trùng một đáp án được khai báo; ô tiếng Việt bỏ qua hoa/thường, khoảng trắng, dấu câu và vị trí đặt dấu thanh kiểu cũ/mới (`hoà` = `hòa`, `thuỷ` = `thủy`; từ 25/11/2026). Câu tiếng Nhật chỉ sai vì viết trợ từ theo cách đọc (わ/え/お thay は/へ/を) vẫn tính sai nhưng phản hồi ghi cách gõ đúng |
| match | Từ 11/11/2026: cột phải hiện thành danh sách có chữ cái (giữ furigana), mỗi mục cột trái có một ô chọn chữ cái; chọn mục đã dùng ở dòng khác thì mục chuyển sang dòng mới. Dùng được bằng bàn phím, trình đọc màn hình và điện thoại, không kéo thả. Giáo viên soạn hai cột, mỗi dòng một cặp, 2–8 cặp, mỗi vế tối đa 60 ký tự, không trùng trong một cột | Tất cả cặp đúng, không tính thứ tự ghép; thiếu một cặp là sai. Cột phải được lưu theo thứ tự xáo cố định khi xuất bản, nên chỉ số trong trang học viên không trùng dòng của cặp |
| order | Bấm từng mảnh theo thứ tự, bấm mảnh đã xếp để bỏ (từ 03/11/2026, không kéo thả). Giáo viên soạn trên trình soạn: mỗi dòng một mảnh, 2–10 mảnh không trùng nhau | Đúng toàn bộ thứ tự ID token; mảnh hiện theo thứ tự xáo cố định, không bao giờ trùng đáp án. Mã mảnh ngẫu nhiên để trang học viên không lộ thứ tự |
| listen | Player và choice/fill; ô điền theo ngôn ngữ câu (tiếng Nhật đổi romaji, tiếng Trung gõ bằng IME) | Theo responseType; áp dụng giới hạn nghe nếu có |
| dictation | Player và gõ theo `inputMode` như fill | Như fill |

Mỗi câu đúng nhận đủ `points`, sai hoặc bỏ trống nhận 0; bản đầu không có điểm từng phần. Tổng điểm nguyên, phần trăm tính từ tổng điểm đạt/tổng điểm tối đa, không lấy trung bình tỷ lệ từng câu. Chỉ làm tròn số hiển thị; xét đạt bằng giá trị chưa làm tròn. Tổng điểm tối đa phải lớn hơn 0.

Một ô nhập (`components/classroom/answer-input.tsx`) dùng cho mọi ngôn ngữ; chỉ chế độ tiếng Nhật đổi romaji và chỉ chế độ pinyin đổi số thanh. Ô tiếng Nhật hỗ trợ wanakana cho người chưa có IME. `inputMode` hiragana/katakana quyết định chuyển romaji; chế độ japanese phải cho nhập kanji bằng IME hoặc dán văn bản. Khi đang composition không can thiệp chuyển đổi. Bài luyện kana hỏi romaji dùng input Latin, không gắn chuyển kana. Chấp nhận các biến thể romaji được khai báo trong acceptedRomaji; chuẩn hóa chữ thường và khoảng trắng đầu/cuối.

Mỗi câu thuộc một ngôn ngữ qua `gradingProfile`: không khai báo là tiếng Nhật (`ja-default-v1`), `zh-exact-v1` là tiếng Trung. Profile quyết định cả cách chấm lẫn thẻ `lang` khi hiển thị (font chữ Hán Nhật hay Trung), nên câu tiếng Trung luôn phải có `zh-exact-v1`; bài soạn bằng trình soạn tiếng Trung và câu kiểm tra của lớp tiếng Trung tự gắn. Câu có thể gắn `passage` (đoạn văn đọc hiểu dùng chung, soạn được trên trình soạn và ở câu kiểm tra riêng) và tag dạng bài (bảng nhãn ở [biên soạn](content-authoring.md#ngân-hàng-ôn-cho-lớp-nhật-và-trung)).

## Chuẩn hóa và đáp án tương đương

```ts
function normalizeAnswer(s: string): string {
  return s.normalize('NFKC')
    .replace(/\s+/g, '')
    .replace(/[。．.]$/, '');
}
```

- Tiếng Nhật (`ja-default-v1`, hàm trên): giữ dấu `、` giữa câu, âm dài, âm ngắt, âm đục và sự khác nhau hiragana/katakana; không tự sửa lỗi ngữ pháp.
- Tiếng Trung (`zh-exact-v1`): chỉ chuẩn hóa NFC và khoảng trắng đầu/cuối; giữ dấu thanh, khoảng cách giữa âm tiết pinyin, giản/phồn thể và dấu câu. Đáp án khác cách viết phải khai báo riêng.
- Từ 15/12/2026, đáp án tiếng Nhật có kanji nhận cả cách đọc gõ bằng kana, vì học viên dùng bàn phím tiếng Việt khó đổi sang bộ gõ Nhật để chọn kanji. Ví dụ snapshot chỉ lưu `行きます` thì `いきます` đúng; `学校へ行きます` nhận `がっこうへいきます` hoặc `学こうへいきます`. Áp dụng cho điền, chép chính tả và nghe gõ theo profile `ja-default-v1`, kể cả câu `kanjiStrict`. Phản hồi vẫn hiện đáp án kanji.
  - Chỉ kanji được thay bằng cách đọc. Kana viết sẵn trong đáp án (okurigana, trợ từ) vẫn phải gõ đúng: `いきました` sai với `行きます`, `がっこうえいきます` sai với `学校へ行きます`. Katakana vẫn khác hiragana (`テレビ` không nhận `てれび`).
  - Cách đọc lấy từ `content/kanji/readings.json` (`npm run kanji:readings`, `lib/grading/kanji-reading-table.ts`): âm on/kun của 628 kanji N5–N3 trong `content/kanji/*.json`, cùng các từ đọc khác từng chữ (今日 きょう, 大人 おとな, 日本 にほん) lấy từ danh sách kanji, từ vựng N4/N3 và từ vựng bài Minna/N3. Chạy lại script khi sửa các tệp đó; test `tests/kana-reading.test.ts` báo khi tệp cũ.
  - `lib/grading/kana-reading.ts` ghép từng kanji với một cách đọc, có âm đục sau kanji khác (人々 ひとびと, 散歩 さんぽ) và âm ngắt trước kanji khác (学校 がっこう, 十分 じゅっぷん). Cách đọc âm đục chỉ có khi đứng cuối từ ghép (会社 がいしゃ) không được nhận khi đứng riêng. Một chữ có nhiều âm thì âm nào cũng được nhận, nên `こうきます` cũng khớp `行きます`; đây là chấp nhận rộng có chủ ý.
  - Kanji ngoài bảng (không thuộc N5–N3 và không có trong từ vựng) vẫn phải gõ đúng chữ, hoặc giáo viên khai báo/chấp nhận phương án kana như trước.
  - Bài đã nộp giữ kết quả cũ; quy tắc mới áp dụng cho lượt chấm sau, gồm cả lượt ôn sổ lỗi.
- `kanjiStrict = true`: validator yêu cầu từng đáp án khai báo có kanji. Khi chấm, câu trả lời phải khớp một đáp án đã khai báo hoặc cách đọc của nó như trên.
- Choice từ chối chỉ số ngoài phạm vi hoặc trùng; match từ chối cặp thiếu/trùng; order từ chối token lạ hoặc thiếu. Giới hạn kích thước câu trả lời tại API theo từng dạng, không chuyển kiểu ngầm từ dữ liệu tùy ý.

### Kiểm tra câu gõ chữ trước khi giao

- Với câu cho phép cả hai cách viết, khai báo từng phương án, chẳng hạn `行きます` và `いきます`. Với ngân hàng nhập từ Sheet, kiểm tra cột **Chấp nhận thêm**. Công cụ nhập nhận phương án cách nhau bằng xuống dòng, dấu `|` hoặc dấu `/` có khoảng trắng hai bên.
- Công cụ nhập Sheet đánh dấu `kanjiStrict` khi đề có “viết kanji” (cả “viết bằng kanji”, “viết chữ kanji”) và mọi đáp án đều có kanji. Từ 15/12/2026 đề phủ định (“không cần viết kanji”, “khỏi viết kanji”, “không phải viết kanji”) không bị đánh dấu, và câu có phương án kana ở cột **Chấp nhận thêm** được nhập như câu thường thay vì làm hỏng cả lượt nhập. Trước ngày này cờ được suy ra chỉ từ cụm “viết kanji”.
- Ghi đáp án bằng chữ học viên cần gõ. Furigana dạng `{学校|がっこう}` dùng cho phần đề và giải thích. Trình soạn bài luyện kiểm tra quy tắc này khi xuất bản. Luồng soạn câu kiểm tra riêng chặn furigana trong đáp án gõ ở cả bước Xem lại và xác thực phía server. Với câu đã giao từ trước có khóa dạng này, cần kiểm tra chính bài đó.

### Giáo viên chấp nhận đáp án tương đương (migration 202611030001)

Ở trang học viên (`/teach/classes/[id]/students/[uid]`), câu gõ chữ bị chấm sai (điền, nghe gõ, chính tả) có nút **Chấp nhận câu trả lời này**. Đây là thao tác thay cho việc sửa điểm bằng SQL như đợt N5 ngày 02/11.

- Server đọc câu trả lời từ lượt nộp mới nhất của học viên, không nhận chữ từ trình duyệt. Câu trả lời được bỏ khoảng trắng đầu/cuối, tối đa 200 ký tự.
- Server chấm lại mọi câu trả lời sai của câu đó trong bài giao bằng chính `lib/grading` với đáp án mới. Ví dụ, chấp nhận `ありがとう` thì `ありがとう。` cũng đúng theo luật tiếng Nhật; tiếng Trung vẫn khớp chính xác.
- RPC `accept_answer_variant` làm mọi việc trong một transaction:
  - thêm đáp án vào bản chụp câu hỏi của bài giao;
  - đổi các câu trả lời đó thành đúng và cộng điểm;
  - tính lại `score`/`passed` theo cùng công thức lúc nộp;
  - đóng thẻ sổ lỗi khi không còn lượt nào sai câu đó. Từ 15/12/2026 (migration `20261215080000_accept_variant_closes_merged_cards`) xét mọi bài mà thẻ gộp lại theo quy tắc của `merge_repeated_mistake`: mọi bài luyện và đề thi thử cùng bài nguồn khi câu lấy từ ngân hàng, hoặc bài cùng bài nguồn có đúng câu đó. Trước đó chỉ xét bài đang duyệt, nên duyệt ở bài cũ đóng cả thẻ còn câu sai ở bài mới hơn, còn duyệt ở bài mới không chạm tới thẻ gắn với bài cũ;
  - ghi `audit_events` (`answer.variant_accepted`).
- **Nộp bài đúng lúc chấp nhận (17/12/2026):** máy chủ gửi kèm số đáp án của mỗi câu gõ lúc chấm (`answer_count`). Nếu bài đã có thêm đáp án, `submit_attempt` trả `answers_changed`, không lưu gì, và máy chủ chấm lại (tối đa 3 lần). Ngược lại, bài lọt vào trước khi chấp nhận xong được tìm lại ở lượt đọc thứ hai của `acceptAnswerVariant`.
- Bài luyện tập ghi đáp án vào `answer_variants` (theo bài học + câu + đề). `publish_assignment` gộp các đáp án này vào bản chụp của mọi bài luyện sau, kể cả bài hằng ngày. Khi câu đổi chữ trong trường `prompt` ở bài nguồn (không tính furigana), bản sau bỏ qua phương án đó. Nếu chỉ thay đáp án gốc và giữ cùng mã câu lẫn `prompt`, phương án đã duyệt vẫn đi vào bản mới. Câu kiểm tra riêng chỉ chấm lại trong bài kiểm tra đó.
- Nếu giáo viên sửa chữ đề trên bài đã giao rồi mới chấp nhận một phương án, phương án được lưu theo cả đề đã sửa của bài đó và đề trong phiên bản bài nguồn, nên bài luyện sau vẫn nhận. Khi so đề, dấu furigana được bỏ qua. Câu đã viết lại trong bài nguồn có thể được chấp nhận lại cùng phương án (migration `20261217080000_accepted_answers_follow_fixed_prompts`; trước đó phương án vắng mặt ở bài sau, xem [ca tái hiện](testing/pilot-review-2026-12-14.md#đối-chiếu-lần-năm)).
- Lịch sử chấm vẫn bất biến. Trigger chỉ cho đổi đúng các trường trên (thêm đáp án vào bản chụp, câu sai thành đúng, điểm và kết quả đạt), và chỉ trong transaction đã bật `reng.regrade`. Mọi thay đổi khác vẫn bị chặn như trước.
- Với bài cũ, vào **Giảng dạy → Lớp → Học viên**, mở bài đã nộp và tìm câu sai. Nếu đề cho phép kana, chọn **Chấp nhận câu trả lời này** trên câu trả lời hợp lệ. Xuất bản lại bài nguồn chỉ thay đổi nội dung dùng cho bài giao sau.
- Trước migration `20261217150000_submit_with_current_answers`, lượt nộp được chấm trước khi phương án có hiệu lực nhưng lưu sau thao tác duyệt giữ kết quả cũ ([ca tái hiện](testing/pilot-review-2026-12-14.md#đối-chiếu-lần-ba)); bài như vậy còn từ trước thì bấm chấp nhận lại.
- Nếu câu được đánh dấu `kanjiStrict` nhầm, giáo viên có thể sửa bài nguồn để giao lại. Việc sửa quy tắc và chấm lại chính bài cũ cần xử lý riêng vì thao tác chấp nhận phương án từ chối chuỗi thiếu kanji. Từ 15/12/2026 lượt chấm mới đã nhận cách đọc kana của đáp án kanji nên ít cần đến thao tác này.

## Bài luyện và bài kiểm tra

Logic chấm thuần nằm ở `lib/grading/`, không chứa khóa hoặc truy cập database.

| Quy tắc | practice | test |
|---|---|---|
| Nguồn câu hỏi | Câu luyện ở phiên bản bài học đã chọn | Câu hỏi riêng, chưa được công khai qua slide/trang luyện |
| Chấm tức thì | Có, client dùng logic chung | Không |
| Điểm lưu báo cáo | Server chấm lại từ raw, không tin điểm client | Server chấm từ snapshot |
| Payload trước nộp | Có đáp án và giải thích; transcript chỉ trả sau khi trả lời trong luồng luyện | Không có answer/explain/transcript hoặc ghi chú giảng viên |
| Phản hồi | Sau từng câu và khi nộp | `after_submit` hoặc `after_due` |

Transcript khóa trong bài luyện là quy tắc trải nghiệm, không bảo đảm chống xem trước khi đáp án luyện đã công khai. Bài test phải ẩn transcript phía server.

`feedback_policy`: practice chỉ dùng after_submit cho kết quả tổng kết. Test mặc định after_due; bắt buộc due_at và max_attempts = 1. Nếu giáo viên chọn after_submit thì vẫn chỉ một lượt, đáp án xuất hiện sau khi nộp. Khi chưa tới thời điểm phản hồi, API chỉ trả xác nhận đã nộp và thời gian; không trả điểm, passed, đúng/sai từng câu hoặc giải thích. Giáo viên vẫn xem được kết quả lớp mình. Không hứa ngăn học viên chia sẻ câu hỏi ngoài hệ thống.

## Phản hồi cho học viên — 30/11/2026

Phần này chỉ thay cách trình bày; không đổi cách chấm hay dữ liệu lưu. Hàm thuần ở `lib/practice-progress.ts` ([kiểm chứng](testing/learner-motivation-2026-11-30.md)).

- Khi làm bài luyện: từ câu đúng thứ 3 liên tiếp, phản hồi ghi "N câu đúng liên tiếp!". Chuỗi tính theo thứ tự câu trong bài, chỉ gồm các câu đã kiểm tra. Thanh dưới cùng có thêm "Đúng x/y câu đã kiểm tra".
- Trang kết quả bài luyện mở đầu bằng một dòng tiêu đề:
  - "Đúng hết, xuất sắc!" khi đúng hết, "Đạt rồi!" khi đạt;
  - "Còn N điểm nữa là đạt" khi chưa đạt. Điểm đạt là `ceil(pass_score × max_score / 100)`, cùng phép so `score × 100 ≥ pass_score × max_score` của `submit_attempt`.

  Kèm theo là nhãn so với lượt nộp trước. Lượt trước có `max_score` khác (bài đã sửa) thì không so. Điểm giảm hiện màu trung tính, không tô đỏ.
- Trang kết quả đề thi thử ghi tổng /180 tăng hay giảm so với lần thi thử cùng cấp nộp ngay trước đó (`listLearnerJlptHistory`). Đây cũng là số trong ngoặc ở bảng Thi thử JLPT.

## Bắt đầu, lưu và nộp bài

1. API xác thực user, thành viên lớp, bài đã xuất bản và còn mở; kiểm tra available_at của bài trong lớp. Quá due_at chỉ cho bắt đầu/nộp nếu allow_late = true. So sánh theo thời gian server; đúng bằng hạn vẫn được nộp, sau hạn là muộn.
2. Khóa cặp assignment/user trong transaction. Nếu có lượt in_progress thì trả lại lượt đó; nếu không, kiểm tra số lượt đã tạo và max_attempts rồi tạo lượt mới. Lượt bỏ dở vẫn chiếm một lượt, có thể tiếp tục cho tới hạn. Không tạo lượt mới chỉ vì tải lại trang.
3. API trả snapshot đã lọc theo mode, không đọc câu hỏi từ bản nháp hiện tại.
4. Lưu draft lên server sau khi câu trả lời thay đổi, debounce và khi chuyển câu. Dùng draft_revision để phát hiện ghi đè giữa hai tab; báo xung đột và yêu cầu tải bản mới. Chỉ hiện “Đã lưu” khi server xác nhận.
5. Mất mạng: giữ bản chưa đồng bộ cục bộ theo user/submission, báo rõ chưa lưu; khi có mạng so revision trước khi gửi tiếp. Bản cục bộ là dự phòng, server là nguồn chính. Xóa bản cục bộ khi đăng xuất hoặc nộp thành công; không cache đáp án test. Không tự ghi đè draft mới hơn.
6. Cho nộp khi có câu trống nhưng phải xác nhận số câu; câu trống tính 0. Bài quá hạn không được nộp tay nếu allow_late false. Từ 05/11/2026, việc chạy khoảng 6:00 sáng nộp giúp lượt bỏ dở của những bài này bằng các câu đã lưu, ghi `submitted_at` bằng hạn và không tính muộn, trừ khi học viên đã có một lượt nộp trước ([DD](detail-design/phase-3.md#tự-nộp-lượt-còn-mở-khi-hết-hạn--05112026)). Đề thi thử JLPT còn có giới hạn thời gian theo lượt: server nhận lưu và nộp tới hết giờ cộng 1 phút, sau đó lượt được nộp như trên. Trang bài và trang kết quả cũng nộp hộ khi được mở. Sau khi nộp hộ, danh sách lượt phải đọc lại bằng `listUserAttempts(…, { fresh: true })`: Next.js trả lại kết quả của lần đọc GET giống hệt trước đó trong cùng một lần dựng trang, nên trước 30/11/2026 lần đầu mở trang kết quả vẫn báo chưa nộp.
7. Khi nộp, server khóa submission, kiểm tra lại quyền, trạng thái và hạn, chấm từ snapshot, ghi answers/score/max_score/passed/is_late, cập nhật submitted_at và thẻ lỗi trong cùng transaction. Không nhận điểm từ client. Đã nộp thì không sửa raw hoặc chấm lại tự động.
8. Bấm nộp hai lần hoặc gửi lại vì timeout: submission ID xác định một lần chấm. Nếu đã submitted, trả kết quả cũ theo quyền phản hồi, không cộng lượt hay tạo thêm answers/thẻ lỗi. Lỗi trước commit thì rollback toàn bộ và cho thử lại.

Lượt test đã tạo không đổi đề khi giáo viên xuất bản phiên bản mới. Thay đổi điều kiện bài giao cần tạo bài mới theo `03`.

`listen_count`, `time_ms` là dữ liệu quan sát client, không dùng quyết định đạt/trượt và không coi là bằng chứng chống gian lận. Chỉ tăng listen_count sau khi phát thành công; audio lỗi không tính lượt. Với test có giới hạn nghe, server cấp quyền phát theo lượt; file công khai đã tải vẫn có thể bị phát lại bên ngoài. Nếu cần kiểm soát nghiêm ngặt hơn phải thiết kế phân phối media riêng trước khi cam kết.

## Điểm báo cáo và nhãn học viên

- Nhiều lượt practice: lấy lượt đã nộp mới nhất, không lấy lượt cao nhất. Chưa nộp hiển thị riêng, không biến thành điểm 0 trong trung bình.
- Điểm trung bình lớp/học viên dùng trung bình phần trăm các bài có lượt đã nộp mới nhất; hiển thị kèm số đã nộp/tổng được giao. Không trộn bài có tổng điểm khác nhau bằng điểm thô.
- passed của từng bài dùng pass_score chụp trong assignment. Nhãn chung dùng classes.pass_score.
- Phần nghe chỉ tính các câu listen/dictation; chưa có dữ liệu nghe thì không gắn nhãn yếu nghe. Thời điểm cần chú ý dựa trên số lần nghe chỉ là tín hiệu hỗ trợ giảng viên.

Thứ tự ưu tiên nhãn: bỏ bài (hiển thị “Lỡ 2 bài gần nhất”) → chưa đạt → yếu phần nghe (hiển thị “Cần luyện nghe”) → đạt. Không có bài nộp và chưa đủ điều kiện bỏ bài thì hiển thị “Chưa có dữ liệu”. Bỏ bài nghĩa là hai bài gần nhất đã quá hạn đều chưa có lượt nộp; chỉ xét bài đã giao cho người đó và không tính bài không có hạn. Rời lớp rồi vào lại chỉ xét bài có published_at từ ngày (giờ Việt Nam) của lần joined_at hiện tại; học viên mới vào lớp cũng vậy, cả ở danh sách việc cần làm của chính họ.

Nhãn được tính lại khi mở báo cáo và tác vụ hằng ngày, không chỉ khi có bài nộp. Chưa đạt khi trung bình dưới ngưỡng lớp; yếu nghe khi điểm chung đạt nhưng điểm nghe dưới 60% hoặc lần nghe trung bình trên 3. Nhãn là chỉ báo học tập, không phải kết luận năng lực thi thật.

## Thống kê câu sai nhiều nhất

Chỉ dùng lượt nộp mới nhất mỗi học viên để người làm nhiều lượt không có trọng số lớn hơn. Ví dụ SQL cho một bài giao, chạy phía server sau khi kiểm tra giáo viên sở hữu lớp:

```sql
with latest as (
  select distinct on (user_id) id, assignment_id, user_id
  from submissions
  where assignment_id = $1 and status = 'submitted'
  order by user_id, submitted_at desc, attempt_no desc
)
select i.question_id,
       i.question_snapshot ->> 'prompt' as prompt,
       count(*) filter (where not a.is_correct) as so_sai,
       count(*) as tong
from latest s
join answers a on a.submission_id = s.id
join assignment_items i
  on i.assignment_id = s.assignment_id and i.question_id = a.question_id
group by i.question_id, i.question_snapshot ->> 'prompt'
having count(*) filter (where not a.is_correct) >= count(*) * 0.5
order by so_sai desc, i.question_id;
```

Hiển thị mẫu số người đã nộp. Ngưỡng 50% là tín hiệu nên xem lại nội dung/cách giảng, không tự kết luận nguyên nhân.

## Ôn tập và sổ lỗi

Dùng `ts-fsrs` 5.4.2, lưu đầy đủ scheduler_state và review_events như `03`. Bốn mức: quên, khó, được, dễ. API cập nhật lịch và ghi sự kiện cùng transaction, request_id chống ghi trùng khi retry.

Câu sai tạo hoặc mở lại thẻ mistake. Ba lần đúng liên tiếp trong ba lượt ôn thì đánh dấu resolved; sai reset chuỗi. Với lỗi từ test, chỉ mở nội dung ôn khi feedback_policy cho phép xem đáp án, tránh lộ trước hạn. Không xóa lịch sử ôn khi giải quyết lỗi.

Trong phiên ôn, câu sai có nút **Bỏ qua câu này** (15/12/2026): không ghi gì, thẻ vẫn đến hạn và quay lại ở phiên sau; màn hình cuối phiên ghi số câu đã bỏ qua. Câu nghe và chép chính tả trong phiên ôn nghe không giới hạn số lần, dù bài gốc đặt `maxListens`.

Khi cùng câu trong ngân hàng xuất hiện ở nhiều bài, thẻ ôn có thể gộp về bài cũ. Chấm ôn lấy đáp án từ bài đang gắn với thẻ. Từ 15/12/2026, với bài luyện, thẻ ôn và Sổ lỗi còn gộp thêm phương án giáo viên đã duyệt cho cùng bài nguồn, mã câu và đề (`answer_variants`, `withAcceptedVariants` trong `lib/answer-variants.ts`), như `with_answer_variants` làm cho bài luyện mới. Trước ngày này, chấp nhận một phương án ở bài mới sửa được điểm bài mới, nhưng thẻ vẫn chấm theo bản đáp án cũ. Xem [ca tái hiện](testing/pilot-review-2026-12-14.md#đối-chiếu-lần-hai).

## Đề thi thử

Đề thi thử một lượt hỗ trợ N5, N4 và N3. Ngân hàng đủ dạng tạo đề theo định dạng từng cấp. Khi thiếu dạng, bộ chọn câu dùng số lượng dự phòng trong `JLPT_PRESETS`. Xem [cấu trúc và thời gian](basic-design/exam-center.md).

| Cấp | Phần điểm quy đổi | Ngưỡng tổng |
|---|---|---|
| N5 | Ngôn ngữ và đọc hiểu /120, sàn 38. Nghe /60, sàn 19. | 80/180 |
| N4 | Ngôn ngữ và đọc hiểu /120, sàn 38. Nghe /60, sàn 19. | 90/180 |
| N3 | Ngôn ngữ, đọc hiểu và nghe. Mỗi phần /60, sàn 19. | 95/180 |

Kết quả ước tính theo tỉ lệ điểm của từng phần trong `estimateJlptScore` tại `lib/jlpt.ts`. Học viên phải đạt ngưỡng tổng và mọi sàn phần. Phiếu điểm ghi rõ đây là điểm ước tính.

Mỗi phần làm bài có thời gian riêng và khoá khi hết giờ hoặc khi học viên bấm **Nộp phần này**. Server giữ đáp án đã lưu của phần đã qua và phần chưa tới qua `lockExamSections` tại `lib/exam-sections.ts`. Chủ lớp có thể mở lại một đề thành bài giao mới với cùng câu hỏi.

## Xuất CSV

Chỉ giáo viên lớp đó được xuất: họ tên, email, số bài nộp/tổng bài giao, điểm phần trăm trung bình, điểm từng bài, nhãn và ngày học gần nhất. Điểm chưa có để trống, không thay bằng 0. Escape trường CSV, vô hiệu hóa ô có thể bị phần mềm bảng tính hiểu là công thức, giữ đúng dấu tiếng Việt. Bản đầu xuất từng lớp, không xuất dữ liệu ngoài phạm vi lớp.

## Tiêu chí kiểm chứng khi triển khai

- NFKC và đáp án thay thế chấm đúng; không tự đổi kana/kanji hoặc bỏ âm dài.
- Choice nhiều đáp án, match, order không nhận dữ liệu trùng/ngoài phạm vi; bỏ trống tính 0.
- Học viên không tự sửa điểm, không xem bài nộp người khác; lớp khác không truy cập được.
- Test không lộ đáp án, transcript, ghi chú hoặc kết quả trước thời điểm phản hồi qua bất kỳ API/payload nào.
- Hai tab bắt đầu đồng thời chỉ tạo một lượt; nộp trùng và timeout không nhân kết quả/thẻ lỗi.
- Mất mạng và xung đột draft không làm mất bản mới hơn; quá hạn xử lý theo giờ server.
- Sửa bài học không đổi snapshot/điểm cũ; thống kê chỉ lấy lượt mới nhất.
- Nhãn bỏ bài cập nhật dù học viên không nộp; câu sai từ test chưa được xem không lộ qua sổ lỗi.

## Bài từ ảnh scan và ngôn ngữ mới — chưa triển khai

Theo [BD dịch vụ](basic-design/teaching-service.md), ảnh/PDF chỉ là nguồn nhập. OCR tạo draft choice/fill; giáo viên đối chiếu câu, lựa chọn và đáp án trước khi xuất bản thành snapshot. Không tự giải bài rồi coi kết quả AI là đáp án chuẩn. Nếu ảnh có lời giải phải loại/crop khỏi media học sinh; test không lộ đáp án qua ảnh, preview, PDF hoặc tài nguyên chia sẻ.

Nhật giữ quy tắc ở trên. Tiếng Trung cần language profile và input IME/Unicode, không chuyển bằng wanakana; giữ thanh điệu và giản/phồn trừ các phương án tương đương giáo viên khai báo. Không thay normalize toàn cục làm đổi điểm snapshot Nhật cũ.

Tự luận/ảnh bài làm chưa có chấm tay trong code; ngoài MVP scan. Chỉ bật sau thiết kế pending_review/graded và audit người chấm; chờ chấm không coi là sai hoặc 0, báo cáo không coi là chưa nộp.

## Profile Trung và xác nhận đáp án

Đã triển khai: `lib/language-profile.ts` có `ja-default-v1` (quy tắc Nhật cũ, mặc định khi câu không khai báo) và `zh-exact-v1`; profile nằm trong từng câu của snapshot nên đổi sau này không chấm lại bài cũ. Câu điền chữ Hán/pinyin dùng `zh-exact-v1`; câu test trắc nghiệm trong lớp tiếng Trung cũng gắn profile này (chỉ ảnh hưởng hiển thị). Xác nhận đáp án là hash do server tính trên câu đã lưu. Bài tập từ wizard đi qua validator và bước duyệt phía server. Luồng nhập từ scan vẫn ở thiết kế. Mặc định so sánh Unicode NFC và khoảng trắng đầu/cuối cho profile Trung; giữ dấu thanh, khoảng trắng bên trong pinyin, dấu câu, giản/phồn và chữ hoa/thường nếu chưa có quy tắc khác được chụp vào snapshot. Không áp tự động quy tắc xóa mọi khoảng trắng/dấu chấm của normalizeAnswer Nhật cho pinyin. Giáo viên khai báo phương án tương đương; không tự dịch hoặc chuyển pinyin sang chữ Hán để chấm.

MVP hỗ trợ yêu cầu điền chữ Hán hoặc pinyin bằng loại câu/input profile rõ; không suy ra từ câu học sinh nhập. Câu thiếu đáp án, choice có lựa chọn trùng hoặc câu chưa được xác nhận ở revision hiện tại bị chặn xuất bản. Sửa nội dung chấm làm mất review cũ. Điểm/đạt/trượt do server tính từ snapshot, feedback_policy không đổi.

Nhãn yếu nghe chỉ có khi có câu nghe; lớp mới hoặc chưa nộp hiển thị chưa có dữ liệu. Không dùng nhãn đạt để chứng nhận trình độ HSK/JLPT; thi chuẩn hóa ngoài MVP. Chấm tay là Service D, chưa có cơ chế sửa điểm thủ công trong bản hiện tại.

Ngoại lệ bảo trì có người dùng duyệt ngày 02/11/2026: sửa 14 kết quả do thiếu phương án tương đương trong bài N5 ngày 01/11, điểm 23/60 → 37/60; ghi audit, giữ câu trả lời gốc và xuất bản ngân hàng mới cho bài tạo sau. Đây không phải chức năng chấm tay trên giao diện. Xem [biên bản sửa điểm](testing/grading-correction-2026-11-02.md).
