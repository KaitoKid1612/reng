# Audio

## Phạm vi và trạng thái

Player hỗ trợ tiếng Nhật và tiếng Trung. Pipeline Azure/local/R2 có thể sinh audio bài Nhật và bài Việt–Trung. Luồng tạo và duyệt audio ngay trên web ở phần dưới vẫn là thiết kế. [Kiểm thử kana](testing/phase-1.md) và [kiểm thử vận hành](testing/phase-5.md) ghi phạm vi đã nghiệm thu theo từng mốc.

Bản mã nguồn hiện tại có 208 mục kana và manifest kana chứa 0 MP3. Trang kana dùng giọng tiếng Nhật của thiết bị nếu có. Audio bài học và đề nghe dùng dữ liệu riêng.

## Luồng dành cho giáo viên

Giáo viên nhập chữ Hán, pinyin và nghĩa Việt, bấm tạo audio cho mục đã chọn hoặc tải bản thu có quyền sử dụng. Hệ thống xử lý ở nền, cho nghe thử và xác nhận. Không yêu cầu giáo viên chạy CLI. Bản đầu phát tiếng Trung từ câu chữ Hán với locale/voice do giáo viên chọn trong cấu hình khóa; không đọc chuỗi pinyin như văn bản tiếng Việt hoặc dùng giọng Nhật thay thế.

| Trạng thái dự kiến | Hiển thị và hành động |
|---|---|
| Chưa có | Tạo audio hoặc tải bản thu hợp lệ |
| Đang tạo | Theo dõi tiến trình, không gửi job lặp khi bấm lại |
| Cần nghe duyệt | Nghe thử, tạo lại/sửa nội dung hoặc xác nhận |
| Sẵn sàng | Phát trong slide/reader/practice đúng phiên bản |
| Lỗi | Báo lý do dễ hiểu và thử lại; không mất nội dung giáo viên nhập |
| Nội dung đã đổi | Bỏ liên kết audio cũ khỏi draft, yêu cầu tạo/duyệt lại |

Tạo audio và duyệt là hai việc riêng. Câu nghe không được xuất bản khi thiếu audio hợp lệ; slide chỉ có chữ có thể dùng nếu profile xuất bản cho phép, nhưng không được báo là đã có audio. Chính sách audio bắt buộc phải thống nhất với publisher khi triển khai wizard, không tự hạ điều kiện của phiên bản đang chạy.

## Ngôn ngữ, đầu vào và nguồn

`language_tag` của nội dung, locale/voice phát âm và `instruction_language_tag` là các trường riêng. Giáo viên chọn cấu hình phát âm phù hợp bài; không tự suy giọng/giản-phồn từ UI tiếng Việt. Module Nhật hiện có giữ ja-JP; Trung chưa cấu hình thì báo chưa sẵn sàng, không fallback sang Nhật.

Nguồn là TTS hoặc bản thu được phép dùng, có attribution khi cần. Chưa nghe duyệt tài liệu thật bằng giọng Trung. Nhà cung cấp hiện có trong code là Azure; chọn giọng/gói cho Trung sau thử nghiệm và kiểm tra điều khoản, không mặc định mọi locale có cùng khả năng hoặc giá.

## Asset, cache và quyền

Sinh MP3 trước giờ học; không gọi TTS mỗi lần học sinh bấm nghe. Canonical input có text/SSML, locale, voice, rate, pitch, format và pipelineVersion; audio TTS dùng SHA-256 rút 32 ký tự. Bản thu có hash từ bytes và metadata nguồn. Đổi nội dung/cấu hình tạo asset mới, không ghi đè asset đã dùng trong snapshot.

Asset ID/hash không phải quyền truy cập. Tệp công khai được cache immutable theo hash; audio riêng của lớp/test được cấp sau kiểm tra quyền, không dùng cache công khai. Không chia sẻ cùng public URL với test cần kiểm soát. Media private phải được quản lý quyền độc lập với chống trùng nội dung, tránh suy ra quyền chỉ từ hash trùng.

MP3 mono là định dạng nền hiện có; thông số encode lấy từ pipeline config/manifest thực tế. Nguồn giọng và chất lượng phải nghe trên thiết bị thật, không coi fixture MP3 silence hoặc speech stub là kiểm chứng phát âm.

## Pipeline và hợp đồng job dự kiến

1. Server kiểm tra chủ nội dung, quota, ngôn ngữ và revision; tạo job bằng request_id để retry không nhân đôi.
2. Worker lấy lease, kiểm tra asset có thể tái sử dụng và quyền nguồn, gọi adapter TTS/upload khi cần; retry hữu hạn có backoff.
3. Chỉ ghi metadata sau upload thành công. Trả lỗi đã lọc, không log khóa hoặc nguyên đáp án test.
4. So revision/content hash trước cập nhật draft; nếu giáo viên đã đổi câu thì giữ kết quả như asset chưa gắn, không ghi đè câu mới.
5. Giáo viên nghe duyệt đúng asset và revision. Sửa câu/voice sau duyệt làm mất trạng thái duyệt của draft.
6. Xuất bản version mới, không sửa lesson_versions hoặc assignment snapshot cũ. Dọn file chỉ khi không còn quyền/tham chiếu cần giữ.

Cần worker/queue và metadata review mới trước khi có nút tạo audio trên web. Thiết kế bổ sung theo [DD dịch vụ](detail-design/teaching-service.md); chưa có job này trong runtime.

## Player và bài nghe

Phát/dừng, đổi câu/rời trang hủy nguồn cũ; lỗi có thử lại và timeout. Không tự phát khi mở trang. Bài nghe có lùi 5 giây và tốc độ 0.75x với preservesPitch (trừ đề thi thử JLPT: phát một lần, không dừng, lùi hay nghe chậm, từ 10/11/2026; từ 30/11/2026 phần nghe của đề chia phần phát liền một mạch như phòng thi, xem [Luyện đề](basic-design/exam-center.md#đối-chiếu-với-đề-thật--30112026)); lỗi phát không tăng listen_count. Chỉ đếm lượt thành công, không coi dữ liệu client là bằng chứng chống gian lận.

Transcript/đáp án theo practice/test và feedback_policy ở [07](07-exercises-and-grading.md). Giới hạn nghe trên file đã tải không ngăn phát ngoài hệ thống; test nghe chưa được hỗ trợ trong bản hiện tại. Không tuyên bố chấm phát âm, waveform hoặc ghi âm đã có; các phần đó ngoài MVP.

**Audio sinh sẵn cho bài tiếng Trung (03/11/2026, chạy bằng CLI):**
- `npm run audio:generate -- --r2 --lessons --db --sync-db` đọc cả nháp tiếng Trung (v2). Câu lệnh sinh audio cho từ vựng (chữ Hán) và từng lượt hội thoại, rồi ghi hash vào nháp. Trang bài và slide phát các file này thay cho giọng thiết bị.
- Giọng mặc định: giản thể `zh-CN-XiaoxiaoNeural`, phồn thể `zh-TW-HsiaoChenNeural`. Đổi giọng bằng `AZURE_SPEECH_VOICE_ZH_CN` / `AZURE_SPEECH_VOICE_ZH_TW`. `canonicalAudio` lấy locale từ giọng, nên hash audio tiếng Nhật giữ nguyên.
- Metadata `audio_assets.voice` ghi đúng giọng của từng file. Trước đây mọi file đều ghi giọng tiếng Nhật.
- Chạy không có `--generate` (gọi thẳng `scripts/generate-audio.ts`) là dry-run, chỉ liệt kê số mục và giọng.
- Cần khóa Azure Speech và R2. Sau khi sinh, giáo viên nghe duyệt rồi xuất bản lại bài; chưa có nút tạo audio trên web. Chưa nghe duyệt giọng thật trong đợt này vì máy local không có khóa.

Fallback giọng thiết bị chỉ dùng đúng ngôn ngữ khi có voice phù hợp và có thông báo; thiếu voice báo rõ. Đã triển khai trong `lib/audio-player.ts`: bài v2 truyền locale `zh-CN`/`zh-TW` và chỉ nhận voice cùng locale (không lấy zh-HK hay giọng Nhật); TTS web cho tiếng Trung vẫn chưa có. Bài nghe cần audio chuẩn vẫn bị chặn nếu chưa đủ điều kiện. Giọng thiết bị không thay thế việc nghe duyệt asset.

## Công cụ hiện có và nghiệm thu

`scripts/generate-audio.ts` hỗ trợ dry-run mặc định, kana, `--lessons` và `--db` cho nháp database tiếng Nhật. Dùng theo README; không xem các flag này là pipeline Trung đã hoạt động. Web wizard không được đưa hướng dẫn chạy script vào luồng giáo viên.

Nghiệm thu mới: cùng chữ Hán có locale khác không dùng nhầm giọng; nội dung đổi làm mất duyệt; retry/timeout không nhân asset/điểm/nghe; quyền lớp/test đúng; phát được và nghe rõ trên Chrome/Safari, mobile/Meet/máy chiếu thật. Ghi thời gian khởi phát cold/warm, lỗi và dung lượng; mục tiêu 300 ms là yêu cầu cần đo, không phải kết quả.

## Bộ đề nghe Minna 1–15 — 04/11/2026

- `content/listening/minna-1-15.json`: 90 câu nghe tự biên soạn (bài 1–15, mỗi bài 6 câu), lời nghe viết bằng kana có cách, một giọng đọc, tổng 1.843 ký tự. `audio` để `null` cho tới khi sinh.
- `npm run listening:sql` viết transaction gọi `insert_lesson_copy` (fingerprint `listening:<id>`, request id lấy từ md5 của fingerprint và giáo viên) để tạo bài nháp cho một giáo viên đang hoạt động; chạy lại trả về đúng bài đó. Không có `--commit` thì kết thúc bằng rollback.
- `npm run audio:plan -- --lessons --db --lesson <mã bài>` liệt kê đúng 90 file `ja-JP-NanamiNeural`. Chính sách không đổi: câu nghe chỉ xuất bản khi có audio; trình soạn gộp các câu chỉ thiếu audio thành một dòng ("Câu luyện 1–90: 90 câu nghe chưa có audio…").
- Người dùng chọn (04/11/2026): sinh bằng Azure Speech, **file đi kèm bản web**. `npm run audio:generate -- --local --listening <file>` ghi `public/audio/lessons/<hash>.mp3`, ghi hash vào bộ đề (qua Prettier) và manifest; `.gitignore` chỉ còn bỏ qua các thư mục audio khác. `listening:sql` kiểm tra hash còn khớp lời nghe và giọng, kiểm tra có file, rồi đăng ký `audio_assets` (url `/audio/lessons/<hash>.mp3`) trước khi tạo bài nháp. Web đọc từ `NEXT_PUBLIC_LESSON_AUDIO_BASE_URL`, để trống thì là `/audio/lessons`.
- Tạm thời (04/11/2026, người dùng chọn): audio bộ đề sinh bằng Unreal Speech, giọng `unreal:Sakura` (`--voice`, khóa `UNREAL_SPEECH_API_KEY`, endpoint `/stream`, MP3 64k). `canonicalAudio` nhận `unreal:<Haruto|Rina|Yuki|Hana|Sakura>`, locale `ja-JP`, format `unreal-64k-mp3`, nên hash Azure không đổi. Bộ đề ghi `audioVoice` để `listening:sql` kiểm tra lại đúng giọng. Gói miễn phí yêu cầu ghi nguồn có link unrealspeech.com: đã ghi ở `/sources` và slide hướng dẫn. 90 file, 2,6 MB. Khi có khóa Azure, sinh lại không có `--voice`.
- Gắn vào bài (04/11/2026): trình soạn thêm 6 câu nghe của Bài N vào chính Bài N; khi xuất bản, máy chủ đăng ký các mã audio thuộc bộ đề đi kèm còn thiếu trong `audio_assets`, nên không cần chạy SQL. Bài hằng ngày nhận câu nghe theo tỉ lệ dạng.

## Hội thoại hai giọng — 10/11/2026

Đề nghe JLPT là hội thoại; một giọng đọc cả hai người (và đọc cả nhãn 男：/女：) khiến học viên không biết ai nói gì.

- Lời nghe ghi nhãn người nói ở đầu mỗi lượt: `女：会議の資料、もうコピーしましたか。男：まだです。…` `splitSpeakerTurns` (`lib/listening-dialogue.ts`) tách lượt ở nhãn đứng đầu lời nghe hoặc ngay sau 。！？」…; dấu ： giữa câu (như 3：00) không bị tách.
- Bộ đề nghe khai báo giọng cho từng nhãn trong `speakerVoices`, ví dụ `{"女": "unreal:Sakura", "男": "unreal:Haruto"}`. Thiếu `speakerVoices` hoặc lời nghe không có nhãn thì một giọng đọc như trước, hash không đổi. Nhãn không có giọng làm `audio:plan` báo lỗi.
- `canonicalDialogueAudio` (`lib/audio-config.ts`) gom các lượt thành một cấu hình có `segments` (từng lượt và giọng); hash tính cả `segments`, nên đổi giọng một người là một file mới. Các giọng phải cùng một dịch vụ để file ghép cùng định dạng.
- `synthesizeAsset` (`lib/audio-generation.ts`) đọc từng lượt rồi `joinMp3` (`lib/audio-mp3.ts`) nối các frame MP3: bỏ thẻ ID3 và frame Xing/Info, từ chối phần không phải MP3 Layer III, bị cắt cụt hoặc khác tần số mẫu. Mỗi đoạn Unreal Speech có sẵn khoảng 0,6 giây lặng ở đầu và 0,8 giây ở cuối, thành quãng nghỉ khoảng 1,4 giây giữa hai lượt.
- Giọng Nhật của Unreal Speech: tài liệu v8 không ghi giới tính, nên đã đo cao độ trung vị của một câu mẫu: Haruto khoảng 92 Hz (giọng nam duy nhất), Rina 356, Yuki 254, Hana 242, Sakura 262 Hz.
- Áp dụng cho `content/listening/n4-viet-listening-mock-20.json` (女 Sakura, 男 Haruto, 店員 Rina, お客様 Haruto, 友達 Sakura): 20 file, 39 lượt đọc, 880 ký tự. Giải mã cả 20 file trong Chromium: dài 2,4–15,3 giây; cao độ từng nửa khớp người nói (ví dụ nam → nữ: 114 → 267 Hz). Người dùng đã nghe duyệt ngày 10/11/2026. `tests/listening-sets.test.ts` kiểm tra mọi bộ đề: không câu nào thiếu hoặc lệch audio, mỗi file là MP3 dài 1–60 giây.
