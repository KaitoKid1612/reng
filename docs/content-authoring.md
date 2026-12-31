# Biên soạn và xuất bản nội dung

## Nguồn và duyệt bài

Từ giai đoạn 4, giảng viên soạn và xuất bản bài trên web tại /teach/lessons/new và /teach/lessons/[id]/edit, nhập từ vựng hàng loạt tại /teach/import-csv (CSV UTF-8 hoặc dán bảng Excel). Script bên dưới vẫn dùng cho bài mẫu trong repo và kiểm tra hàng loạt.

Bài giảng viên soạn trên web lưu trong database (`lessons.draft_content`, bản xuất bản ở `lesson_versions`). `content/lessons/lesson-01..05.json` chỉ là năm bài mẫu tự biên soạn cho chế độ `LESSON_SOURCE=local` và `npm run seed:local`, không nhập từ giáo trình hoặc từ điển bên ngoài; file nào trong `content/` được web đọc trực tiếp xem ở [kiến trúc](02-architecture.md#nội-dung-trong-repo-và-trong-database). Giữ isSample=true cho đến khi giảng viên duyệt câu Nhật, nghĩa Việt, cách đọc, đáp án và audio. Không đánh dấu đã duyệt chỉ vì validator chạy qua.

ID bài/item dùng tiếng Anh hoặc mã ổn định, không tái dùng ID cũ cho ý nghĩa khác. Slide chỉ refs/ref tới từ vựng/ngữ pháp/câu luyện. TeacherNotes là ghi chú riêng; note.body là nội dung công khai. Không đặt đáp án kiểm tra cần bảo mật vào questions của bài công khai.

## Bài tiếng Nhật theo trình tự Minna no Nihongo (pilot)

**Đối chiếu với sách bản 2 (20/11/2026):** mọi mẫu Minna 1–26 đã được so với danh sách từ của sách bản 2 (hai nguồn công khai đối chiếu chéo) và mục lục ngữ pháp, rồi bổ sung từ còn thiếu (slide từ vựng có ghi chú giáo viên "Từ có trong sách bản 2"), bảng **Tên riêng trong bài**, bảng **Từ tham khảo: <chủ đề của sách>** kèm ghi chú **Thông tin** (bài 1–25), slide **Mẫu nhỏ cần nhớ** cho mục ngữ pháp nhỏ, và 3 mẫu ngữ pháp cùng hội thoại ATM cho bài 16. Bài mẫu mới (27 trở đi) cần có đủ các phần này. Chi tiết: [đối chiếu từng bài](testing/minna-coverage-2026-11-20.md).

**Trạng thái 29/10/2026:** pilot ưu tiên dạy tiếng Nhật cho người Việt theo trình tự bài của Minna no Nihongo Sơ cấp. Tại `/teach/lessons/new`, nút **Tạo bài 11 từ mẫu** tạo một bản nháp riêng của giáo viên từ `content/starters/minna-1-11.json`: 54 từ vựng, 5 mẫu câu, 38 slide (từ vựng, bảng đếm, mẫu câu, ví dụ, luyện thay thế, câu hỏi, hội thoại, tóm tắt) và 50 câu luyện choice/fill hiragana (đọc lượng từ và kanji, nghĩa từ, ngữ pháp) đủ cho bài luyện hằng ngày đổi câu khoảng một tuần. Bấm lại trên cùng trang không tạo bản thứ hai.

Từ 30/10/2026 có thêm bài mẫu **bài 1** (`minna-1-01`: giới thiệu bản thân, は／です, じゃ ありません, か, も, の; 45 từ, 36 slide, 50 câu) và **bài 2** (`minna-1-02`: これ・それ・あれ, この・その・あの, そうです, câu hỏi lựa chọn, なんの／だれの; 44 từ, 36 slide, 50 câu), soạn theo cùng nguyên tắc: nhân vật cố định của Reng (ナム, アン, リン, ハナ, 田中, 先生), tên trường/ngân hàng/bệnh viện tự đặt (みどり大学, あおば銀行, ひかり病院), không dùng nhân vật, hội thoại hay tên riêng của sách. Bài 3–10 sẽ soạn tiếp theo từng lô sau khi giáo viên duyệt.

Cũng từ 30/10/2026 có thêm nút **Tạo bài 12 từ mẫu** (`content/starters/minna-1-12.json`), cũng tự biên soạn theo chủ điểm bài 12: 51 từ vựng (tính từ trái nghĩa, mùa và thời tiết, món ăn Nhật, どちら・いちばん・ずっと, ただいま／おかえりなさい), 5 mẫu câu (quá khứ của danh từ và tính từ đuôi な; quá khứ tính từ đuôi い kể cả いい → よかった; so sánh より; どちら／〜の ほうが／どちらも; 〜の なかで いちばん), 41 slide gồm bảng chia quá khứ, 4 bảng luyện tập, 2 slide hình cho luyện so sánh (より／どちら và いちばん), 4 hội thoại bối cảnh Việt Nam (Đà Lạt, mùa yêu thích, nhà hàng, về nhà) và 50 câu luyện choice/fill hiragana. Mỗi slide hội thoại tối đa 6 lượt để vừa khung trình chiếu. 12 câu đọc kanji trong bài đã gắn thẻ `kanji` nên nút **Tạo câu kanji** chỉ bổ sung cho 29 từ còn lại (58 câu).

Từ 02/11/2026 có **Tạo bài 13 từ mẫu** (`content/starters/minna-1-13.json`): 46 từ vựng, 5 mục ngữ pháp (Nが ほしいです; V bỏ ます + たいです; phủ định/quá khứ của たい; nơi đến へ + mục đích に + 行きます・来ます・帰ります; 何か・どこか), 41 slide và 50 câu luyện (30 trắc nghiệm, 20 điền hiragana, gồm 10 câu đọc kanji có thẻ riêng). Slide có 5 bảng luyện và 4 hội thoại tự biên soạn với nhân vật Reng: quà sinh nhật, hẹn cuối tuần, đói/khát, gọi món/tính tiền riêng. Ví dụ có furigana, ghi chú giải thích を／が với たい và cách mời lịch sự. Mẫu không tự xuất bản hoặc giao lớp; giáo viên tạo nháp, duyệt rồi xuất bản/giao phiên bản như các bài trước.

Từ 03/11/2026 có **Tạo bài 3 từ mẫu** (`content/starters/minna-1-03.json`), tự biên soạn theo chủ điểm bài 3: 52 từ vựng (ここ・そこ・あそこ・どこ và こちら・そちら・あちら・どちら, phòng trong trường và tòa nhà, cửa hàng bách hóa, tầng 〜かい, giá tiền 〜えん/ドン, số ひゃく・せん・まん, いらっしゃいませ, 〜を みせて ください, 〜を ください), 5 mẫu câu (ここ／そこ／あそこ は N です; N は どこですか; cách nói lịch sự こちら…どちら và お国は どちらですか; どこの N; いくらですか và 〜を ください), 39 slide gồm bảng ここ/こちら/これ, bảng đọc số có biến âm (さんびゃく, ろっぴゃく, はっせん…), bảng tầng, 4 bảng luyện thay thế và 3 hội thoại (hỏi phòng họp ở quầy lễ tân, hỏi quê, mua đồng hồ), 50 câu luyện (36 trắc nghiệm, đáp án chia đều 4 vị trí; 14 điền hiragana). Ngữ cảnh cho người Việt: giá phở bằng ドン, quê ở Hà Nội, ダナン, フエ.

Cùng ngày có **Tạo bài 4 từ mẫu** (`content/starters/minna-1-04.json`), tự biên soạn theo chủ điểm bài 4: 48 từ vựng (động từ sinh hoạt おきます・ねます・はたらきます・やすみます・べんきょうします・はじまります・おわります, giờ và phút, ごぜん／ごご, buổi trong ngày, きのう・きょう・あした, 毎朝・毎晩・毎日, thứ trong tuần, bưu điện, thư viện, bảo tàng, số điện thoại), 5 mẫu câu (いま 〜じ〜ふんです; V ます／ません; V ました／ませんでした; 〜じに V; N1 から N2 まで và N1 と N2), 38 slide gồm bảng đọc giờ, bảng đọc phút (ふん／ぷん), bảng bốn dạng động từ, 4 bảng luyện và 3 hội thoại (gọi điện hỏi giờ mở cửa thư viện, hỏi giờ dậy, giáo viên hỏi việc học hôm qua), 50 câu luyện (36 trắc nghiệm, đáp án chia đều 4 vị trí; 14 điền hiragana). Có câu đổi giờ Hà Nội sang giờ Tokyo (chênh 2 giờ).

Cùng ngày có **Tạo bài 5 từ mẫu** (`content/starters/minna-1-05.json`), tự biên soạn theo chủ điểm bài 5: 47 từ vựng (いきます・きます・かえります, nơi chốn, phương tiện gồm バイク, người đi cùng, ひとりで, どこも, tuần・tháng・năm trước/này/sau, tháng và ngày, いつ, sinh nhật, どういたしまして, trợ từ へ・で・と, ホーチミン, ダナン), 5 mẫu câu (N へ 行きます／来ます／帰ります; どこ（へ）も 行きません; phương tiện で và あるいて; người と và ひとりで; いつ và 〜月〜日), 38 slide gồm bảng tuần・tháng・năm, bảng tháng, bảng 12 ngày đọc riêng, 4 bảng luyện và 3 hội thoại (chủ nhật đi đâu, khi nào về nước, sinh nhật), 50 câu luyện (36 trắc nghiệm, đáp án chia đều 4 vị trí; 14 điền hiragana).

Cùng ngày có **Tạo bài 6 từ mẫu** (`content/starters/minna-1-06.json`), tự biên soạn theo chủ điểm bài 6: 48 từ vựng (động từ たべます・のみます・すいます・みます・ききます・よみます・かきます・かいます・とります・します・あいます, bữa ăn, đồ ăn thức uống gồm フォー, thư, báo cáo, ảnh, bài tập, thể thao, お花見, cửa hàng, công viên, なに・なにも, いっしょに, ちょっと, いつも・ときどき, それから, ええ, いいですね, わかりました), 5 mẫu câu (N を V ます; なにも V ません; nơi chốn で V ます; いっしょに V ませんか; V ましょう), 37 slide gồm bảng động từ đi với を, bảng đồng ý và từ chối nhẹ, 3 bảng luyện, 1 bảng hỏi đáp và 3 hội thoại (rủ ăn trưa, chủ nhật làm gì, hẹn đi ngắm hoa), 50 câu luyện (36 trắc nghiệm, đáp án chia đều 4 vị trí; 14 điền hiragana).

Cùng ngày có **Tạo bài 7 từ mẫu** (`content/starters/minna-1-07.json`), tự biên soạn theo chủ điểm bài 7: 48 từ vựng (きります, おくります, あげます・もらいます, かします・かります, おしえます・ならいます, でんわを かけます, đồ dùng はし・スプーン・ナイフ・フォーク・はさみ・パソコン・ケータイ・ペン, quà tặng và đồ đạc, ちち・はは／おとうさん・おかあさん, もう・まだ・これから, câu nói khi đến nhà và khi ăn), 5 mẫu câu (công cụ で; 「…」は 〜ごで なんですか; người nhận に + あげます…; người cho に + もらいます…; もう V ました／まだです), 36 slide gồm bảng cho và nhận, bảng câu nói theo tình huống, 3 bảng luyện, 1 bảng hỏi đáp và 3 hội thoại (khen chiếc áo được tặng, đến nhà anh Tanaka, đã gửi báo cáo chưa), 50 câu luyện (36 trắc nghiệm, đáp án chia đều 4 vị trí; 14 điền hiragana).

Cùng ngày có **Tạo bài 8 từ mẫu** (`content/starters/minna-1-08.json`), tự biên soạn theo chủ điểm bài 8: 50 từ vựng (9 tính từ đuôi な, 17 tính từ đuôi い gồm các cặp trái nghĩa, 4 màu, さくら・やま・ふじさん・まち・たべもの・ところ・りょう・せいかつ, どう・どんな, とても・あまり, そして, 〜が, câu nói khi được mời thêm và khi xin phép về, ホイアン), 5 mẫu câu (N は adj です; phủ định じゃ ありません／〜くないです và いい → よくないです; tính từ trước danh từ; どう／どんな N; とても・あまり 〜ない・〜が・そして), 36 slide gồm bảng hai loại tính từ, 4 bảng luyện và 3 hội thoại (cuộc sống ở Nhật, Hội An là thành phố thế nào, xin phép về), 50 câu luyện (36 trắc nghiệm, đáp án chia đều 4 vị trí; 14 điền hiragana).

Cùng ngày có **Tạo bài 9 từ mẫu** (`content/starters/minna-1-09.json`), tự biên soạn theo chủ điểm bài 9: 48 từ vựng (わかります, あります, すき・きらい・じょうず・へた, sở thích: món ăn, đồ uống, thể thao, du lịch, âm nhạc, karaoke, mua sắm, tranh; các loại chữ; いぬ・ねこ; tiền lẻ, vé, thời gian, việc bận, cuộc hẹn, việc làm thêm; vợ chồng mình và của người khác; よく・だいたい・たくさん・すこし・ぜんぜん; どうして, 〜から; câu từ chối khéo), 5 mẫu câu (N が あります／わかります; N が すき・きらい・じょうず・へたです; どんな N が すきですか; mức độ よく…ぜんぜん; 〜から và どうして), 35 slide gồm bảng mức độ hiểu, 3 bảng luyện, 1 bảng hỏi đáp và 3 hội thoại (món ăn yêu thích, được khen giỏi tiếng Nhật, từ chối lời mời đi karaoke), 50 câu luyện (36 trắc nghiệm, đáp án chia đều 4 vị trí; 14 điền hiragana).

Cùng ngày có **Tạo bài 10 từ mẫu** (`content/starters/minna-1-10.json`), tự biên soạn theo chủ điểm bài 10: 48 từ vựng (います・あります, người và con vật, đồ đạc trong nhà, nơi chốn quanh khu phố, hồ và sông, 11 từ chỉ vị trí, いろいろ, 〜や〜など, いちばん, おく, コーナー, ヌクマム, しょうゆ, あのう, どうも すみません), 5 mẫu câu (N が あります／います; N1 に N2 が あります; N2 は N1 に あります; N の うえ／した… và N1 と N2 の あいだ; N1 や N2 など), 37 slide gồm bảng あります hay います, bảng từ chỉ vị trí, 3 bảng luyện, 1 bảng hỏi đáp và 3 hội thoại (tìm nước mắm ở siêu thị, gần đây có ngân hàng không, con mèo ở đâu), 50 câu luyện (36 trắc nghiệm, đáp án chia đều 4 vị trí; 14 điền hiragana). Từ ngày này giáo viên có bài mẫu liên tục từ bài 1 đến bài 13.

Ngày 04/11/2026 có **Tạo bài 14 từ mẫu** (`content/starters/minna-1-14.json`), tự biên soạn theo chủ điểm bài 14: 48 từ vựng (20 động từ, mỗi thẻ có ghi chú nhóm và thể て, ví dụ "nhóm I · まって"; đồ dùng, địa chỉ, bản đồ, câu hỏi và câu trả lời, 〜かた; まっすぐ, ゆっくり, すぐ, あとで, もう すこし; câu mở đầu lời nhờ), 5 mẫu câu (nhóm động từ và thể て; V て ください; V て います; V ましょうか; chỉ đường bằng 〜て ください), 35 slide gồm bảng đổi đuôi nhóm I, bảng nhóm II và III, 4 bảng luyện và 3 hội thoại (trong lớp học, gọi điện hỏi đang làm gì, đi taxi đến bãi biển Mỹ Khê ở Đà Nẵng), 50 câu luyện (36 trắc nghiệm, đáp án chia đều 4 vị trí; 14 điền hiragana, phần lớn là đổi sang thể て).

Cùng ngày có **Tạo bài 15 từ mẫu** (`content/starters/minna-1-15.json`), tự biên soạn theo chủ điểm bài 15: 40 từ vựng (động từ có ghi chú nhóm và thể て: おきます (đặt), つくります, うります, しります, すみます, けっこんします, けんきゅうします…; tài liệu, sản phẩm, nơi chốn như ủy ban thành phố, nha sĩ, bãi đỗ xe; độc thân, con trai, con gái; các mẫu 〜ても いいです, 〜ては いけません, 〜て います), 5 mẫu câu (xin phép và cho phép; cấm; trạng thái kéo dài với しりません; nghề nghiệp và việc lâu dài; nơi ở và nơi đi vào dùng に), 34 slide gồm bảng cách trả lời lời xin phép, bảng trạng thái với phủ định, 4 bảng luyện (gồm đọc biển báo) và 3 hội thoại (xin chụp ảnh ở bảo tàng, hỏi nơi ở và gia đình, xin photo tài liệu ở văn phòng), 50 câu luyện (36 trắc nghiệm, đáp án chia đều 4 vị trí; 14 điền hiragana).

Ngày 13/11/2026 bổ sung **Tạo bài 16 từ mẫu** (`content/starters/minna-1-16.json`): 40 từ, 5 mẫu câu, 34 slide (6 bảng, 3 hội thoại) và 50 câu luyện. Trình tự ngữ pháp theo [đề cương Bài 16 của nhà xuất bản](https://www.3anet.co.jp/np/secure/0-0001-03-240000/0-0001-03-240000-1.pdf): Vて、Vて、〜; Vてから; N1はN2がA; tính từ い → くて; tính từ な/danh từ → で. Câu ví dụ, hội thoại và bài tập do Reng viết mới.

Ngày 16/11/2026 bổ sung **Tạo bài 17 từ mẫu** (`content/starters/minna-1-17.json`): 40 từ (động từ có ghi chú nhóm và thể ない, ví dụ "nhóm I · はらわない"; 5 thẻ có icon), 6 mẫu câu, 37 slide (7 bảng, 3 hội thoại) và 50 câu luyện. Trình tự ngữ pháp theo bài 17: thể ない theo nhóm; Vないで ください; Vなければ なりません; Vなくても いいです; tân ngữ đưa lên làm chủ đề bằng は; N までに. Ba hội thoại ở phòng khám (quầy lễ tân, khám bệnh, lời dặn của bác sĩ) do Reng viết mới và tránh nội dung hội thoại của sách. Một agent soạn, một agent khác soát như giáo viên và sửa 17 chỗ: câu gần giống ví dụ của sách, câu lộ đáp án của câu khác, từ vượt trình độ bài 17 và câu điền thiếu đáp án đúng khác.

Cùng ngày bổ sung **Tạo bài 18 từ mẫu** đến **Tạo bài 25 từ mẫu** (`content/starters/minna-1-18.json` … `minna-1-25.json`), đủ Minna Sơ cấp I (phạm vi N5). Mỗi bài 50 câu luyện (40 câu chọn với đáp án chia đều 10/10/10/10 vị trí, 10 câu điền hiragana) và 3 hội thoại tự viết:

| Bài | Chủ điểm | Từ | Mẫu câu | Slide |
|---|---|---|---|---|
| 18 | Thể từ điển, ことが できます, しゅみは 〜ことです, まえに | 40 | 6 | 37 |
| 19 | Thể た, 〜た ことが あります, 〜たり 〜たり, 〜く／〜に なります | 40 | 5 | 35 |
| 20 | Thể lịch sự và thể thường, hội thoại thân mật, 〜けど | 40 | 6 | 38 |
| 21 | 〜と おもいます, 〜と いいます, 〜でしょう？, N1で N2が あります | 40 | 6 | 36 |
| 22 | Mệnh đề bổ nghĩa cho danh từ, Vる じかん／やくそく／ようじ | 39 | 6 | 37 |
| 23 | 〜とき, Vる と, N を + động từ di chuyển | 32 | 6 | 36 |
| 24 | くれます, 〜て あげます／もらいます／くれます | 40 | 6 | 36 |
| 25 | 〜たら, 〜ても, もし, いくら | 38 | 6 | 37 |

Quy trình mỗi bài:

1. **Soạn:** một agent soạn bài. Trình tự ngữ pháp và phạm vi từ vựng đối chiếu [đề cương Sơ cấp I của nhà xuất bản](https://www.3anet.co.jp/np/secure/0-0001-03-240000/0-0001-03-240000-1.pdf) và các bảng tóm tắt công khai (tuhoconline, jpdb). Từ vựng theo bản 2.
2. **Soát:** một agent khác soát như giáo viên khó tính và sửa 12–23 chỗ mỗi bài. Lỗi chính: câu quá gần ví dụ hoặc hội thoại của sách, câu lộ đáp án của câu khác, lựa chọn sai vẫn đúng ngữ pháp, từ vượt trình độ hoặc từ của bản 1 (bài 23 bỏ 8 từ, còn 32 từ).
3. **Đo slide:** đo slide ở khung 1280×720 (xem [kiểm chứng](testing/teaching-service.md#bài-mẫu-minna-1825--16112026)).

Câu ví dụ, hội thoại và bài tập do Reng viết mới.

Ngày 19/11/2026 bổ sung **Tạo bài 26 từ mẫu** (`content/starters/minna-2-26.json`), bài đầu **Sơ cấp II** (phạm vi N4). Khóa học mới là `minna-2`, cùng danh sách bài mẫu Minna với Sơ cấp I. Bài có 40 từ, 6 mẫu câu, 38 slide (8 bảng, 3 hội thoại) và 50 câu luyện (40 câu chọn chia đều 10/10/10/10, 10 câu điền hiragana). Trình tự ngữ pháp theo bài 26:
- thể thường + んです (だ → な);
- 〜んですか hỏi về điều mình thấy;
- 〜んです giải thích lý do;
- 〜んですが、Vて いただけませんか;
- 〜んですが、từ để hỏi + Vたら いいですか;
- đưa đối tượng lên làm chủ đề bằng は.

Có thêm một slide "Khi nào không dùng んです". Ba hội thoại tự viết (đồng nghiệp hỏi thăm, hỏi thầy nên đọc sách gì, đánh rơi ví ở nhà ga) tránh cảnh hỏi chỗ đổ rác của sách. Quy trình như bài 18–25: soạn, một agent khác soát và sửa 25 chỗ (câu gần 例文 của sách, câu lộ đáp án câu khác, phương án sai vẫn đúng, từ chưa học như ゆうべ), rồi đo slide. Từ vựng theo bản 2. Danh sách công khai tìm được (tuhoconline) là bản 1, nên giáo viên nên đối chiếu 40 từ với sách bản 2 của mình.

Cập nhật 20/11/2026: mẫu bài 26 hiện có 53 mục từ, 6 mục ngữ pháp, 46 slide và 51 câu chấm tự động. Bổ sung từ đối chiếu bản 2, bảng Kanji, từ tham khảo về phân loại rác, đọc thông báo, sắp xếp câu, dịch và nhập vai. [Bảng đối chiếu bài 26](testing/minna-lesson-26-coverage.md) ghi nguồn và các mục còn cần đối chứng.

Ngày 20/11/2026 thêm **Tạo bài 27 từ mẫu** (Sơ cấp II) với 31 mục từ, 6 mục ngữ pháp, 32 slide và 27 câu chấm tự động. Bài luyện thể khả năng, 見えます／聞こえます, できます, しか và は đối chiếu. Có đọc thông báo, hoạt động thuê nhà và bảng Kanji. [Bảng đối chiếu bài 27](testing/minna-lesson-27-coverage.md).

Ngày 20/11/2026 thêm **Tạo bài 28 từ mẫu** (Sơ cấp II) với 46 mục từ, 6 mục ngữ pháp, 35 slide và 27 câu tự chấm. Bài luyện ながら, thói quen, liệt kê lý do, kể kết quả và đọc tin thuê nhà. [Bảng đối chiếu bài 28](testing/minna-lesson-28-coverage.md).

Ngày 23/11/2026 thêm **Tạo bài 29 từ mẫu** với 41 mục từ, 4 mục ngữ pháp, 28 slide và 20 câu tự chấm. Bài luyện mô tả trạng thái và báo đồ bỏ quên. [Bảng đối chiếu bài 29](testing/minna-lesson-29-coverage.md).

Ngày 23/11/2026 thêm **Tạo bài 30 từ mẫu** với 45 mục từ, 7 mục ngữ pháp, 37 slide và 20 câu tự chấm. Bài luyện nói về đồ đã đặt sẵn, việc chuẩn bị và thu dọn. [Bảng đối chiếu bài 30](testing/minna-lesson-30-coverage.md).

Ngày 23/11/2026 thêm **Tạo bài 31 từ mẫu** với 28 mục từ, 6 mục ngữ pháp, 33 slide và 20 câu tự chấm. Bài luyện thể ý chí, dự định và lịch trình. [Bảng đối chiếu bài 31](testing/minna-lesson-31-coverage.md).

Ngày 23/11/2026 thêm **Tạo bài 32 từ mẫu** với 47 mục từ, 3 mục ngữ pháp, 27 slide và 20 câu tự chấm. Bài luyện đưa lời khuyên, phân biệt mức độ dự đoán và đọc dự báo thời tiết. [Bảng đối chiếu bài 32](testing/minna-lesson-32-coverage.md).

Ngày 23/11/2026 thêm **Tạo bài 33 từ mẫu** với 46 mục từ, 6 mục ngữ pháp, 34 slide và 20 câu tự chấm. Bài luyện đọc biển báo, thuật lời và nhờ chuyển lời. [Bảng đối chiếu bài 33](testing/minna-lesson-33-coverage.md).

Ngày 23/11/2026 thêm **Tạo bài 34 từ mẫu** với 34 mục từ, 5 mục ngữ pháp, 30 slide và 20 câu tự chấm. Bài luyện làm theo hướng dẫn, kể thứ tự thao tác và mô tả cách làm. [Bảng đối chiếu bài 34](testing/minna-lesson-34-coverage.md).

Ngày 23/11/2026 thêm **Tạo bài 35 từ mẫu** với 38 mục từ, 5 mục ngữ pháp, 30 slide và 20 câu tự chấm. Bài luyện điều kiện, xin chỉ dẫn và gợi ý. [Bảng đối chiếu bài 35](testing/minna-lesson-35-coverage.md).

Ngày 23/11/2026 thêm **Tạo bài 36 từ mẫu** với 33 mục từ, 4 mục ngữ pháp, 27 slide và 20 câu tự chấm. Bài luyện nói mục tiêu, thay đổi khả năng và thói quen chủ động. [Bảng đối chiếu bài 36](testing/minna-lesson-36-coverage.md).

Ngày 23/11/2026 thêm **Tạo bài 37 từ mẫu** với 47 mục từ, 6 mục ngữ pháp, 34 slide và 20 câu tự chấm. Bài luyện kể việc được hoặc bị tác động và giới thiệu công trình bằng thể bị động. [Bảng đối chiếu bài 37](testing/minna-lesson-37-coverage.md).

Ngày 23/11/2026 thêm **Tạo bài 38 từ mẫu** với 38 mục từ, 5 mục ngữ pháp, 30 slide và 20 câu tự chấm. Bài luyện danh từ hóa bằng の và cách chọn は／が／を. [Bảng đối chiếu bài 38](testing/minna-lesson-38-coverage.md).

Ngày 23/11/2026 thêm **Tạo bài 39 từ mẫu** với 45 mục từ, 5 mục ngữ pháp, 38 slide và 27 câu tự chấm. Bài luyện nói nguyên nhân bằng 〜て, Nで, lý do lịch sự bằng ので và 途中で. [Bảng đối chiếu bài 39](testing/minna-lesson-39-coverage.md).

Ngày 23/11/2026 thêm **Tạo bài 40 từ mẫu** với 45 mục từ, 5 mục ngữ pháp, 37 slide và 27 câu tự chấm. Bài luyện câu hỏi lồng với か／かどうか, Vてみます và danh từ chỉ mức độ 〜さ. [Bảng đối chiếu bài 40](testing/minna-lesson-40-coverage.md).

Ngày 23/11/2026 thêm **Tạo bài 41 từ mẫu** với 48 mục từ, 6 mục ngữ pháp, 41 slide và 27 câu tự chấm. Bài luyện cho nhận theo vai vế với いただきます, くださいます, やります và nhờ lịch sự bằng 〜てくださいませんか. [Bảng đối chiếu bài 41](testing/minna-lesson-41-coverage.md).

Ngày 23/11/2026 thêm **Tạo bài 42 từ mẫu** với 43 mục từ, 5 mục ngữ pháp, 38 slide và 27 câu tự chấm. Bài luyện nói mục đích bằng ために, công dụng và chi phí bằng のに. [Bảng đối chiếu bài 42](testing/minna-lesson-42-coverage.md).

Ngày 23/11/2026 thêm **Tạo bài 43 từ mẫu** với 27 mục từ, 4 mục ngữ pháp, 33 slide và 27 câu tự chấm. Bài luyện そうです theo vẻ bề ngoài, 〜てきます và 〜てくれませんか. [Bảng đối chiếu bài 43](testing/minna-lesson-43-coverage.md).

Ngày 23/11/2026 thêm **Tạo bài 44 từ mẫu** với 38 mục từ, 4 mục ngữ pháp, 34 slide và 27 câu tự chấm. Bài luyện すぎます, 〜やすい／〜にくい, 〜く／〜にします và Nにします. [Bảng đối chiếu bài 44](testing/minna-lesson-44-coverage.md).

Ngày 23/11/2026 thêm **Tạo bài 45 từ mẫu** với 25 mục từ, 3 mục ngữ pháp, 31 slide và 27 câu tự chấm. Bài luyện 場合は và のに trái mong đợi, phân biệt với のに công dụng của bài 42. [Bảng đối chiếu bài 45](testing/minna-lesson-45-coverage.md).

Ngày 23/11/2026 thêm **Tạo bài 46 từ mẫu** với 27 mục từ, 4 mục ngữ pháp, 34 slide và 27 câu tự chấm. Bài luyện ba mốc của ところです, たばかりです và はずです. [Bảng đối chiếu bài 46](testing/minna-lesson-46-coverage.md).

Ngày 23/11/2026 thêm **Tạo bài 47 từ mẫu** với 33 mục từ, 3 mục ngữ pháp, 32 slide và 27 câu tự chấm. Bài luyện そうです nghe nói, ようです và 〜がします. [Bảng đối chiếu bài 47](testing/minna-lesson-47-coverage.md).

Ngày 23/11/2026 thêm **Tạo bài 48 từ mẫu** với 19 mục từ, 5 mục ngữ pháp, 34 slide và 27 câu tự chấm. Bài luyện thể sai khiến và xin phép bằng 〜させていただけませんか. [Bảng đối chiếu bài 48](testing/minna-lesson-48-coverage.md).

Ngày 23/11/2026 thêm **Tạo bài 49 từ mẫu** với 27 mục từ, 4 mục ngữ pháp, 32 slide và 27 câu tự chấm. Bài luyện tôn kính ngữ. [Bảng đối chiếu bài 49](testing/minna-lesson-49-coverage.md).

Ngày 23/11/2026 thêm **Tạo bài 50 từ mẫu** với 35 mục từ, 4 mục ngữ pháp, 34 slide và 27 câu tự chấm. Bài luyện khiêm nhường ngữ và ございます. [Bảng đối chiếu bài 50](testing/minna-lesson-50-coverage.md). Với bài 50, bộ mẫu đã phủ đủ Minna no Nihongo bài 1–50. Bài kính ngữ (49–50) ghi nhãn [người nói → người nghe, nói về ai] trong nghĩa tiếng Việt của mỗi ví dụ ngữ pháp, để giáo viên kiểm tra quan hệ trên–dưới và trong–ngoài.

Slide quiz chỉ nhận câu chọn và câu điền. Câu sắp xếp và câu nối nằm trong bộ câu luyện để giao bài; trên slide, dùng bảng có cột đáp án mẫu. Cột phải của câu nối được editor xáo theo thứ tự cố định (`toMatchQuestion` trong `lib/match-pairs.ts`), nên JSON mẫu phải lưu đúng thứ tự đó.

Mẫu câu hiện chữ lớn trên slide nên giữ ngắn, khoảng 30 đơn vị độ rộng (chữ Nhật tính 2). Phần giải thích như "(năng lực)" hay "(chỉ đường)" đặt ở dòng nghĩa tiếng Việt, nếu không slide sẽ ngắt dòng giữa từ.

Nội dung do Reng tự biên soạn theo chủ điểm bài 11 (đếm 〜つ・〜人・〜台・〜枚・〜回, khoảng thời gian, tần suất, だけ); câu ví dụ, hội thoại và bài luyện là bản viết mới, không chép nguyên văn sách, tranh hay đĩa nghe. Giáo viên duyệt và sửa trước khi xuất bản; học viên dùng sách có bản quyền của mình để đối chiếu. Bài tiếp theo: dùng **Tạo bản sao** từ bài 11 rồi sửa, hoặc soạn mới trong editor. Thêm bài mẫu mới = thêm JSON vào `content/starters/` và đăng ký trong `lib/starter-lessons.ts`; test yêu cầu bài mẫu xuất bản được ngay và đáp án trắc nghiệm không nằm cùng một vị trí (lựa chọn hiển thị đúng thứ tự soạn).

Slide bài Nhật có thêm hai loại: **Hội thoại** (`dialogue`: tiêu đề, tối đa 8 lượt người nói/câu Nhật/nghĩa Việt, mặc định ẩn nghĩa và hiện từng lượt) và **Bảng / luyện thay thế** (`table`: tối đa 6 cột × 12 hàng, dán từ Excel/Google Sheets hoặc gõ các ô cách nhau bằng `|`; bật luyện thay thế để ẩn cột cuối và hiện câu mẫu từng hàng). Trang đọc của học viên hiện hội thoại và bảng; câu mẫu của bảng luyện được gấp trong "Xem câu mẫu".

Hình minh họa (30/10/2026): mỗi từ vựng có ô **Hình** để chọn icon (danh mục nhãn tiếng Việt); chỉ gắn cho từ cụ thể. Slide tiêu đề có ô **Hình mở đầu** cho tranh của bài. Bài mẫu 1, 2, 11 và 12 đã gắn sẵn icon; bài 12 còn có hình mở đầu bốn mùa và hai slide hình ghép từ icon ([hình minh họa](illustrations.md)). Bản bài đã tạo từ mẫu trước đó không tự cập nhật. Từ 02/11/2026 bài tạo từ mẫu cập nhật được từ mẫu mới nhất; từ 11/11/2026 link **so sánh và cập nhật từ mẫu** chỉ hiện ở đầu editor khi bản nháp khác mẫu. Trang `/teach/lessons/[id]/starter` so từng phần (từ vựng, mẫu câu, slide, câu luyện, hình minh họa) với mẫu mới nhất, ghi số mục hai bên và Giống/Khác mẫu. Sau khi xác nhận, nội dung nháp được thay bằng mẫu, còn tên, thứ tự và khóa học giữ nguyên. Chỉnh sửa riêng trong nháp sẽ mất; phiên bản đã xuất bản, lớp và bài đã giao không đổi cho tới khi giáo viên xuất bản lại và chọn phiên bản mới cho lớp. Muốn giữ chỉnh sửa riêng thì chọn hình trong trình soạn thay vì cập nhật. Hướng dẫn tạo ảnh nhân vật và tranh mở đầu bằng AI: [hình minh họa](illustrations.md).

Furigana viết `{漢字|かんじ}` trong dòng tiêu đề Nhật, mẫu câu, giải thích, ví dụ, hội thoại, bảng và ghi chú; nút Nghe/audio đọc phần furigana và bỏ ký hiệu 〜. Từ 05/11/2026, đề, lựa chọn, đoạn văn, mảnh sắp xếp, giải thích và transcript của câu luyện cũng hiện furigana như vậy, ví dụ `{昨日|きのう}、{学校|がっこう}へ{行|い}きました。`, nên học viên chưa đọc được kanji vẫn làm được bài. Không đặt furigana lên chữ đang hỏi cách đọc (câu có tag `kanji`) và không dùng trong đáp án học viên gõ; xuất bản sẽ báo câu cần sửa ([DD](detail-design/phase-3.md#furigana-trong-bài-tập--05112026)). Số trong câu Nhật dùng 0–9 (số toàn góc nhiều chữ số bị giãn). Ô điền hiragana hoàn tất romaji còn dở khi rời ô (`yonin` → よにん); ん giữa từ vẫn gõ `nn` (さんにん: `sannnin`).

**Luyện kanji (30/10/2026):** cột kanji của từ vựng là nguồn luyện chữ Hán. Học viên mở "Luyện kanji" ở trang đọc bài hoặc trang lớp để luyện đọc chữ, nhận mặt chữ và hiểu nghĩa; cách đọc đúng là cột kana giáo viên ghi. Trong trình soạn, mục Câu luyện có nút **Tạo câu kanji cho N từ**: mỗi từ có chữ Hán được thêm một câu điền cách đọc (Hiragana) và một câu chọn mặt chữ, gắn thẻ `kanji`; xem lại, sửa hoặc xóa rồi lưu nháp và xuất bản. Câu này dùng như câu luyện thường khi giao bài và trong bài luyện hằng ngày. Giữ cột kana đúng cách đọc trong bài (ví dụ `〜人` ghi `〜にん`) vì đó là đáp án duy nhất được chấp nhận. Thiết kế: [luyện kanji](basic-design/kanji-practice.md).

## Tổng ôn ngữ pháp N4

Ngày 16/11/2026 có bộ bài mẫu ôn ngữ pháp JLPT N4 theo chủ đề (không theo thứ tự bài Minna 26–50), để người ôn thi tra nhanh khi quên mẫu và so các mẫu dễ nhầm cạnh nhau. Trang Tạo bài mới có mục riêng **Tổng ôn ngữ pháp JLPT N4** (khóa `n4-grammar`):

| Nút | File | Nội dung | Mẫu | Slide |
|---|---|---|---|---|
| Tạo bản đồ ngữ pháp N4 | `n4-grammar-map.json` | Bìa: 8 bài, tra theo dạng đứng trước chỗ trống, tra theo dạng động từ, bảng mẫu của từng bài | 111 | 20 |
| Tạo tổng ôn N4 · 1 | `n4-grammar-1.json` | Nối câu: んです, し, ので, のに, ながら, ないで／ずに／なくて, て (lý do), たり | 12 | 39 |
| Tạo tổng ôn N4 · 2 | `n4-grammar-2.json` | Ý chí, dự định, mục đích, quyết định, thay đổi | 15 | 45 |
| Tạo tổng ôn N4 · 3 | `n4-grammar-3.json` | Thể khả năng, 見える／聞こえる, tự／tha động từ, ている／てある／ておく／てしまう／てみる, ところ, たばかり | 12 | 42 |
| Tạo tổng ôn N4 · 4 | `n4-grammar-4.json` | Điều kiện và thời gian: ば, と, たら, なら, ても, とき, あいだ, までに, なければ | 14 | 44 |
| Tạo tổng ôn N4 · 5 | `n4-grammar-5.json` | Suy đoán và truyền đạt: そう (hai loại), よう, みたい, らしい, はず, かもしれない, でしょう | 14 | 43 |
| Tạo tổng ôn N4 · 6 | `n4-grammar-6.json` | Bị động, sai khiến, sai khiến bị động | 14 | 45 |
| Tạo tổng ôn N4 · 7 | `n4-grammar-7.json` | Cho nhận và kính ngữ | 14 | 44 |
| Tạo tổng ôn N4 · 8 | `n4-grammar-8.json` | Trợ từ, mẫu ngắn, danh từ hóa | 16 | 43 |

- **Cấu trúc bài chủ đề:** không có từ vựng. Mỗi mẫu có slide mẫu câu và slide ví dụ (hiện dần), kèm bảng chia và bảng phân biệt, một hội thoại, slide "Mẹo làm bài" và 40 câu luyện: 32 câu もんだい１ và 8 câu もんだい２ (★, vị trí ★ thay đổi). Đáp án chia đều 10/10/10/10.
- **Mã mẫu:** mã `n4g-<tên>` là duy nhất trong cả bộ. Mỗi câu luyện có thẻ `grammar:<mã>` trỏ tới mẫu nó hỏi. Câu trong ngân hàng hằng ngày dùng cùng thẻ này, nên lời giải dẫn được về đúng mẫu.
- **Bản đồ:** sinh từ 8 bài bằng script (cột Mẫu lấy đúng `pattern`, cột Nghĩa là nghĩa rút gọn). Sửa mẫu ở bài chủ đề thì sinh lại bản đồ; test kiểm tra bản đồ có đủ mọi mẫu.
- **Quy trình:**
  1. Mỗi bài do một agent soạn, đối chiếu phạm vi N4 trên các danh sách công khai (JLPT Sensei, Bunpro, tuhoconline).
  2. Một agent khác soát và sửa 22–45 chỗ mỗi bài: lựa chọn sai mà vẫn đúng ngữ pháp, câu ★ xếp được hai cách, câu gần với sách hoặc với ngân hàng của lớp, ví dụ lộ đáp án câu luyện, số bài Minna ghi sai.
  3. Đo từng slide (xem [kiểm chứng](testing/teaching-service.md#tổng-ôn-ngữ-pháp-n4--16112026)).
- **Gợi ý dùng:** thêm bản đồ và 8 bài vào lớp ôn N4. Trang **Tra ngữ pháp của lớp** và link **Ôn lại mẫu** trong lời giải chỉ hoạt động với các bài lớp đã mở.

## Chủ đề ngữ pháp (trang Tra ngữ pháp)

Từ 26/11/2026 mỗi mẫu câu của bài mẫu nằm trong đúng một chủ đề của `content/grammar-topics.json` (cách xem **Theo chủ đề** ở `/grammar`). Khi thêm hoặc đổi mã mẫu câu trong bài mẫu:

- Thêm khóa `"<mã bài mẫu>:<mã mẫu câu>"` vào một khái niệm của chủ đề hợp với **chức năng** của mẫu (dùng để làm gì), không theo bài.
- Mẫu dạy đúng điểm đã có ở bài khác (1–1, như でしょう ở Minna 32 và Tổng ôn N4 · 5) thì thêm khóa vào khái niệm đó, sau khóa của bài Minna. Mẫu chỉ trùng một phần thì là khái niệm riêng.
- Bảng so sánh của chủ đề (`comparisons`) chỉ ghi điều đúng với mọi mẫu trong dòng; câu ví dụ trong bảng do Reng viết.
- `npm test` báo mẫu chưa có chủ đề, khóa không còn tồn tại hoặc một mẫu nằm ở hai nơi.

## Mẹo học và thi JLPT N4

Ngày 16/11/2026 có thêm mục **Mẹo học và thi JLPT N4** (khóa `n4-tips`) ở trang Tạo bài mới, tách khỏi tổng ôn ngữ pháp. Tổng ôn trả lời câu hỏi "mẫu này là gì", còn bộ mẹo trả lời "học và làm đề thế nào":

| Nút | File | Nội dung | Slide |
|---|---|---|---|
| Tạo mẹo N4 · 1 | `n4-tips-1.json` | Cấu trúc đề, điểm đậu và điểm liệt, gợi ý chia giờ, thứ tự làm bài, không bỏ trống, loại trừ | 28 |
| Tạo mẹo N4 · 2 | `n4-tips-2.json` | Học kanji: tương ứng Hán Việt → 音読み (vần cuối, phụ âm đầu, ngoại lệ), 音／訓, っ, âm đục, bẫy trường âm, chữ giống nhau, bộ thủ | 31 |
| Tạo mẹo N4 · 3 | `n4-tips-3.json` | Từ vựng: cụm từ, diễn đạt lại, cách dùng, katakana, tự／tha động từ, trợ số từ | 27 |
| Tạo mẹo N4 · 4 | `n4-tips-4.json` | Ngữ pháp: nhìn chữ trước chỗ trống và đuôi câu, 4 bước câu ★, 文章の文法 | 27 |
| Tạo mẹo N4 · 5 | `n4-tips-5.json` | Đọc hiểu: đọc câu hỏi trước, chỗ hay có đáp án, bẫy chép chữ, 情報検索 | 28 |
| Tạo mẹo N4 · 6 | `n4-tips-6.json` | Nghe: 4 dạng, bẫy đổi ý, bẫy số, ghi chú, cặp câu 即時応答 | 26 |
| Tạo mẹo N4 · 7 | `n4-tips-7.json` | Lịch ôn 3 tuần đến 06/12 dùng bài hằng ngày, Ôn lại mẫu, thi thử; túi đi thi, đến muộn, điện thoại, phiếu tô | 28 |

- **Cấu trúc:** mỗi bài là slide ghi chú, bảng, hội thoại và 20 câu chọn áp dụng mẹo (đáp án 5/5/5/5). Bài không có từ vựng và mẫu câu.
- **Câu nghe:** câu luyện nghe là lời thoại viết ra (trường `passage`) vì không có audio. Phần nghe thật thì luyện bằng bài hằng ngày và Thi thử JLPT.
- **Số liệu:** lấy từ trang chính thức jlpt.jp:
  - thời gian 25／55／35 phút;
  - điểm đậu 90/180, điểm liệt 38/120 và 19/60;
  - độ dài bài đọc 短文 khoảng 100–200 chữ, 中文 khoảng 450 chữ, 情報検索 khoảng 400 chữ;
  - đề mẫu 2012 và 2018 trong `content/jlpt/official/`.
- **Quy định ngày thi:** theo hướng dẫn dự thi 2026, ví dụ: từ kỳ 7/2026 đến muộn là không được vào thi phần đó; cấm điện thoại và đồng hồ thông minh kể cả giờ nghỉ; bút chì đen HB, B, 2B hoặc No.2. Điều gì tùy điểm thi thì ghi "kiểm tra phiếu dự thi".
- **Mẹo kanji:** mẹo Hán Việt chỉ nêu là xu hướng, có bảng ngoại lệ, ví dụ 研 けん, 有 ゆう, 駅 えき, 立 りつ.
- **Quy trình:**
  1. Mỗi bài do một agent soạn có tra nguồn.
  2. Một agent khác soát và sửa 13–38 chỗ mỗi bài. Lỗi chính: quy tắc sai (v → ば・ま bỏ sót あ行 như 運 うん), quy định thi đã cũ (cho muộn 10 phút), câu có hai đáp án, câu gần đề mẫu chính thức hoặc ngân hàng của lớp.

## Kanji N5/N4 (trang Tự học)

Dữ liệu trang `/jlpt-kanji/n5` và `/jlpt-kanji/n4` nằm trong `content/kanji/n5.json` và `content/kanji/n4.json`. Sửa file rồi deploy; không cần database. Thêm chữ mới thì ghi `radical` là số bộ Khang Hy của chữ (tra `kRSUnicode` trong Unihan); bộ chưa có trong `content/kanji/radicals.json` thì thêm vào đó (tên Hán Việt, nghĩa, dạng biến thể), build báo lỗi nếu thiếu. Nhóm chữ cùng phần âm ở `content/kanji/phonetic-families.json` chỉ nhận chữ có cùng âm On trong thẻ. Luật đầy đủ ở [BD luyện kanji](basic-design/kanji-practice.md#kanji-n5n4-theo-cấp--18112026).

- Viết mẹo nhớ của riêng Reng, tối đa 220 ký tự. Gọi đúng tên bộ có thật trong chữ (bộ nhân đứng 亻, bộ thủy 氵, bộ ngôn 言…) và nối với âm Hán Việt, nghĩa. Không chép mẹo từ sách hoặc trang khác.
- Từ ví dụ chỉ dùng kanji cùng cấp hoặc cấp dưới; phần còn lại viết kana. Thêm chữ mới phải đặt đúng nhóm, theo thứ tự nhóm.
- `lookalikes`: chỉ ghi chữ thật sự trông giống (không ghi chữ chỉ giống nghĩa), tối đa 3. `note` bắt đầu bằng chính chữ đó, kèm âm Hán Việt, nghĩa và một nét phân biệt đúng với mặt chữ Nhật. Trang luyện dùng các chữ này làm phương án sai cho câu chọn mặt chữ.
- Đổi âm Hán Việt hoặc âm On có thể làm đổi tỉ lệ trên trang `/jlpt-kanji/han-viet`; test báo lỗi nếu một quy luật tụt dưới 3/4.
- Không sửa tay `paper`. Sau khi đổi danh sách chữ hoặc đề mẫu, chạy `npm run kanji:paper` rồi `npm run format`.
- Sau khi đổi danh sách chữ, từ vựng hoặc từ vựng bài học, chạy `npm run kanji:readings` để đáp án kanji tiếng Nhật tiếp tục nhận đúng cách đọc kana.
- `npm test` báo lỗi khi từ dùng chữ cấp cao hơn, chữ trùng, chữ có trong đề mẫu bị thiếu khỏi danh sách, hoặc `paper` lệch với đề.

## Từ vựng N4 (trang Tự học)

Dữ liệu trang `/jlpt-vocab/n4` nằm trong `content/vocab/n4.json`. Sửa file rồi deploy, không cần database. Luật ở [BD từ vựng](basic-design/jlpt-vocab.md).

- Viết câu ví dụ như もんだい3: chủ yếu kana, dấu cách giữa các cụm, chỉ dùng kanji N5/N4, từ cần học đặt trong `[[...]]` ở đúng dạng chia.
- `choices` là 3 từ có thật, cùng loại từ và cùng dạng chia, trông hợp lý nhưng sai trong câu đó. Đọc lại câu với từng phương án: chỉ được một phương án đúng.
- `hanViet` chỉ ghi cho từ gốc Hán, chữ thường (kinh nghiệm). Không chắc thì bỏ trống.
- Thêm hoặc bớt từ đề mẫu phải sửa cả `N4_PAPER_WORDS` trong `lib/jlpt-vocab.ts`.

## Từ vựng N3 bổ sung — 09/12/2026

`content/vocab/n3.json` (555 từ, 24 chủ đề) là phần bổ sung cho 16 bài N3, cùng luật với N4 trừ các điểm sau ([BD](basic-design/jlpt-vocab.md#từ-vựng-n3-bổ-sung--09122026)):

- Câu ví dụ viết như đề N3: không dấu cách, kanji N5–N3; chữ ngoài danh sách viết kana, kể cả trong từ cần học (歯みがき).
- Không thêm từ mà bài mẫu nào đã dạy (Minna 1–50, N3 bài 1–16, so cả chữ lẫn cách đọc) hay từ đã có trong `n4.json`; `npm test` báo lỗi. Thêm từ vào một bài N3 thì xóa từ đó khỏi `n3.json`.
- Không ghi `paper` cho đến khi có đề mẫu N3 chính thức.

## Đề Reng N5 theo cấu trúc đề — 19/11/2026

`content/review-banks/n5-jlpt-mock.json` (mã bài `n5-jlpt-mock-bank`, 201 câu) là ngân hàng viết theo dạng đề N5, đủ ghép 3 đề 67 câu không trùng câu ở trang Luyện đề.
- Câu chữ có nhãn `n5` và nhãn dạng.
- Câu nghe lấy từ `listening/n5-viet-listening-mock-40.json` và `n5-viet-listening-mock-41-72.json`. Bộ 41–72 có audio từ 19/11/2026, đăng ký trong `lib/bundled-listening.ts`.

Nạp lên production và đưa vào lớp: `npm run bank:sql -- --file content/review-banks/n5-jlpt-mock.json --language ja-JP --class <mã lớp> --out n5-mock.sql`. Đọc lại, thêm `--commit` rồi chạy SQL. Bài được tạo cho giáo viên của lớp và thêm vào lớp; sau đó mở đề ở trang Luyện đề.

Kiểm tra: `npm run audit:jlpt-bank -- content/review-banks/n5-jlpt-mock.json`, `tests/n5-jlpt-mock-bank.test.ts`.

## Đề Reng N4 chuẩn và nâng cao — 19/11/2026

Hai ngân hàng riêng cho đề thi thử, tách khỏi ngân hàng bài hằng ngày để học viên không gặp trước câu của đề:
- `content/review-banks/n4-jlpt-mock-standard.json`: 2 đề chuẩn.
- `content/review-banks/n4-jlpt-mock-advanced.json`: 2 đề nâng cao.

Mỗi ngân hàng 170 câu. Câu nghe lấy từ `listening/n4-reng-exam-<loại>.json`, audio đi kèm bản web và đăng ký trong `lib/bundled-listening.ts`. Nhãn `reng-exam:<loại>` cho thư viện đặt tên đề.

Nạp vào lớp: `npm run bank:sql -- --file content/review-banks/n4-jlpt-mock-standard.json --language ja-JP --class <mã lớp> --out n4-std.sql`, làm tương tự với `advanced`. Đọc lại, thêm `--commit` rồi chạy.

Kiểm tra: `npm run audit:jlpt-bank -- <file>`, `tests/n4-jlpt-mock-banks.test.ts`. Kiểm chứng ở [báo cáo](testing/n4-reng-exams-2026-11-19.md).

## Bổ sung phạm vi N4 — 27/11/2026

`content/review-banks/n4-coverage.json` (bài `n4-coverage`) có câu cho phần N4 mà ba ngân hàng trên chưa hỏi: từ vựng trong `content/vocab/n4.json`, kanji trong `content/kanji/n4.json` và mẫu ngữ pháp `n4g-*` của các bài Tổng ôn ngữ pháp. Chỉ có câu chữ (もんだい 1–5 phần từ vựng, もんだい 1–2 phần ngữ pháp), không có đoạn văn hay câu nghe.
- Đây là bài để giáo viên giao thêm, không phải nguồn bài hằng ngày. Bài hằng ngày chỉ lấy một số câu cố định cho mỗi dạng, nên không kịp đưa hết câu bổ sung trước kỳ thi.
- Nạp vào lớp: `npm run bank:sql -- --file content/review-banks/n4-coverage.json --language ja-JP --class <mã lớp> --out n4-coverage.sql`. Đọc lại, thêm `--commit` rồi chạy.
- `tests/n4-coverage-bank.test.ts` kiểm tra rằng bốn ngân hàng N4 không trùng mã câu và cùng nhau hỏi đủ mọi từ, kanji và mẫu ngữ pháp N4. Thêm từ, kanji hay mẫu mới vào danh sách thì phải thêm câu hỏi cho nó.
- Cách soạn: người soạn và người rà là hai agent khác nhau, mỗi câu được rà theo cùng tiêu chí với đợt soát 27/11. Kết quả ở [báo cáo](testing/n4-difficulty-coverage-2026-11-27.md).


## Bổ sung phạm vi N5 — 01/12/2026

`content/review-banks/n5-coverage.json` (bài `n5-coverage`, 148 câu) có câu theo dạng đề N5 cho phần mà các ngân hàng N5 khác chưa hỏi. Chỉ có câu chữ, mỗi câu 4 phương án, một đáp án.

| Dạng | Số câu | Phạm vi |
| --- | --- | --- |
| 漢字読み / 表記 | 25 / 25 | 50 chữ Hán N5 chưa có câu nào hỏi cách đọc hay cách viết (mỗi chữ một câu) |
| 文脈規定 / 言い換え | 36 / 10 | từ Minna 1–25, mỗi từ một câu, trải trên 19 bài |
| 文法形式 / ★ | 36 / 16 | điểm ngữ pháp Minna 3–25; câu ★ có ô ★ ở vị trí 1, 2, 3, 4 mỗi vị trí 4 câu |

- Câu có nhãn `n5`, nhãn dạng và nhãn `minna-N` (bài có từ hay mẫu đó). Phương án đúng nằm đều ở bốn vị trí, cả trong từng dạng.
- Chữ Hán trong đề và phương án chỉ lấy từ 105 chữ N5 (`content/kanji/n5.json`); riêng phương án nhiễu của câu 表記 được dùng chữ giống hình ngoài danh sách, như đề thật.
- Đây là bài để giáo viên giao thêm, không phải nguồn bài hằng ngày.
- Nạp vào lớp: `npm run bank:sql -- --file content/review-banks/n5-coverage.json --language ja-JP --class <mã lớp> --out n5-coverage.sql`. Đọc lại, thêm `--commit` rồi chạy.
- `tests/n5-coverage-bank.test.ts` kiểm tra câu giao được và chấm đúng, chỉ dùng chữ Hán N5, không trùng mã câu với ngân hàng N5 khác, và các ngân hàng N5 cùng hỏi đủ 105 chữ Hán N5 (đọc hoặc viết). Thêm chữ Hán vào danh sách thì phải thêm câu hỏi cho nó.
- Cách soạn: ba agent soạn theo ba phần, ba agent khác rà từng câu (đáp án, đáp án thứ hai, chữ Hán và ngữ pháp vượt N5/Minna 1–25, trùng đề chính thức), rồi áp các sửa. Kết quả ở [báo cáo](testing/n5-coverage-2026-12-01.md).

## Kiểm tra và xuất bản local

```bash
npm run lesson:import -- --file content/lessons/lesson-01.json
npm run lesson:import -- --file content/lessons/lesson-01.json --publish local --revision 1
```

Lệnh đầu chỉ validate. Lệnh thứ hai tạo version 2 nếu version hiện tại là 1; revision sai bị từ chối. Local catalog giữ toàn bộ version cũ; đổi draft không làm thay đổi trang đang đọc. URL có version ID giữ được snapshot cũ. Trước xuất bản, xem nội dung dài nhất ở chế độ đọc và slide.

## Audio cho bài học

```bash
npm run audio:plan -- --lessons
npm run audio:generate -- --lessons --local
```

Plan chỉ liệt kê công việc. Generate cần khóa Azure; output ở public/audio/lessons, mapping ở content/lesson-audio-manifest.json. Script cập nhật hash trong draft, kiểm tra draft chưa bị sửa trong khi chạy. Sau khi nghe duyệt, xuất bản version mới; không sửa catalog cũ để chèn audio. Kana vẫn dùng manifest và thư mục audio/kana riêng.

**Production phát audio bài học từ Supabase Storage (từ 27/11/2026).** Bucket công khai `lesson-audio` của project production giữ bản sao của `public/audio/lessons`; Vercel đặt `NEXT_PUBLIC_LESSON_AUDIO_BASE_URL=https://gqawttlaxibdxliaofun.supabase.co/storage/v1/object/public/lesson-audio`. Khi biến này là địa chỉ https, bước build trên Vercel (`npm run build:vercel`, `scripts/drop-hosted-audio.mjs`) bỏ `public/audio/lessons` khỏi bản deploy, nên mỗi bản deploy nhẹ đi khoảng 97 MB (Vercel Hobby giới hạn 10 GB cho mọi bản deploy cộng lại). Máy local, test và E2E vẫn dùng file trong `public/audio/lessons`.

- **Thêm MP3 mới** (sinh audio, cắt bản ghi đề): commit file vào `public/audio/lessons` như cũ, rồi **trước khi đẩy code** chạy `SUPABASE_URL=… SUPABASE_SECRET_KEY=… npm run audio:upload` (chạy khô), thêm `-- --commit` để tải lên. Script bỏ qua file bucket đã có, không ghi đè; thiếu bucket thì tạo (công khai, chỉ nhận `audio/mpeg`, tối đa 5 MB). Từ 11/12/2026, bước build trên Vercel gửi yêu cầu HEAD cho từng MP3 tới bucket trước khi bỏ thư mục; thiếu file nào thì build dừng (exit 1) và in tên file, nên bản deploy cũ vẫn chạy thay vì học viên gặp lỗi 404 ở câu nghe mới. Khi đó chạy `audio:upload -- --commit` rồi deploy lại (Redeploy trên Vercel hoặc push tiếp).
- Khóa secret lấy bằng `npx supabase projects api-keys --project-ref gqawttlaxibdxliaofun --reveal`; không lưu vào repo.

Với R2, dùng --lessons --r2 và R2_LESSON_PUBLIC_BASE_URL; đặt NEXT_PUBLIC_LESSON_AUDIO_BASE_URL cùng base cho web. Thêm --sync-db khi muốn đăng ký metadata trong Supabase. Không đặt secret vào biến NEXT_PUBLIC_ hoặc tên file audio.

Bài soạn trên web nằm trong database, không có file JSON. Sinh audio cho nháp đó (từ vựng, câu ví dụ, transcript câu nghe):

```bash
npm run audio:plan -- --lessons --db --lesson lesson-id
npm run audio:generate -- --lessons --db --sync-db --r2 --lesson lesson-id
```

Bỏ --lesson để xử lý mọi bài chưa lưu trữ. Script ghi hash vào nháp chỉ khi revision chưa đổi trong lúc chạy, rồi giảng viên tải lại editor, nghe thử và xuất bản. Câu nghe không xuất bản được khi chưa có audio. Với Supabase local có thể dùng --local thay --r2; database cloud bắt buộc --r2 để metadata có URL công khai.

## Xuất bản Supabase

Chỉ thực hiện khi đã chỉ định staging, áp dụng migration và chuẩn bị owner teacher. Draft phải isSample=false, đủ audio và các hash đã được đăng ký trong audio_assets.

```bash
npm run lesson:import -- --file path/to/reviewed-lesson.json --publish supabase --revision 0 --owner teacher-user-uuid
```

RPC dùng transaction cho draft/version/pointer, từ chối sai owner/revision. Script không tạo tài khoản, apply migration hoặc deploy. Với Supabase local, `npm run seed:local` xuất bản 5 bài mẫu cho giảng viên mẫu và giữ is_sample=true; script từ chối URL không phải máy local. Đặt LESSON_SOURCE=supabase để web đọc nguồn thật; lỗi cloud hiển thị lỗi, không âm thầm thay bằng bài mẫu.

## Chia sẻ (đã có) và nhập scan (chưa triển khai)

Chia sẻ phiên bản view/copy, thu hồi, sao chép và tạo bản sao bài của mình đã có bản local; bản sao không chia sẻ tiếp được. Chi tiết ở [DD dịch vụ](detail-design/teaching-service.md).

Bài Nhật mẫu/CLI/editor hiện tại giữ nguyên. Dịch vụ mới thêm ngôn ngữ, nguồn/quyền dùng, chia sẻ version view/copy và ảnh/PDF làm nguồn nhập. Bản copy phải có chủ mới, nguồn và quyền media; không mang theo notes hoặc câu test riêng. Không cho chia sẻ lại nếu quyền nguồn không cho phép.

Scan đi qua upload riêng tư → nhận dạng/gợi ý → giáo viên sửa/duyệt → draft chuẩn → xuất bản → giao bài. Cho nhập tay khi nhận dạng kém. Chỉ thêm ảnh vào slide không tạo câu tự chấm. Giáo viên xác nhận quyền dùng scan và đáp án; không đưa ảnh nguyên trang có lời giải tới học sinh. Nhật/Trung phải được duyệt bởi người đủ chuyên môn. Chi tiết theo [BD dịch vụ](basic-design/teaching-service.md).

## Soạn bài theo mẫu

**Trạng thái 29/10/2026:** đã có bản local tại `/teach/lessons/new` (chọn mẫu) và wizard 5 bước ở `/teach/lessons/[id]/edit`: mục tiêu/thông tin, bảng từ (nhập từng dòng hoặc dán Excel, xem trước lỗi từng dòng), mẫu câu và hội thoại, câu luyện (tạo khung chọn nghĩa/viết chữ Hán/viết pinyin từ từ vựng, giáo viên xác nhận đáp án), dựng slide có xem trước thay đổi, xem trước trang học viên và xuất bản. Chưa có: TTS trên web và nghe duyệt audio (nút Nghe dùng giọng Trung của thiết bị nếu có, không dùng giọng Nhật), phần "ôn bài cũ" tự lấy từ bài trước, luyện theo vai riêng và đo thời gian với giáo viên thật. Dùng lại/sao chép bài đã có theo quyền chia sẻ, xem mục Chia sẻ bên trên.


Giáo viên là người soạn và chịu trách nhiệm chuyên môn. Reng cung cấp mẫu bố cục, công cụ nhập và bộ bài minh họa nhỏ do giáo viên tiếng Trung biên soạn/duyệt; không yêu cầu đội vận hành viết toàn bộ giáo trình. Giáo viên có thể dùng mẫu trống, dùng lại bài của mình hoặc sao chép bài đồng nghiệp khi được cấp quyền.

Luồng mặc định: **Chọn mẫu → Nhập nội dung → Dựng slide → Thêm bài tập → Xem trước và giao lớp**. Luôn có đường nhập tay; không cần có tài liệu scan, không cần AI/OCR hoặc tài khoản cloud mới soạn được nội dung cơ bản. Các thao tác lưu/xuất bản/giao lớp vẫn cần backend tài khoản như hiện tại.

### Bước 1 — Chọn mẫu và mục tiêu nhỏ

| Mẫu | Giáo viên cần chuẩn bị | Khung bài được tạo |
|---|---|---|
| Buổi đầu làm quen | Một mục tiêu, vài từ/câu quen thuộc | Mục tiêu → nội dung mới → mẫu hội thoại → luyện tập → việc về nhà |
| Dạy từ mới | Bảng từ và ví dụ | Mục tiêu → ôn bài cũ (tùy chọn) → từ mới → ví dụ → luyện tập → việc về nhà |
| Luyện hội thoại | Tình huống và lượt lời | Mục tiêu → từ/câu cần dùng → hội thoại → luyện theo vai → việc về nhà |
| Ôn tập | Chọn bài/từ/câu đã dạy | Mục tiêu → ôn kiến thức → ví dụ → câu luyện → việc về nhà |

Đề xuất ban đầu 3–5 từ/cụm từ, một mẫu câu và 3–5 câu luyện cho một bài nhập môn nhỏ; giáo viên điều chỉnh, không dùng số lượng này làm giới hạn cứng hay chuẩn sư phạm. Bài đầu không bắt buộc có phần ôn bài cũ. Mẫu chỉ cung cấp cấu trúc; phần nội dung mẫu phải ghi rõ minh họa/chưa duyệt nếu chưa được giáo viên duyệt.

### Bước 2 — Nhập nội dung quen thuộc

Giao diện Việt–Trung dùng cột **Chữ Hán | Pinyin | Nghĩa Việt | Ví dụ (tùy chọn)**. Giáo viên thêm từng dòng hoặc dán bảng Excel/Google Sheets, xem trước và sửa lỗi theo ô/dòng. Các trường bổ sung như pinyin/nghĩa ví dụ và ghi chú riêng nằm trong phần mở rộng. Không bắt nhập JSON, mã slide, tên asset hoặc chọn loại slide ngay từ đầu; mã nội bộ do hệ thống tạo.

Cho lưu nháp khi chưa đủ nội dung. Khi xuất bản, kiểm tra trường bắt buộc theo loại nội dung; ví dụ không có pinyin chỉ là cảnh báo nếu giáo viên chủ động bỏ, không tự sinh rồi coi là đúng. Giữ dấu thanh và giản/phồn theo bài. Audio có trạng thái chưa có/đang tạo/cần nghe duyệt/sẵn sàng; giáo viên không phải chạy CLI. TTS trên web là phần cần làm thêm, không phải khả năng hiện có của editor.

### Bước 3 — Dựng và chỉnh slide

Bấm **Dựng slide từ nội dung**, hệ thống áp dụng bố cục có sẵn, chia nội dung dài thành nhiều slide để đọc rõ. Giáo viên xem trước rồi thêm/bớt/đổi thứ tự; trình soạn chi tiết hiện tại là lựa chọn bổ sung. Nội dung bảng và slide dùng chung tham chiếu, sửa từ không phải sửa lại thủ công mọi slide.

Dựng lại chỉ cập nhật phần do hệ thống tạo sau khi xem danh sách thay đổi. Không tự xóa slide/ghi chú đã sửa tay. Có hủy thao tác khi còn ở bản nháp chưa lưu; khi tải lại lấy bản đã được server xác nhận. Thay mẫu phải cho xem trước và xác nhận thay đổi, không làm mất bài đang soạn.

### Bước 4 — Tạo bài tập có kiểm tra

Giáo viên chọn từ/câu vừa nhập và dạng **Trắc nghiệm** hoặc **Điền từ**, hoặc tự thêm câu **Sắp xếp** và câu có đoạn văn đọc hiểu (xem [mục bên dưới](#câu-sắp-xếp-và-đọc-hiểu-trên-trình-soạn)). Hệ thống điền khung câu hỏi, giáo viên bổ sung lựa chọn, đáp án chấp nhận, điểm và giải thích. Không tự coi tất cả từ còn lại là đáp án nhiễu hợp lệ; các lựa chọn phải được kiểm tra để tránh nhiều đáp án đúng ngoài ý muốn. Nếu chưa đủ dữ liệu thì báo phần cần nhập, không bịa đáp án.

Giáo viên xác nhận từng câu sau khi sửa cuối cùng trước khi dùng trong bài xuất bản. Câu luyện hiện trên slide không được dùng làm câu test bí mật. Giáo viên chọn câu luyện cho bài về nhà practice; test dùng luồng câu riêng và chính sách phản hồi hiện tại. Scan chỉ là một nguồn bổ sung để tạo draft ở bước nhập nội dung/bài tập, vẫn đi qua kiểm tra này.

### Bước 5 — Xem trước, xuất bản và giao lớp

**Lưu nháp** giữ bài đang làm; **Xuất bản** tạo version để dùng dạy; **Giao cho lớp** chọn lớp, version, thời điểm mở, hạn và loại practice/test. Xem trước cả slide lẫn màn hình học sinh; lỗi dẫn về đúng dòng/câu. Lớp và hạn nộp không được tự suy ra từ bài mẫu. Xuất bản không tự mở bài cho mọi lớp hoặc tự gửi email; học liệu mặc định riêng cho lớp được cấp quyền, công khai/chia sẻ là lựa chọn riêng có xác nhận.

Không bắt buộc giao bài nếu giáo viên chỉ muốn trình chiếu. Sửa draft sau xuất bản không đổi bài đang dạy hoặc bài đã giao. Hiển thị “Đã lưu” khi server xác nhận, báo còn thay đổi chưa lưu và xung đột hai tab; không dùng trạng thái xem trước để báo đã xuất bản/giao thành công.

### Dạy từ dễ đến khó và thử nghiệm thực tế

Mỗi bài có mục tiêu làm được gì, đối tượng, kiến thức cần biết trước và thứ tự gợi ý trong khóa. Lộ trình nhập môn minh họa: làm quen âm/thanh điệu cơ bản → chào hỏi → nói tên → hỏi/đáp ngắn → ôn tập. Đây là khung để giáo viên chuyên môn điều chỉnh, không phải giáo trình tiếng Trung đã được thẩm định. Không tự khóa học sinh vì chưa học bài trước trừ khi có thiết kế điều kiện học riêng sau này.

Ví dụ mục tiêu bài nhỏ: “Học sinh chào hỏi và nói tên mình”. Giáo viên chọn vài từ/cụm từ, một mẫu tự giới thiệu, hội thoại ngắn và vài câu luyện; không nhồi toàn bộ kiến thức phát âm vào một buổi. Reng gợi ý thứ tự, giáo viên quyết định độ khó và thời lượng theo lớp.

Thử với một giáo viên tiếng Trung chưa được hướng dẫn editor, một bài nhập môn và một lớp thật trước khi làm nhiều mẫu. Mục tiêu thử nghiệm: từ chọn mẫu đến bản sẵn sàng dạy dưới 30 phút với nội dung giáo viên đã chuẩn bị; đo riêng thời gian chuẩn bị chuyên môn, nhập/sửa/xem trước và các chỗ cần người hỗ trợ. Đây là mục tiêu cần đo, chưa phải kết quả. Ưu tiên mẫu + bảng + dựng slide + practice trước OCR.

## Câu sắp xếp và đọc hiểu trên trình soạn

Từ 03/11/2026 hai dạng này soạn được ngay trên trình soạn tiếng Nhật, trình soạn tiếng Trung và ở câu kiểm tra riêng khi giao bài, không cần sửa JSON.

- **Sắp xếp câu:** bấm **Thêm câu sắp xếp**, ghi các mảnh theo đúng thứ tự câu, mỗi dòng một mảnh. Dòng "Câu đúng" bên dưới cho xem câu ghép lại (tiếng Nhật và tiếng Trung ghép liền, chữ Latin cách nhau một khoảng trắng). Học viên nhận các mảnh đã xáo và bấm theo thứ tự.
  - Từ 2 đến 10 mảnh, mỗi mảnh tối đa 60 ký tự.
  - Không để hai mảnh giống nhau, vì học viên không phân biệt được. Gộp mảnh trùng vào mảnh bên cạnh, ví dụ `わたしの` thay vì `わたし` và `の`.
  - Chỉ có một thứ tự đúng với nghĩa ghi trong đề. Tránh hai cụm đổi chỗ cho nhau mà câu vẫn đúng.
- **Đọc hiểu:** bấm **Thêm đoạn văn đọc hiểu** (trình soạn tiếng Trung: **Thêm đoạn văn cho câu N**), dán đoạn văn, rồi ghi đề chỉ là câu hỏi. Bấm **Thêm câu hỏi cho đoạn văn này** để thêm câu trắc nghiệm mới ngay sau, dùng đúng đoạn văn đó. Các câu cùng đoạn văn được giao liền nhau trong bài hằng ngày. Đoạn văn tối đa 2.000 ký tự; xóa hết chữ để bỏ đoạn văn.
- Câu sắp xếp hiện được trên slide câu luyện của bài tiếng Trung: slide hiện đoạn văn và các mảnh đã xáo, nút "Hiện đáp án" cho câu đúng. Slide của bài tiếng Nhật vẫn chỉ chọn câu trắc nghiệm và điền.
- **Ghép đôi trên trình soạn tiếng Trung** (từ 12/11/2026): bấm **Thêm câu ghép đôi**, gõ cột trái và cột phải, cùng dòng là một cặp (2–8 cặp, mỗi vế tối đa 60 ký tự, trong một cột không có hai mục giống nhau). Dòng "Các cặp đúng" cho xem lại. Slide câu luyện hiện cột trái đánh số và cột phải đánh chữ cái, đã xáo; nút "Hiện đáp án" cho các cặp đúng. Học viên làm như câu ghép đôi tiếng Nhật.
- Sửa câu của ngân hàng ôn trên trình soạn tiếng Nhật giữ nguyên đoạn văn và ngôn ngữ của câu (`zh-exact-v1`). Đổi ô nhập của câu điền sang chữ Hán/pinyin thì câu chấm theo luật tiếng Trung, sang ô tiếng Nhật thì theo luật tiếng Nhật.

## Làm bài nghe

Từ 04/11/2026 có sẵn bộ đề nghe tự biên soạn cho Minna no Nihongo Sơ cấp I, bài 1–15: [content/listening/minna-1-15.json](../content/listening/minna-1-15.json). Mỗi bài 6 câu: 3 câu nghe rồi chọn đáp án, 2 câu nghe rồi gõ một từ, 1 câu chép chính tả. Tổng cộng 90 câu, lời nghe 1.843 ký tự. Mỗi câu có nhãn `(Bài N)` ở đầu đề và tag `listening`, `minna:N`.

Câu nghe chỉ xuất bản được khi có file audio đã duyệt ([06](06-audio.md)): trình soạn chặn xuất bản và báo một dòng "Câu luyện …: N câu nghe chưa có audio". Audio của bộ đề được sinh bằng Azure Speech và **đi kèm bản web** (`public/audio/lessons`), không cần kho R2. Các bước:

1. **Tạo khóa Azure Speech** (người vận hành, một lần):
   - Vào https://portal.azure.com, đăng nhập hoặc tạo tài khoản. Azure cần số điện thoại và thẻ để xác minh; gói Free F0 không tính phí (500.000 ký tự giọng neural mỗi tháng; bộ 90 câu dùng khoảng 1.900 ký tự).
   - **Create a resource** → tìm **Speech** → **Create**. Resource group: tạo mới (ví dụ `reng`); Region: **Southeast Asia**; Name: ví dụ `reng-speech`; Pricing tier: **Free F0** → **Review + create** → **Create**.
   - Mở resource vừa tạo → **Keys and Endpoint** → chép **KEY 1** và **Location/Region** (ví dụ `southeastasia`).
   - Thêm vào `.env.local` ở thư mục dự án: `AZURE_SPEECH_KEY=<KEY 1>` và `AZURE_SPEECH_REGION=southeastasia`. Không dán khóa vào chat, không commit.
2. **Sinh audio và đưa lên cùng bản web:**

   ```bash
   npm run audio:plan -- --listening content/listening/minna-1-15.json        # chạy thử: 90 file, không gọi Azure
   npm run audio:generate -- --local --listening content/listening/minna-1-15.json
   ```

   Chưa có khóa Azure thì tạm dùng Unreal Speech: thêm `UNREAL_SPEECH_API_KEY=<key>` vào `.env.local` và chạy lệnh trên kèm `--voice unreal:Sakura` (giọng Nhật: Haruto, Rina, Yuki, Hana, Sakura). Gói miễn phí của Unreal Speech yêu cầu ghi nguồn có link unrealspeech.com; trang Nguồn dữ liệu và slide hướng dẫn của bộ đề đã ghi. Có khóa Azure thì chạy lại không có `--voice` để thay bằng giọng Azure (mã file mới, file cũ có thể xóa).

   Lệnh ghi 90 file vào `public/audio/lessons/`, ghi mã audio và giọng đã dùng (`audioVoice`) vào bộ đề, và `content/lesson-audio-manifest.json`. Nghe thử vài file, rồi commit cả ba và push. Vercel phục vụ file tại `/audio/lessons/<mã>.mp3`; trên Vercel để trống `NEXT_PUBLIC_LESSON_AUDIO_BASE_URL` (mặc định là `/audio/lessons`).
3. **Nạp bài nháp kèm audio cho giáo viên** (sau khi bản web đã có file). Chạy lại không tạo bài trùng; bài nháp tạo trước khi có audio mà giáo viên chưa lưu lần nào sẽ được cập nhật.

   ```bash
   npm run listening:sql -- --file content/listening/minna-1-15.json --owner <email giáo viên> --out /tmp/listening.sql          # chạy thử (rollback)
   npm run listening:sql -- --file content/listening/minna-1-15.json --owner <email giáo viên> --out /tmp/listening-commit.sql --commit
   npx supabase db query --linked --file /tmp/listening.sql         # xem mã bài và số câu, rồi rollback
   npx supabase db query --linked --file /tmp/listening-commit.sql  # đăng ký 90 audio và tạo bài nháp "Luyện nghe Minna 1–15"
   ```

   SQL dừng lại nếu một câu đã sửa lời nghe sau khi sinh audio, hoặc thiếu file audio.

4. **Giáo viên nghe duyệt**: mở bài ở Giảng dạy → Soạn bài → mục Câu luyện; mỗi câu có trình phát ngay dưới lời nghe, nghe từng câu. Máy đọc sai thì sửa lời nghe trong bộ đề, sinh lại audio rồi làm lại bước 2–3 (hoặc xóa câu đó trên trình soạn). Xong thì Xuất bản.
5. **Đưa vào lớp và giao bài**: Dùng bài trong lớp → Đưa vào lớp; ở Giao bài tập chọn các câu `(Bài N)` của bài vừa học. Khi bài này là nguồn của bài luyện tập hằng ngày, câu nghe vào bài hằng ngày theo tỉ lệ trong bài hoặc theo **Số câu nghe mỗi ngày** của lớp (mục Ngân hàng ôn bên dưới).

Câu nghe giáo viên tự viết trên trình soạn (lưu trong database) vẫn sinh audio bằng `npm run audio:generate -- --r2 --lessons --db --sync-db --lesson <mã bài>`, vì cách này cần kho R2 có địa chỉ công khai.

**Gắn câu nghe vào từng bài (khuyên dùng):** mở bài Minna (ví dụ "Bài 3 – …") ở trình soạn → mục Câu luyện → khung **Câu nghe Minna có sẵn** (tự chọn đúng bài theo tiêu đề) → **Thêm 6 câu nghe** → nghe thử → Lưu nháp → Xuất bản → cập nhật lớp lên phiên bản mới. Câu nghe khi đó thuộc chính bài đó (tag `minna:N`): vào bài hằng ngày theo tỉ lệ, chọn được ở Giao bài tập và hiện ở trang Luyện nghe của bài. Audio đi kèm web và được đăng ký tự động khi xuất bản, không cần chạy SQL. Bài nháp riêng "Luyện nghe Minna 1–15" (`listening:sql`) vẫn dùng được khi muốn giao riêng.

**Một bài luyện tập mỗi ngày:** không cần giao thêm bài nghe. Từ hôm sau khi bài có câu nghe (và lớp đã cập nhật lên phiên bản đó), bài luyện tập hằng ngày tự có câu nghe trong cùng một bài. Trong lúc chờ, học viên tự luyện ở link **Luyện nghe** cạnh Đọc bài trên trang lớp (không tính điểm, không thêm bài tập).

**Giao bài nghe riêng trong ngày (khi cần có điểm):** bài đã giao (kể cả bài luyện tập hằng ngày hôm nay) không sửa được, để điểm học viên đã làm giữ nguyên. Muốn cho học viên nghe ngay thì vào Giao bài: ở Nội dung lớp, nếu bài báo "đã có phiên bản N, lớp chưa dùng" thì bấm **Cập nhật lớp lên phiên bản N**; ở Giao bài tập chọn bài, bấm **Chỉ chọn câu nghe** (tên bài giao tự điền "Luyện nghe – …"), rồi **Xem lại trước khi giao** → **Giao bài cho lớp**. Từ hôm sau, bài luyện tập hằng ngày của bài đó tự có câu nghe.

Viết câu nghe mới (trên trình soạn: **Thêm câu nghe** hoặc **Thêm câu chính tả**):

- Lời nghe ngắn (một đến ba câu). Câu nghe gõ và chính tả là lời một người. Hội thoại thì ghi nhãn người nói ở đầu mỗi lượt (`女：…。男：…。`) và khai báo giọng cho từng nhãn ở `speakerVoices` của bộ đề, ví dụ `{"女": "unreal:Sakura", "男": "unreal:Haruto"}` (Haruto là giọng nam duy nhất của Unreal Speech; Sakura, Rina, Yuki, Hana là giọng nữ). Không có `speakerVoices` thì một giọng đọc cả nhãn ([audio](06-audio.md#hội-thoại-hai-giọng--10112026)).
- Viết bằng kana có cách giữa các cụm như sách (`わたしは がくせいです。`), số viết bằng chữ (`ろくじ`, `せんにひゃくえん`) để máy đọc đúng cách đọc cần học.
- Chỉ dùng từ và mẫu câu của bài đó và các bài trước. Mỗi câu hỏi hỏi đúng một thông tin nghe được; phương án sai phải hợp lý (cùng loại: giờ khác, nơi khác).
- Nghe rồi gõ: hỏi một từ, khai báo mọi cách viết được chấp nhận (kana, kanji, chữ số nếu hợp lý, ví dụ `25さい`, `25歳`).
- Chép chính tả: câu chỉ có hiragana, ô nhập hiragana; đáp án chính là lời nghe. Gợi ý trên ô nhập nhắc trợ từ は, へ, を gõ `ha`, `he`, `wo`.
- Giải thích ghi nghĩa tiếng Việt và điểm ngữ pháp; lời nghe tự hiện sau khi học viên trả lời.

## Ngân hàng ôn cho lớp Nhật và Trung

Ngân hàng ôn là một bài chỉ có câu hỏi (vài slide giới thiệu), làm nguồn cho bài luyện hằng ngày. Cùng một định dạng JSON (`content/review-banks/*.json`, schema bài v1) dùng cho cả hai ngôn ngữ; bài hằng ngày, làm bài, kết quả, sổ lỗi và ôn tập xử lý như nhau.

- **Dạng bài:** `choice`, `fill`, `order` (sắp xếp mảnh), `listen`, `dictation` đều vào được bài hằng ngày; câu nghe luôn có audio vì thiếu audio thì không xuất bản được. Mỗi câu gắn một tag dạng; tag quyết định tỉ lệ trong bài hằng ngày và nhãn phần học viên thấy:

| Tag | Nhãn | Dùng cho |
| --- | --- | --- |
| `kanji` | Kanji | Tiếng Nhật: đọc/chọn cách đọc kanji |
| `hanzi`, `writing` | Chữ Hán | Nhận mặt chữ, chọn cách viết |
| `pinyin` | Pinyin | Tiếng Trung: đọc/viết pinyin có dấu thanh |
| `tones` | Thanh điệu | Tiếng Trung: phân biệt thanh |
| `vocabulary`, `meaning` | Từ vựng, Nghĩa từ | Từ hợp ngữ cảnh, chọn nghĩa |
| `measure-words` | Lượng từ | Tiếng Trung |
| `forms`, `particles` | Biến đổi từ, Trợ từ | Tiếng Nhật |
| `grammar`, `paraphrase`, `sentence-order` | Ngữ pháp, Câu cùng nghĩa, Sắp xếp câu | Cả hai |
| `reading`, `listening` | Đọc hiểu, Nghe | Cả hai |

  Tag tiếng Việt trùng một nhãn (ví dụ "Từ vựng" của trình soạn tiếng Trung, "Ngữ pháp" từ Sheet) cũng hiện như nhãn.
- **Đọc hiểu:** đặt đoạn văn vào `passage`, đề chỉ là câu hỏi. Các câu cùng `passage` được chọn liền nhau, theo thứ tự trong bài.
- **Sắp xếp câu:** `tokens` theo thứ tự đúng và `answer` là danh sách mã mảnh; mỗi mảnh dùng đúng một lần, chỉ có một thứ tự đúng với nghĩa ghi trong đề (tránh hai cụm có thể đổi chỗ mà vẫn đúng). Đặt mã mảnh ngẫu nhiên (`p27`, `p05`…), không theo thứ tự câu.
- **Tiếng Trung:** mỗi câu khai báo `"gradingProfile": "zh-exact-v1"`; ô điền dùng `inputMode` `chinese` hoặc `pinyin` (hoặc `text` khi trả lời bằng tiếng Việt); `vocab` để trống vì từ vựng có chữ Hán/pinyin nằm trong bài soạn bằng trình soạn tiếng Trung (flashcard, luyện chữ Hán lấy từ đó). Bài kiểm thử `tests/review-bank.test.ts` có một ngân hàng Trung mẫu.
- **Tiếng Nhật:** không dùng profile hoặc ô nhập tiếng Trung; đáp án kana/kanji tương đương phải khai báo đủ.
- **Câu nghe mỗi ngày:** mặc định bài hằng ngày lấy câu nghe theo tỉ lệ trong ngân hàng. Giáo viên đổi ở ô **Số câu nghe mỗi ngày** của lớp: `0` bỏ câu nghe, `1–10` lấy tối đa chừng ấy câu nghe trong tổng số câu; ngân hàng thiếu câu nghe thì Reng bù câu thường. Ngân hàng N4/N5 có câu nghe (07/11/2026, bổ sung 10/11/2026): `review-banks/n4-daily-with-listening.json` (390 câu: 80 câu nghe từ `listening/n4-daily.json`, `listening/n4-viet-listening-mock-20.json` và `listening/n4-viet-listening-mock-21-60.json`, 6 câu JLPT tự biên soạn) (từ 13/11/2026 viết lại theo cấu trúc đề, 479 câu, xem [mục dưới](#ngân-hàng-n4-theo-cấu-trúc-đề--13112026)) và `review-banks/n5-daily-with-listening.json` (144 câu: 78 câu nghe từ `listening/n5-daily-1-13.json`, 6 câu JLPT tự biên soạn); test `tests/daily-listening-review-banks.test.ts` kiểm tra số câu, audio và cách chọn câu.
- **Thêm câu nghe vào ngân hàng:** `npm run listening:merge -- --bank <bank.json> --listening <bộ đề nghe.json> --out <bank mới.json>` ghi một file mới có thêm các câu nghe chưa có trong ngân hàng. Lệnh dừng nếu bộ đề thiếu audio hoặc audio không khớp lời nghe, và không sửa hai file nguồn.
- **Đưa lên phiên bản mới:** `npm run bank:sql -- --file <bank.json> --language ja-JP|zh-Hans|zh-Hant [--lesson <mã bài>] --out <file.sql> [--commit]` kiểm tra ngôn ngữ và dạng bài rồi viết transaction; câu nghe lấy từ bộ đề đi kèm web (`lib/bundled-listening.ts`) được đăng ký audio trong cùng transaction. `--lesson` dùng khi bài trên server có mã khác `id` trong file (chi tiết ở [DD](detail-design/teaching-service.md#đa-dạng-dạng-bài-và-đoạn-văn-đọc-hiểu--03112026)). Ngân hàng mới chưa có trên server: thêm `--class <mã lớp>` để tạo bài cho giáo viên của lớp và thêm vào lớp trong cùng transaction, và `--daily-source` để đặt làm nguồn bài hằng ngày (lớp phải đang bật bài hằng ngày). Thiếu `--class` thì bài chưa có bị từ chối như trước.

## Ngân hàng N4 theo cấu trúc đề — 13/11/2026

`review-banks/n4-daily-with-listening.json` (bài `n4-comprehensive-review-bank`, lớp Ôn JLPT N4 – Việt) được viết lại theo đề thật cho lớp chọn **Cách chia câu: Theo cấu trúc đề JLPT N4**, 67 câu mỗi ngày với 10 câu nghe. Ngân hàng có 479 câu, đều là câu trắc nghiệm như đề. Ngày 01/12/2026 thêm 60 câu đọc (15 đọc ngắn, 5 bài đọc trung bình, 5 trang tìm thông tin, 5 bài 文章の文法), thành 539 câu, rồi thêm 9 câu từ vựng còn thiếu so với đề thật, thành 548 câu; trần mỗi bài nâng lên 600 câu, 768 KB ([kiểm chứng](testing/n4-difficulty-2026-12-01.md#bài-đọc-và-ngân-hàng-của-việt-cùng-ngày)).

| もんだい | Tag | Câu | Mỗi ngày | Nguồn |
|---|---|---|---|---|
| 漢字読み | `kanji-reading` | 56 | 7 | Một phần từ câu chọn và câu gõ cũ, còn lại từ mới; mỗi từ đặt trong một câu |
| 表記 | `orthography` | 35 | 5 | Một phần từ câu cũ, còn lại mới |
| 文脈規定 | `contextual` | 56 | 8 | 19 câu cũ, 37 câu mới |
| 言い換え類義 | `paraphrase` | 28 | 4 | 14 câu cũ, 14 câu mới |
| 用法 | `usage` | 28 | 4 | Mới |
| 文法形式の判断 | `grammar-form` | 104 | 13 | Câu chọn cũ, 16 câu trợ từ và câu biến đổi từ chuyển thành câu chọn, cùng một số câu mới; có câu riêng cho Minna 26–28 |
| 文の組み立て | `composition` | 28 | 4 | Một phần từ câu sắp xếp cũ chuyển sang dạng ★, phần lớn là câu mới |
| 文章の文法 | `text-grammar` | 28 | 4 | Mới: 7 đoạn, mỗi đoạn 4 chỗ trống |
| 内容理解（短文） | `short-reading` | 21 | 3 | 6 đoạn cũ viết lại, 15 đoạn mới; mỗi đoạn 100–200 chữ, 1 câu hỏi |
| 内容理解（中文） | `mid-reading` | 21 | 3 | Mới: 7 đoạn khoảng 450–500 chữ, mỗi đoạn 3 câu |
| 情報検索 | `info-search` | 14 | 2 | Mới: 7 tờ thông báo hoặc bảng giá khoảng 400 chữ, mỗi tờ 2 câu |
| Nghe 4 phần | `section:1`–`section:4` | 60 | 3/2/2/3 | 60 câu nghe theo dạng đề đã có; bỏ 20 câu nghe hằng ngày có câu hỏi tiếng Việt |

Quy ước khi thêm câu:

- **Tag:** mỗi câu có `n4`, tag phần thi cũ (`kanji`, `writing`, `vocabulary`, `paraphrase`, `usage`, `grammar`, `sentence-order`, `reading`) và tag もんだい ở bảng trên. Câu nghe giữ `section:N`. Câu không có tag もんだい chỉ được dùng để bù khi một phần thiếu câu.
- **Hình thức:** mỗi phần có một lời dẫn `instruction` (もんだい１…) giống nhau cho mọi câu. Chữ được hỏi gạch chân bằng `[[…]]`; chỗ trống viết `（　　）`, `＿★＿` hoặc `［ 1 ］`. Văn bản viết cách giữa các cụm như sách đề N4. Furigana chỉ đặt trên chữ Hán trên N4, không đặt trên chữ được hỏi.
- **Đáp án:** một đáp án trong bốn lựa chọn, vị trí đáp án chia đều trong từng phần. Giải thích bằng tiếng Việt.
- **Số lượng:** mỗi phần nên có khoảng 7 lần số câu mỗi ngày, để một tuần không lặp. Trang lớp cho biết mỗi phần đủ bao nhiêu ngày.

Nội dung tự biên soạn bằng AI theo phạm vi Minna 1–50, không chép đề chính thức hay sách. Ba agent độc lập đã soát lại đáp án, lựa chọn sai, độ tự nhiên, furigana và giải thích. Giáo viên vẫn nên đọc lại trước khi nạp lên production. `tests/n4-jlpt-bank.test.ts` kiểm tra mỗi câu có một もんだい, đúng dạng trắc nghiệm, vị trí đáp án chia đều, số câu mỗi đoạn văn, và 7 ngày liền mỗi ngày đúng số câu từng もんだい mà không lặp câu.

Nạp lên production: bài trên server có mã `n4-viet-review-bank`, khác `id` trong file, nên phải truyền `--lesson`: `npm run bank:sql -- --file content/review-banks/n4-daily-with-listening.json --language ja-JP --lesson n4-viet-review-bank --out n4.sql`. Đọc lại file, thêm `--commit` rồi chạy. Thiếu `--lesson` thì transaction dừng ở "Lesson … does not exist" và không thay đổi gì. Production còn bài `n4-comprehensive-review-bank-ac4b473b` cùng tên (304 câu, phiên bản cũ), không phải nguồn bài hằng ngày. Sau đó, ở trang lớp, chọn **Theo cấu trúc đề JLPT N4**, **67 câu (đủ đề N4 + 10 câu nghe)** và **10 câu nghe**.

Kiểm tra ngân hàng theo cấu trúc đề (19/11/2026): `npm run audit:jlpt-bank -- content/review-banks/n4-daily-with-listening.json`. Lệnh đếm câu theo dạng, số bài 67 câu trước khi lặp, độ dài đoạn văn, định dạng từng dạng câu, kanji vượt N4 thiếu furigana và định dạng câu nghe. Kanji vượt phạm vi ghi furigana như đề chính thức, trừ câu 漢字読み (viết kana) và phương án 表記. Xem [báo cáo](testing/n4-bank-audit-2026-11-19.md).

## Ngân hàng Minna 1–25 cho lớp đang học theo bài

`review-banks/n5-minna-1-25.json` (bài `n5-minna-review-bank`) là nguồn bài hằng ngày của lớp Tiếng Nhật Minna – Lớp 1 (Nguyên). Trước đó lớp lấy 60 câu mỗi ngày từ "Ngân hàng ôn Minna N5 – Nguyên", nhưng ngân hàng này chỉ có 84 câu thường (118 câu nghe đang tắt), nên ngày nào Nguyên cũng gặp lại phần lớn câu của hôm trước. Ngân hàng cũ giữ nguyên trong lớp cho câu nghe và đề thi thử.

Bản đầu (13/11/2026, file `n5-minna-1-16.json`) phủ bài 1–16. Ngày 18/11/2026 người dùng xác nhận Nguyên thi JLPT N5 ngày 06/12/2026, nên ngân hàng mở rộng ra toàn bộ Sơ cấp I (bài 1–25, phạm vi N5) và vẫn giữ trần 500 câu: bài cũ giữ ít câu hơn, bài 17–25 nhiều câu hơn vì Nguyên chưa ôn các bài này hằng ngày. Ngày 01/12/2026 thêm 10 câu cho 5 từ N5 đề thật hay hỏi mà Minna dạy sau bài 25 (後, 空, 質問, 拭く, 同じ), thành 510 câu.

| Phần | Số câu | Nguồn |
|---|---|---|
| Câu luyện của bài | 376 | Bài mẫu Minna 1–25 đã duyệt: 13 câu mỗi bài 1–10, 14 câu mỗi bài 11–16, 18 câu mỗi bài 17–25. Câu được rải đều theo thứ tự trong bài nên đủ các điểm ngữ pháp, giữ tỉ lệ câu chọn/câu điền/câu kanji, và vị trí đáp án đúng chia đều theo từng bài |
| Ghép từ với nghĩa | 50 | Từ danh sách từ của mỗi bài, 2 câu mỗi bài, 5 cặp mỗi câu, các nghĩa không trùng nhau |
| Sắp xếp câu | 50 | 2 câu mỗi bài; chỉ một thứ tự mảnh đúng |
| Đọc đoạn ngắn | 24 | 12 đoạn, mỗi đoạn 2 câu: 8 đoạn ở bài 4–16 và 4 đoạn mới ở bài 17, 19, 24, 25 |

- **Tag:** mỗi câu có tag bài `minna-N`, câu đọc thêm `reading`. Bài hằng ngày chia câu theo từng bài và từng dạng, nên bài 17–25 chiếm phần lớn hơn.
- **Tạo lên production lần đầu** (đã làm 16/11/2026 cho lớp Tiếng Nhật Minna – Lớp 1):
  ```
  npm run bank:sql -- --file content/review-banks/n5-minna-1-25.json --language ja-JP --class <mã lớp> --daily-source --out n5.sql
  ```
  Lệnh này tạo bài cho giáo viên của lớp, thêm bài vào lớp và đặt làm nguồn bài hằng ngày. Số câu (60), số câu nghe (0) và cách chia của lớp giữ nguyên. Thêm `--commit` vào lệnh rồi chạy file bằng `npx supabase db query --linked --file n5.sql`.
- **Nạp phiên bản mới** (bài đã có trên production): bỏ `--class` và `--daily-source`:
  ```
  npm run bank:sql -- --file content/review-banks/n5-minna-1-25.json --language ja-JP --out n5.sql
  ```
  Đọc lại file (kết thúc bằng ROLLBACK), thêm `--commit` rồi chạy như trên. Lớp dùng phiên bản mới nhất làm nguồn bài hằng ngày nên tự nhận bản mới.
- **Chỉ nạp bài đã học (đang áp dụng):** từ 20/11/2026 production là bản 4 "Ôn Minna 1–17 – Nguyên" (318 câu bài 1–17), vì người dùng chọn không cho câu của bài chưa học vào đề hằng ngày. Không nạp nguyên file 1–25 như lệnh trên, vì làm vậy sẽ đưa lại bài 18–25. Khi lớp học thêm bài: lọc file theo thẻ `minna-N` (giữ N ≤ bài đã học) ra một file tạm, chạy `bank:sql` với file đó, đọc lại phiên bản. File trong repo vẫn giữ đủ bài 1–25. Xem [báo cáo](testing/jlpt-daily-format-2026-11-13.md#ngân-hàng-nguyên-chỉ-lấy-bài-đã-học--20112026).
- **Thêm bài 26 trở đi:** thêm câu của bài đó và bớt câu của các bài cũ để không vượt 500 câu.

## Nguồn đề JLPT và câu tự biên soạn

Đợt 09/11/2026 chuẩn bị nguồn cho đề thi thử N4/N5. Đề thi thật và audio chính thức là tài liệu có bản quyền của bên tổ chức: Reng chỉ lưu link và ghi chú bản quyền, còn câu luyện là câu Reng tự viết theo dạng đề. Ngày 11/11/2026 đã đọc chính sách của jlpt.jp: sách đề chính thức đăng trên trang được dùng làm tài liệu dạy miễn phí khi ghi nguồn, nên bộ 2018 và bộ 2012 đã vào Reng ([mục dưới](#đề-chính-thức-jlpt-公式問題集-2012-và-2018)); file nghe gốc vẫn chỉ đặt link.

| File trong `content/jlpt/` | Nội dung |
|---|---|
| `source-registry.json` | Ba bộ đề mẫu chính thức (2009, 2012, 2018): chỉ link, `importPolicy: metadata-only-until-rights-cleared` |
| `official-audio-manifest.json` | 16 link MP3 nghe hiểu chính thức N4/N5; chưa tải, chưa nghe, chưa có quyền dùng lại |
| `external-source-catalog.json` | 21 nguồn khác ở Việt Nam và nước ngoài (cập nhật 23/11), mỗi nguồn có `verdict`: `usable`, `reference-only` hoặc `do-not-use`, cùng các điều kiện trước khi công bố (`publicationGates`) |
| `source-audit-2026-11-09.json` | Kết quả rà soát ngày 09/11: việc đã kiểm, chỗ bị chặn, bước tiếp theo |
| `source-audit-2026-11-23.json` | Kiểm tra lại nguồn đề N5/N4 trên mạng ngày 23/11: truy vấn, link, trạng thái quyền; chỉ metadata. `lib/jlpt-official.ts` dẫn tới file này |
| `n5-original-question-draft.json`, `n4-original-question-draft.json` | Mỗi cấp 6 câu chọn một đáp án do Reng viết, `status: draft`; `reviewStatus: reviewed` và `reviewedAt` khi đã duyệt (cả hai file duyệt ngày 10/11/2026) |
| `generated/` | Nội dung bài sinh từ hai file trên bằng `npm run jlpt:drafts`; không sửa tay |

Quy trình:

1. **Viết câu** trong file nháp của cấp. Mỗi câu là câu chọn một đáp án (`answer` một chỉ số, `multiple: false`), mã bắt đầu bằng `jlpt-n5-` hoặc `jlpt-n4-`, có giải thích tiếng Việt và đúng một tag phần (`kanji`, `vocabulary`, `grammar`, `particles`, `sentence-order`, `reading`) để câu vào đúng phần của đề thi thử. Schema ở `lib/jlpt-question-draft.ts`.
2. **Chạy `npm run jlpt:drafts`** để kiểm tra và viết lại `generated/`, rồi `npm run check`: test báo lỗi khi file nháp đổi mà chưa sinh lại.
3. **Duyệt trước khi dùng với lớp:** một người đọc được tiếng Nhật kiểm tra câu và đáp án duy nhất, độ khó đúng cấp (chữ Hán được hỏi cách đọc nằm trong danh sách chữ của cấp đó), không trùng câu đã có; chữ Hán trên cấp ở câu không hỏi kanji được thêm furigana `{漢字|かんじ}`. Xong thì đặt `reviewStatus: reviewed` và `reviewedAt` (ngày duyệt), rồi chạy lại bước 2. Ngày 10/11/2026, 12 câu được duyệt theo yêu cầu người dùng; ghi chú từng câu ở [báo cáo](testing/code-review-2026-11-10.md#duyệt-12-câu-jlpt-tự-biên-soạn). Chưa có trường ghi nguồn hay giấy phép cho từng câu (danh sách `questionFields` trong catalog là đề xuất, khác với schema đang kiểm tra).
4. **Đưa vào ngân hàng ôn:** file trong `generated/` chỉ có phần nội dung (`content`), chưa có mã bài, tên và thứ tự, nên `bank:sql` và `lesson:import` chưa nhận trực tiếp. Chép các câu đã duyệt vào ngân hàng ôn của cấp, thêm tag cấp (`n4`, `n5`) rồi nạp như mục trên. Ngày 10/11/2026, 6 câu N4 vào `review-banks/n4-daily-with-listening.json` và 6 câu N5 vào `review-banks/n5-daily-with-listening.json`; ở N5 tag phần đổi sang `文字・語彙`, `文法`, `読解` như các câu khác của ngân hàng đó (đề thi thử hiểu cả hai cách ghi).

Audio chính thức: `npm run audit:jlpt-audio` (cần mạng) chỉ kiểm tra link còn tải được và ghi mã băm, không lưu file. Chỉ dùng audio chính thức khi đã có quyền.

Bộ 20 câu nghe thi thử N4 (`content/listening/n4-viet-listening-mock-20.json`, 09/11/2026) có audio từ 10/11/2026: hội thoại đọc hai giọng (nữ Sakura, nam Haruto; nhân viên cửa hàng Rina), 20 file MP3 trong `public/audio/lessons`, người dùng đã nghe duyệt ngày 10/11/2026. Câu 1 hỏi nhầm người đã được sửa. Từ 10/11/2026 cả 20 câu nằm trong ngân hàng ôn N4 (`review-banks/n4-daily-with-listening.json`), dùng cho bài hằng ngày và đề thi thử sau khi nạp bằng `npm run bank:sql`.

Bộ thứ hai `content/listening/n4-viet-listening-mock-21-60.json` (10/11/2026, 40 câu, người dùng nghe duyệt ngày 11/11/2026) theo tỉ lệ bốn phần của đề thật: 課題理解 11, ポイント理解 10, 発話表現 7, 即時応答 12. Phần 1–2: người dẫn (nhãn `ナレーター`, giọng Yuki) đọc bối cảnh và câu hỏi tiếng Nhật trước hội thoại rồi nhắc lại câu hỏi ở cuối; đề in câu hỏi và bốn lựa chọn tiếng Nhật, vị trí đáp án đúng được rải đều (trừ danh sách có thứ tự tự nhiên như thứ, giờ, số lượng). Phần 3–4: ba câu đáp được đọc trong audio theo dạng `男：１、…２、…３、…`, đề chỉ in 1, 2, 3. Nhân viên, giáo viên, lễ tân dùng giọng Rina. Audio dài 10–45 giây, tổng khoảng 17 phút. Bộ này đã gộp vào ngân hàng N4; từ 11/11/2026 đề thi thử chỉ lấy 60 câu nghe theo dạng đề (nhãn `jlpt:n4`), đủ ba đề không lặp câu nào.

Bộ N5 `content/listening/n5-viet-listening-mock-40.json` (11/11/2026, 40 câu; người dùng duyệt cùng ngày mà không nghe, một agent độc lập soát lời thoại, đáp án và furigana: sửa cách đọc 出す, viết lại 10 lời thoại cho tự nhiên và đúng cấp, rồi sinh lại 10 file audio) theo tỉ lệ đề N5 (7/6/5/6) quy về 40 câu: 課題理解 12, ポイント理解 10, 発話表現 8, 即時応答 10; cách đọc và giọng như bộ N4, giáo viên và nhân viên cửa hàng dùng giọng Rina. Từ và mẫu câu trong Minna 1–25 (có 〜なくても いいです, 〜ないで ください, 〜まえに, thể thường, 〜でしょう), nên có thể đi trước bài Minna học viên đang học. Lời nghe viết cách giữa các cụm như sách N5, mọi chữ Hán có furigana `{漢字|かんじ}` để học viên đọc được và máy đọc đúng âm (số đếm như `{8時半|はちじはん}`, `{4月4日|しがつよっか}`). Bộ này gộp vào ngân hàng N5 (184 câu, 118 câu nghe); đề thi thử N5 chỉ lấy 40 câu này, đủ hai đề không lặp.

## Đề chính thức JLPT (公式問題集 2012 và 2018)

Ngày 11/11/2026 người dùng muốn đề thi thử lấy từ đề JLPT thật, ghi tháng và năm của kỳ thi, không tự bịa. Rà soát nguồn cùng ngày ([báo cáo](testing/jlpt-official-sources-2026-11-11.md)):

- **JLPT không công bố đề theo kỳ.** jlpt.jp đăng miễn phí trọn hai tập sách đề chính thức, 公式問題集 (2012) và 第二集 (2018). Mỗi cấp có PDF đề, đáp án (正答表), script nghe và MP3. Câu hỏi đã ra trong các kỳ thi thật từ 2010, nhưng sách không ghi kỳ nào, nên đề trong Reng không gắn tháng/năm.
- **Đề "tháng/năm" trên mạng là bản chép lại không chính thức.** Ít nhất hai bộ "7/2018" đã kiểm thực ra là bộ 2018 bị gắn nhãn. Điều khoản các trang đó cấm crawl, và thông báo của JLPT ngày 19/01/2024 cảnh báo người dùng đề bị lộ có thể bị hủy kết quả. Reng không dùng các bản này.
- **Quyền dùng:** [chính sách jlpt.jp](https://www.jlpt.jp/policy.html) mục 1(4) cho phép sao chép làm tài liệu dạy tiếng Nhật không thu phí, ghi 「出典　日本語能力試験公式ウェブサイト（https://www.jlpt.jp/）」 gần tài liệu.
  - File nghe N1–N5 có tác phẩm bên thứ ba nên không chép. Reng đọc lại nguyên văn script bằng giọng máy (ghi âm việc đọc văn bản là sao chép văn bản), và trang kết quả đặt link tới bản ghi âm gốc (mục 2: được đặt link, không nhúng).
  - Nếu sau này Reng thu phí tài liệu thì phải xin phép theo mục 1(5).

Files:

| File | Nội dung |
|---|---|
| `content/jlpt/official/n5-2018.json` | Bài "Đề chính thức JLPT N5 (tập 2018)": 91 câu theo thứ tự sách (35 文字・語彙, 32 文法・読解, 24 聴解) |
| `content/jlpt/official/n4-2018.json` | N4: 98 câu (35, 35, 28) |
| `content/jlpt/official/n5-2012.json`, `n4-2012.json` | Bộ 2012: N5 89 câu (33 文字・語彙, 32 文法・読解, 24 聴解), N4 97 câu (34, 35, 28) |
| `content/listening/jlpt-official-n5-2018.json`, `…-n4-2018.json`, `…-n5-2012.json`, `…-n4-2012.json` | Phần nghe làm bộ nghe để sinh audio: người dẫn Yuki, nữ Sakura, nam Haruto; nằm trong `lib/bundled-listening.ts` để đăng ký audio khi nạp |
| `public/images/jlpt/2018/…`, `public/images/jlpt/2012/…` | Hình cắt từ PDF: tranh lựa chọn của câu nghe, bảng/tờ thông tin của câu đọc; ở bộ 2012 thêm ảnh lựa chọn của vài câu viết chữ Hán có chữ "giả" mà bản scan không gõ lại chính xác được |
| `lib/jlpt-official.ts` | Dòng ghi nguồn, trang gốc, link MP3 gốc từng phần nghe, ngày bài mở cho học viên |

Quy ước khi chép (bốn agent chép từ PDF, đối chiếu ảnh từng trang):
- **Văn bản:** chép nguyên văn, giữ dấu cách giữa các cụm như sách. Chữ gạch chân viết `[[…]]`, furigana như sách in `{漢字|かな}`, chỗ trống của câu ★ viết `＿＿＿＿`/`＿★＿`, chỗ trống trong đoạn văn `［ 18 ］`.
- **Tiêu đề và đoạn văn:** tiêu đề もんだい ở `instruction`, đoạn văn dùng chung ở `passage`.
- **Phần nghe:** script có nhãn ナレーター/女/男, mọi chữ Hán có furigana để giọng máy đọc đúng âm. Câu đáp phần 3–4 viết `１、…２、…３、…`.
- **Tag:** `文字・語彙`/`文法`/`読解` và `mondai:N`; câu nghe có `listening`, `jlpt:n5|n4`, `section:N`; mọi câu có `official:jlpt-2018`.
- **Nguồn và đáp án:** `source` ghi nguồn, câu nghe có thêm link MP3 gốc. Đáp án được test so với 正答表 chính thức. Lời giải thích tiếng Việt do Reng viết.

Đưa lên production:

1. Áp migration `20261111042428_jlpt_official_exams` (`npx supabase db push --linked`). Đề thi thử nhận tới 100 câu, và mở ngay khi giao dù bài nguồn chưa mở.
2. Từ 30/11/2026: chủ lớp vào **Luyện đề**, mở **Thêm đề có sẵn của Reng** dưới lớp đó và bấm **Thêm vào thư viện**. (Trước đó: `npm run official:sql -- --file content/jlpt/official/n5-2018.json --owner <email giáo viên> --class "<tên lớp>" --out /tmp/n5-official.sql`, thêm `--commit` để ghi thật.) Việc này tạo bài cho giáo viên (một lần, có ghi nguồn), xuất bản rồi gắn vào lớp. Bài mở cho học viên từ 07/12/2026 (`--opens-at` để đổi), nên học viên chỉ gặp câu hỏi trong đề thi thử.
3. Giáo viên vào **Giao bài → Thi thử JLPT** và chọn bài đề chính thức. Đề lấy đủ mọi câu theo đúng thứ tự trong sách; cấp, số phút và tên đề tự theo bài. Chọn sai cấp thì bị từ chối.

**Bộ 2012** (cùng ngày, người dùng chọn làm gọn để tiết kiệm token): PDF đề là ảnh scan, còn 正答表 và script nghe có lớp chữ. Ba agent đọc ảnh mỗi trang một lần; đáp án được đối chiếu tự động với 正答表; lời nghe khớp script. Số điện thoại trong lời nghe có cách đọc từng chữ số (`{512-7734|ごーいちにーのななななさんよん}`) để giọng máy đọc như đề thật. Mã câu `n5-2012-…`, tag `official:jlpt-2012`.

## Đề JLPT N5 tháng 07/2024 (01/12/2026)

Nguồn: file JSON người dùng gửi, chép từ bản scan 13 trang (trang đề 4–16), gồm phần 言語知識（文字・語彙） và 言語知識（文法）・読解. File gốc ghi đáp án do AI giải; Reng giải lại cả 43 câu, khớp hết. Phần nghe theo file "Script Nghe đề N5 T7-2024" (bản script của Yuuki Bùi, có 正解) người dùng gửi.

- **File:** `content/jlpt/tests/n5-2024-07.json`.
  - Bài `jlpt-n5-2024-07`, "Đề JLPT N5 tháng 07/2024".
  - Mã câu `n5-2024-07-v-01…21`, `n5-2024-07-g-01…22`; tag `official:n5-2024-07`, `jlpt:n5`.
  - Đăng ký ở `lib/jlpt-tests.ts`; thư viện đề xếp sau hai đề chính thức N5 và trước đề Reng N5.
- **Cách chép:**
  - Giữ thứ tự và lời hướng dẫn như đề N5 chính thức 2018.
  - Phần từ vựng viết kana như đề; phần ngữ pháp và đọc hiểu ghi furigana cho mọi chữ Hán như đề N5 thật.
  - Hai bài 作文 của もんだい３ gộp thành một đoạn văn có ［ 14 ］–［ 17 ］.
  - Trang quảng cáo của もんだい６ chuyển thành chữ (file gốc không có ảnh). Ngày tháng không ghi furigana để chữ số không bị giãn.
- **Phần nghe (24 câu, 7/6/5/6):** `content/listening/jlpt-n5-2024-07.json` (có trong `lib/bundled-listening.ts`). Lời thoại theo script, mọi chữ Hán có cách đọc, đọc bằng Unreal Speech như đề chính thức N5 (người dẫn Yuki, nữ Sakura, nam Haruto); lời hướng dẫn chép từ đề N5 2018. Lựa chọn của もんだい３ do người được mũi tên chỉ đọc, của もんだい４ do người đáp đọc.
- **Hình** (`public/images/jlpt/2024-07/n5/`, 856×668 như hình đề N5 2018): script không có tờ đề nên Reng tự dựng 15 hình bằng HTML (chụp bằng Playwright, script ở scratchpad của phiên làm việc). もんだい１, ２ là 4 ô đánh số, vẽ bằng emoji và hình đơn giản theo đúng lời thoại và 正解. もんだい３ là tranh có mũi tên chỉ người nói. Câu chỉ khác nhau bằng chữ (thứ, giá vé, 課) dùng phương án bằng chữ.
- **Thời gian:** 90 phút (文字・語彙 20 + 文法・読解 40 + 聴解 30).
- **Đưa vào lớp:** chạy `npm run audio:upload` (24 file MP3 mới) trước khi đẩy code; sau đó chủ lớp N5 mở trang Luyện đề → **Thêm đề có sẵn của Reng** → Thêm vào thư viện, rồi Mở đề này. Không cần chạy SQL.
- **Kiểm thử:** `tests/jlpt-n5-tests.test.ts` kiểm tra:
  - số câu theo phần (21/22/24);
  - đáp án từng câu (nghe theo 正解 của script);
  - furigana;
  - 90 phút trên bìa bản in;
  - đủ file MP3 và hình.

## Đề JLPT N4 tháng 07/2024 (30/11/2026)

Nguồn: PDF "20240814_Đề N4 T7-2024 Ver 02 [Mark]" (27 trang, bản đánh máy lại kèm tranh scan, watermark nhẹ, không có bảng đáp án) và MP3 "Đề nghe chính thức JLPT N4 7 2024 … with answers" (29 phút). Làm như đề tháng 12/2024 ở dưới.

- **File:** `content/jlpt/tests/n4-2024-07.json` (bài `jlpt-n4-2024-07`, order 140), tag `official:n4-2024-07`; hình ở `public/images/jlpt/2024-07/n4/` (thông báo lớp làm pizza câu 28–29, tranh nghe もんだい１ 2・5・6・7・8 và もんだい３ 1–5). Đủ 85 câu: 28, 29, 28 (8/7/5/8).
- **Bản đánh máy lại:** もんだい４ chỉ có đoạn ⑴ (câu 22) và ⑵ (câu 23–24), nên hướng dẫn không ghi "⑴から⑶". Sửa lỗi gõ rõ ràng: lựa chọn trùng 公通 → 公道 (câu 12), なかの木 → なかの水 (câu 27), thêm trợ từ thiếu (câu 25, 28 từ vựng; ngữ pháp câu 6 パーティーにこなかった), 遅れなって → 遅くなって, 渡しわなくても → 払わなくても, 質がありますか → 質問がありますか, 降りたくなって所 → 降りたくなった所, lựa chọn nghe 今日のゆがた → 今日のゆうがた. Ngoài ra giữ đúng bản in.
- **Bản ghi:** không đọc đáp án. Ngoài tiếng bíp 660 Hz trước mỗi câu còn có tiếng 550 Hz trước câu hỏi đọc lại và ở cuối thời gian đọc lựa chọn của もんだい２; mọi tiếng bíp trong đoạn cắt được tắt tiếng, tiếng chuông điện thoại của もんだい２ 1ばん giữ nguyên. もんだい２ 6ばん trong bản ghi chỉ có khoảng 5 giây đọc lựa chọn.
- **Cắt MP3, lời thoại, đưa lên production:** như đề 12/2024 (28 file MP3 mới, `npm run audio:upload` trước khi đẩy code).

## Đề JLPT N4 tháng 12/2024 (30/11/2026)

Nguồn: PDF "Đề thi N4 T12-2024 Bản hoàn chỉnh" (45 trang scan, có watermark JLPT MOGI, mã trang "24-2-N", không có bảng đáp án) và MP3 "Đề nghe chính thức JLPT N4 12 2024 … có đáp án" (30 phút). Làm như đề tháng 07/2025 ở dưới.

- **File:** `content/jlpt/tests/n4-2024-12.json` (bài `jlpt-n4-2024-12`, "Đề JLPT N4 tháng 12/2024", order 139), tag `official:n4-2024-12`, mọi câu có `jlpt:n4`; hình ở `public/images/jlpt/2024-12/n4/` (tờ quảng cáo câu 28–29, tranh nghe もんだい１ 2–5 và もんだい３ 1–5). Đề đủ 85 câu: 文字・語彙 28, 文法・読解 29, 聴解 28 (8/7/5/8).
- **Chép đề:** ba agent chép ba phần song song từ ảnh 150 dpi, giữ furigana in trên đề (`{漢字|かな}`). Đáp án do Reng tự giải và soát lại từng câu (đề không có đáp án). Hình được làm trắng phần watermark (điểm ảnh sáng hơn ngưỡng thành trắng) rồi cắt sát khung.
- **Đáp án trong bản ghi:** file MP3 không đọc đáp án nào; sau "これで聴解試験を終わります" chỉ có 17 giây im lặng. Bản ghi có tiếng bíp 660 Hz: một tiếng ~2 giây trước mỗi câu, một tiếng 0,5 giây cuối 20 giây đọc lựa chọn của もんだい２. Đoạn cắt bắt đầu ngay sau tiếng bíp trước "Nばん" và tắt tiếng bíp ngắn, nên học viên không nghe tiếng bíp nào.
- **Cắt MP3:** mỗi câu tới 1 giây sau khi khoảng làm bài bắt đầu (khoảng làm bài của bản ghi đã rút ngắn: 8,8/8,8/6,9/4,9 giây). Lời thoại nhận dạng bằng Whisper (large-v3-turbo) rồi sửa tay; もんだい４ ghi người nói Ａ/Ｂ. Lựa chọn 2 của もんだい４ 5ばん nghe là 「でも、歩きたいよ。」 (đáp án sai).
- **Đưa lên production:** chạy `npm run audio:upload` cho 28 file MP3 mới trước khi đẩy code. Sau khi đẩy, chủ lớp bấm **Thêm vào thư viện** ở trang Luyện đề (không cần chạy `official:sql`).

## Đề JLPT N4 tháng 07/2025 (27/11/2026)

Đề do người dùng cung cấp: `exam.json` (câu, đáp án, giải thích), ảnh trang đề và một file MP3 dài 33 phút cho cả phần nghe. Reng nhận nguyên đề, đúng thứ tự, làm một lượt như đề chính thức.

- **File:** `content/jlpt/tests/n4-2025-07.json` (bài `jlpt-n4-2025-07`, "Đề JLPT N4 tháng 07/2025"), hình ở `public/images/jlpt/2025-07/n4/`. Mã câu `n4-2025-07-v-NN`, `-g-NN`, `-l-<もんだい>-<số>`; tag `official:n4-2025-07`, câu nghe thêm `jlpt:n4`, `section:N`. Không có `source`, nên trang làm bài không in dòng nguồn.
- **Phần chữ và đọc (57 câu):** chuyển từ `exam.json` theo quy ước của đề chính thức (gạch chân `[[…]]`, chỗ trống `［ 18 ］`, câu ★ `＿★＿`). Đáp án được soát lại từng câu. Sửa lỗi gõ của bản gốc: 豪族が料理を行って → 家族が料理を作って, お終わりましたか → 終わりましたか, 本 がたおれました → 本が たおれました, hướng dẫn もんだい６ ghi ピザ教室 → お知らせ.
- **Hình:** tờ thông báo câu 24 và tờ quảng cáo câu 28–29 ghép hai ảnh chụp thành một (bỏ đoạn trùng); tranh phần nghe cắt bỏ thanh công cụ, quảng cáo và tiêu đề trang của ảnh chụp màn hình.
- **Phần nghe:** bản ghi âm gốc, cắt mỗi câu một đoạn (từ "Nばん" tới hết câu hỏi đọc lại, bỏ khoảng lặng làm bài). Lời thoại chép từ bản ghi bằng Whisper (large-v3-turbo) rồi sửa tay, có nhãn người nói; đáp án chấm từ lời thoại và tranh.
  - File cắt nằm ở `public/audio/lessons/<mã>.mp3`, mã là 32 ký tự đầu SHA-256 của chính file (`recordedAudioHash`, `lib/recorded-audio.ts`). Cắt lại thì mã đổi, không đè file bài đã xuất bản đang dùng.
  - `lib/bundled-listening.ts` đăng ký các đoạn này với `voice: "recording"`, nên `official:sql` và trang xuất bản nhận audio như bộ nghe có sẵn.
- **Đưa lên production:** từ 30/11/2026 chỉ cần đẩy code (sau `audio:upload`), rồi chủ lớp bấm **Thêm vào thư viện** ở trang Luyện đề. Cách cũ: chạy `npm run official:sql -- --file content/jlpt/tests/n4-2025-07.json --owner <email giáo viên> --class "<tên lớp>" --out n4-2025-07.sql`, kiểm tra bản chạy thử (ROLLBACK), rồi thêm `--commit`. Bài mở cho học viên từ 07/12/2026; chủ lớp mở đề ở **Luyện đề → Thư viện đề** hoặc **Giao bài → Thi thử JLPT**.
- **Kiểm chứng:** `tests/jlpt-recorded-tests.test.ts` (cả hai đề: số câu từng phần, đáp án kể cả phần nghe, thứ tự, hình, file MP3 khớp mã, audio đăng ký dạng bản ghi, tên đề trong Thư viện đề).

## Đề JLPT N4 tháng 12/2025 (27/11/2026)

Làm như đề tháng 07/2025 ở trên, nhưng nguồn là 40 ảnh chụp màn hình trang đề (21 trang) và một file MP3 32 phút.

- **File:** `content/jlpt/tests/n4-2025-12.json` (bài `jlpt-n4-2025-12`, "Đề JLPT N4 tháng 12/2025"), hình ở `public/images/jlpt/2025-12/n4/`, mã câu `n4-2025-12-…`, tag `official:n4-2025-12`. Mọi câu có tag `jlpt:n4`.
- **Chép đề:** bốn agent chép bốn nhóm ảnh song song theo cùng một mẫu JSON; đáp án được soát lại từng câu.
  - Ảnh không chụp cuối trang 1 và đầu trang 2, nên thiếu 文字・語彙 câu 6–10. Đề có 23 câu từ vựng, số câu hiện cho học viên đánh liên tục.
  - Lựa chọn 4 của câu 28 (にる) bị khung chú thích của Scribd che sau "ふゆに"; điền lại thành "ふゆに にて います。".
  - Tờ quảng cáo lớp vẽ (câu 28–29) ghép từ hai ảnh chụp.
- **Phần nghe (28 câu, 8/7/5/8):** file MP3 không có đoạn đọc đáp án; sau "これで聴解試験を終わります" chỉ là 48 giây im lặng, không đưa vào đoạn nào. Mỗi câu cắt từ ngay sau khoảng làm bài của câu trước tới 1 giây sau khi khoảng làm bài của câu đó bắt đầu (khoảng làm bài 12/12/10/8 giây theo もんだい); thời gian đọc 20 giây của もんだい２ được giữ. Lời thoại nhận dạng bằng Whisper rồi sửa tay; もんだい４ ghi người nói là Ａ/Ｂ.
- **Đưa lên production:** như đề tháng 07, với `--file content/jlpt/tests/n4-2025-12.json`.

## Đề JLPT N4 tháng 07/2026 (27/11/2026)

Đề thi thật kỳ tháng 07/2026 (bản chép lại, có logo "2026年7月・日本語能力試験 N4"), người dùng gửi 7 ảnh trang 1–5, 10, 11 và file MP3 "2026年 第1回 聴解" (31 phút, không đọc đáp án). Hai đề sách ở dưới không phải đề này: 7 đáp án người dùng gửi khớp lời giải câu 2–8 phần từ vựng của đề này, không khớp đề sách nào.

- **File:** `content/jlpt/tests/n4-2026-07-exam.json` (bài `jlpt-n4-2026-07-exam`, "Đề JLPT N4 tháng 07/2026"), tag `official:n4-2026-07-exam`; hình `public/images/jlpt/2026-07/n4/exam/`; 21 đoạn MP3 cắt từ bản ghi (`recordedAudioHash`).
- **Có:** 文字・語彙 28 câu, 文法 câu 1–21, 聴解 もんだい１ (8), ３ (5), ４ (8) = 70 câu. **Còn thiếu:** trang 6–9 (読解) và trang lựa chọn của 聴解 もんだい２; khi có thì thêm vào cùng bài (lời thoại もんだい２ đã nhận dạng).
- **Đáp án:** không có bảng đáp án; Reng tự giải phần chữ, phần nghe chấm theo lời thoại và tranh. Lời thoại nhận dạng bằng Whisper rồi sửa tay; もんだい４ ghi người nói Ａ/Ｂ. Hai lựa chọn nghe chưa chắc chữ: もんだい３ 3ばん lựa chọn 2, 4ばん lựa chọn 3 (đều là đáp án sai).
- **Cắt MP3:** khoảng làm bài dò trực tiếp từ độ lớn âm thanh (khung 0,1 giây, gộp đoạn lặng bị tiếng "tách" chia đôi), mỗi câu từ ngay trước "Nばん" tới 1 giây sau khi khoảng làm bài bắt đầu.

## Đề luyện N4 sách tham khảo – Đề 1 (27/11/2026)

Nguồn: PDF "Bộ đề tham khảo JLPT N4 T7 2026" (Đề 1, phần 言語知識 và 読解, kèm bảng đáp án và giải thích). PDF không có trang hay file nghe, nên đề chỉ có 70 câu: 文字・語彙 35, 文法・読解 35.

- **File:** `content/jlpt/tests/n4-2026-07.json` (bài `jlpt-n4-2026-07`, "Đề luyện N4 (sách tham khảo) – Đề 1"; trước đó tên "Đề tham khảo JLPT N4 tháng 07/2026"), hình bảng khóa học và bản đồ của もんだい６ ở `public/images/jlpt/2026-07/n4/g-34.png`. Tag `official:n4-2026-07`, mọi câu có `jlpt:n4`.
- **Chép đề:** chép tay từ ảnh từng trang, bỏ qua trang đáp án và giải thích. Đáp án tự giải rồi so với 正解 trong sách: khớp cả 70 câu; script dựng file dừng lại nếu lệch. Lời giải thích tiếng Việt viết lại ngắn gọn.
- **Sửa so với bản in:** câu 文字・語彙 13 in hai cặp lựa chọn trùng nhau (専問, 専門 mỗi chữ hai lần), nên lựa chọn 2 và 3 dùng chữ 「專」 để bốn lựa chọn khác nhau; đáp án vẫn là 4 「専門」. Câu ngữ pháp 3 in số "A" thay cho "3". Các đoạn của もんだい４ đánh số ⑴–⑷.
- **Thời gian:** đề trọn bộ lấy tổng số phút chính thức của các phần có trong đề (`jlptExamMinutes`): đề này 90 phút (30 + 60) vì sách viết theo cấu trúc đề trước 12/2020 (35 câu mỗi phần), đề loại này đủ ba phần 125 phút; đề theo cấu trúc hiện nay 80 và 115 phút (giờ cũ dùng từ 30/11/2026, trước đó đề này 80 phút). Bìa bản in chỉ ghi các phần có trong đề. Không có phần nghe nên trang kết quả không ước tính điểm trên 180.

## Đề luyện N4 sách tham khảo – Đề 2 (27/11/2026)

Cùng cuốn sách với Đề 1 ở trên: file "BỘ ĐỀ 2" (đề 40 trang: chữ, đọc và tờ đề nghe có tranh, lựa chọn) và "ĐÁP ÁN - BỘ ĐỀ 2" (正解, giải thích, lời thoại nghe CD 34–64). Sách không kèm file nghe.

- **Không phải đề chính thức:** cả Đề 1 và Đề 2 là đề tham khảo của sách. File mp3 "Đề nghe N4 7/2026 chính thức" (2026年 第1回) mà người dùng gửi không khớp lời thoại hay đáp án nghe của Đề 1, Đề 2, và không có tờ đề đi kèm, nên chưa dùng.
- **File:** `content/jlpt/tests/n4-2026-07-2.json` (bài `jlpt-n4-2026-07-2`, 98 câu: 35 + 35 + 28), tag `official:n4-2026-07-2`; bộ nghe `content/listening/jlpt-n4-2026-07-2.json` (có trong `lib/bundled-listening.ts`); hình `public/images/jlpt/2026-07/n4/de2-*.png`.
- **Chép đề:** bốn agent chép bốn phần song song (chữ, đọc, lời thoại, tờ đề nghe). Đáp án tự giải khớp 正解 của sách cả 98 câu; script dựng file dừng nếu lệch.
- **Phần nghe:** lời thoại của sách, mọi chữ Hán có cách đọc, đọc bằng Unreal Speech như đề chính thức 2012/2018 (người dẫn Yuki, nữ Sakura, nam Haruto). Lựa chọn của もんだい３ do người được mũi tên chỉ đọc, của もんだい４ do người đáp đọc. もんだい１ 5ばん in tờ tiền quá mờ nên dùng lựa chọn bằng chữ (一万円札 ３枚…); tranh 8ばん được làm đậm.
- **Đưa lên production:** `npm run audio:upload` (28 file mới) trước khi đẩy code; sau đó chủ lớp bấm **Thêm vào thư viện** ở trang Luyện đề.

## Đề Reng N3 chuẩn — 09/12/2026

`content/review-banks/n3-jlpt-mock-standard.json` (mã bài `n3-jlpt-mock-standard`, 204 câu) là ngân hàng cho hai đề N3 đủ cấu trúc đề thật (102 câu, 140 phút mỗi đề): 70 câu chữ và từ vựng, 46 câu ngữ pháp, 32 câu đọc hiểu, 56 câu nghe.
- Câu nghe lấy từ `listening/n3-reng-exam-standard.json` (audio Unreal Speech, cùng giọng bộ nghe bài tuần), đăng ký trong `lib/bundled-listening.ts`.
- Mã câu `n3-rx-std-<dạng>-NN`: nửa đầu mỗi dạng thuộc đề 1, nửa sau đề 2; câu nghe 01–28 đề 1, 29–56 đề 2. Không trùng câu nào với 16 bài tuần, vì lớp N3 luyện hằng ngày từ câu của bài tuần.
- Hai đề cố định `reng-n3-1`, `reng-n3-2` trong `content/jlpt/reng-exam-sets.json`. Bản in đề N3 ghi tiêu đề phần là 問題 như đề N3 thật; N5, N4 giữ もんだい.
- Soạn: 5 agent (từ vựng, ngữ pháp, đọc hiểu, nghe đề 1, nghe đề 2), mỗi phần một agent khác soát.
- Đưa vào lớp: `npm run audio:upload` trước khi đẩy code, rồi `npm run bank:sql -- --file content/review-banks/n3-jlpt-mock-standard.json --language ja-JP --class <mã lớp> --out n3-std.sql` (đọc lại, thêm `--commit`). Từ 30/12/2026 lệnh này mới nhận file: ngân hàng trước đó chưa có slide nào. `tests/review-bank.test.ts` chạy cùng các bước kiểm tra của lệnh trên các ngân hàng trong repo, để lỗi kiểu này lộ ra trước khi nạp.
- Kiểm tra: `tests/n3-jlpt-mock-bank.test.ts`, `tests/jlpt-exam-sets.test.ts`. `npm run audit:jlpt-bank` viết cho N4: với N3 nó báo nhầm chữ kanji N3 không furigana, lời dẫn 問題 và 7 câu nghe dùng chung lời hỏi chuẩn.

## Ngân hàng bài hằng ngày N3, bài 1–5 — 31/12/2026

`content/review-banks/n3-daily-units-1-5.json` (mã bài `n3-daily-units-1-5`, 549 câu) là nguồn bài hằng ngày của lớp N3 trong năm tuần đầu: 249 câu của bài tuần 1–5, chép nguyên (22 câu nghe), và 300 câu mới, mỗi bài 60 câu.
- **Câu mới** có mã `n3-d-uNN-<dạng>-MM`. Mỗi bài: 漢字読み 10, 表記 8, 文脈規定 10, 言い換え 5, 用法 5, 文法形式 10 (đủ tám mẫu của bài), ★ 5, 文章の文法 3, đọc ngắn 2, đọc vừa 2. Chưa có câu nghe mới.
- **Cách chọn câu:** Reng chỉ lấy câu của bài tuần đã mở và lớp đã học tới, ưu tiên câu chưa gặp. Với 20 câu mỗi ngày, mỗi tuần có 60–110 câu mới; phần còn lại là câu cũ quay lại.
- **Sửa một câu của bài tuần 1–5** thì sửa cả bản chép trong ngân hàng; `tests/n3-daily-bank.test.ts` báo lỗi khi hai bản khác nhau.
- **Giới hạn:** một bài chứa tối đa 600 câu, nên bài 6 trở đi cần ngân hàng mới. Bài 6 mở ngày 15/02/2027: tới lúc đó phải có ngân hàng mới, hoặc chuyển ô Lấy câu từ về Tự động, nếu không bài hằng ngày vẫn chỉ có câu bài 1–5.
- **Đưa vào lớp:** `npm run bank:sql -- --file content/review-banks/n3-daily-units-1-5.json --language ja-JP --class <mã lớp> --daily-source --out n3-daily.sql` cho từng lớp (đọc lại, thêm `--commit`).
- **Soạn và soát:** mỗi bài một agent soạn, một agent khác giải bản không có đáp án rồi mới soát ([kết quả](testing/n3-daily-bank-2026-12-31.md)).

## Khoá tiếng Trung HSK 1 — 31/12/2026

`content/starters/hsk1-01.json` … `hsk1-15.json` (schema v2, [BD](basic-design/hsk1-course.md)) và `content/vocab/hsk1.json` (300 từ của trang `/hsk-vocab/1`, thêm âm Hán Việt). Quy tắc khi sửa:
- **Từ vựng:** mỗi từ của danh sách HSK 1 được dạy đúng một bài. Sửa từ, pinyin, nghĩa hay ví dụ thì sửa ở cả bài và `hsk1.json`.
- **Câu chỉ dùng từ đã học** tới bài đó, cộng 越南, 河内, 北京, 王明, 李月, 阮兰, 阮南.
- **Pinyin** ghi theo cách đọc trong câu: 不 và 一 đổi thanh (bú shì, yí gè), 上 và 里 đứng sau danh từ đọc nhẹ (zhuōzi shang, fángjiān li); 下 giữ thanh 4. Danh sách từ vẫn ghi thanh gốc.
- **Tên người:** 王老师 là thầy Vương, 李老师 là cô Lý.
- **Câu luyện:** 40 câu mỗi bài, tag `hsk1-NN` và `hsk:<dạng>`. Câu gõ pinyin phải liệt kê mọi cách gõ chấp nhận (có và không dấu cách), vì `zh-exact-v1` so từng ký tự.
- **Phương án nhiễu** phải sai cả trong khẩu ngữ, không chỉ sai so với nghĩa tiếng Việt cho sẵn.
- **Kiểm tra:** `tests/hsk1-course.test.ts`. Mỗi bài cần một người soạn và một người khác giải bản không có đáp án ([kết quả](testing/hsk1-course-2026-12-31.md)).
- **Bài đã tạo trong lớp không tự đổi** theo bài mẫu; muốn lấy bản mới thì tạo lại bài.

## Đề thi thử Reng cố định và bản in (23/11/2026)

Mỗi cấp có 3 đề in được ([BD](basic-design/exam-center.md#bộ-đề-có-bản-in--23112026)): hai đề chính thức ở trên và một đề thi thử Reng cố định, khai báo trong `content/jlpt/reng-exam-sets.json`.

- **Chọn câu:** với mỗi dạng của `jlptTestParts`, lấy câu theo thứ tự ngân hàng, bỏ câu có trong ngân hàng ôn hằng ngày của lớp (N5: `n5-daily-with-listening.json`, `n5-minna-1-25.json`; N4: `n4-daily-with-listening.json`), lấy trọn nhóm câu của một đoạn văn. Danh sách mã câu được ghi cứng: sửa ngân hàng sau này không đổi đề.
  - N5 số 1 (`reng-n5-1`): 67 câu từ `n5-jlpt-mock.json`; phần nghe từ `n5-mock-41`–`70`.
  - N4 số 1 (`reng-n4-1`): 85 câu từ `n4-jlpt-mock-standard.json`.
  - N3 số 1, số 2 (`reng-n3-1`, `reng-n3-2`): mỗi đề 102 câu từ `n3-jlpt-mock-standard.json`, đáp án 28/27/27/20 và 28/27/25/22 (13 câu nghe chỉ có ba lựa chọn).
  - Đáp án rải đều: N5 14/14/12/16 ở câu bốn phương án; N4 19/18/17/18.
- **Thêm đề mới:** thêm một mục vào file (mã `reng-n5-2`…, tên "Đề thi thử Reng N5 số 2"), chọn câu chưa dùng ở đề trước. `tests/jlpt-exam-sets.test.ts` kiểm tra cấu trúc, trùng câu, đoạn văn, câu ngân hàng hằng ngày và phân bố đáp án.
- **Rà ngày 23/11/2026** bằng agent không viết đề, mỗi cấp một agent. Đã sửa trong ngân hàng (và bộ nghe nguồn):
  - N5: bốn câu lộ đáp án câu khác (hướng dẫn もんだい６ in 右, câu 02 in 大きい, câu ★ 03 trùng thứ tự với bài đọc, câu ★ 04 kết thúc bằng mẫu だれですか); đoạn văn câu 35–38 và 41–42 gợi ý câu ngữ pháp; bỏ furigana 8時半 ở phương án nghe 53; lời thoại nghe 45, 46 (sinh lại MP3).
  - N4: phương án nhiễu đúng nghĩa đen ở mid-reading-02; vị trí đáp án nghe phần 3–4 xoay vòng 2,3,1 nên đổi thứ tự lời đáp ở l-19, l-22, l-27; bỏ từ trên N4 (家賃, 営業所, 画面, 充電); câu thông báo lộ mẫu 〜そうな; dòng "パスポートなどの カード" (sinh lại MP3 l-12, l-19, l-22, l-27).
  - Audio mới tạo bằng Unreal Speech, cùng giọng với bộ cũ (Yuki, Sakura, Haruto, Rina). File cũ được giữ vì bản ngân hàng N5 đang chạy trên production vẫn dùng.
- **Đưa lên production:** ngân hàng N5 (`n5-jlpt-mock-bank`) đã gắn vào lớp Minna từ 20/11; nạp bản đã sửa bằng `npm run bank:sql -- --file content/review-banks/n5-jlpt-mock.json --language ja-JP --out n5.sql` (thêm `--commit` để ghi thật). Ngân hàng N4 chuẩn chưa có trên production: thêm `--class <mã lớp>` để tạo bài cho giáo viên của lớp và gắn vào lớp. Sau đó chủ lớp mở đề ở Thư viện đề.

## Quản lý và nâng cấp bài cho lớp Nhật–Trung

Ở `/teach`, lọc theo tên, ngôn ngữ bản soạn và trạng thái xuất bản. Dùng nhãn ngôn ngữ ở lớp và từng phiên bản khi Giao bài để tránh chọn nhầm bài Nhật/Trung hoặc giản/phồn. Bộ lọc không tự dịch bài, không gộp hai cách viết, không thay đổi nội dung lớp đang học.

| Nội dung cần duyệt | Bài tiếng Nhật | Bài tiếng Trung |
|---|---|---|
| Mục tiêu bài | Một mẫu câu/chủ điểm vừa sức, theo trình tự Minna ở pilot; ví dụ tự biên soạn | Một tình huống/mục tiêu giao tiếp, chọn giản thể hoặc phồn thể trước khi nhập |
| Từ vựng và cách đọc | Kana, kanji/furigana và nghĩa Việt nhất quán | Chữ Hán, pinyin có dấu thanh và nghĩa Việt; kiểm tra dấu cách pinyin |
| Slide | Ví dụ, hội thoại, bảng/luyện thay thế; kiểm tra nội dung dài | Dựng từ bảng từ/mẫu câu/hội thoại, xem lại bố cục trước xuất bản |
| Câu luyện | Công khai, đáp án kana/kanji phải khai báo đủ dạng được chấp nhận | Công khai, duyệt đáp án từng câu; giản/phồn và pinyin theo `zh-exact-v1` |
| Câu kiểm tra | Soạn riêng khi giao bài, mặc định Hiragana, chọn kanji/kana phù hợp mục tiêu | Soạn riêng khi giao bài, mặc định chữ Hán, chọn pinyin nếu kiểm tra cách đọc |
| Âm thanh | Nghe duyệt phát âm và furigana trên thiết bị dạy/học | Đúng giọng Trung, không fallback Nhật; nút giọng thiết bị không phải file đã duyệt |

Nâng cấp một bài đã dùng: sửa bản nháp → duyệt nội dung/đáp án → xuất bản phiên bản mới → xem lại phiên bản đó → chọn lại phiên bản trong lớp nếu muốn áp dụng → giao bài mới khi cần. Bài giao và điểm cũ giữ snapshot lúc giao. Không tái dùng ID từ/câu cũ cho ý nghĩa khác, không sửa bản đã giao để đổi điểm lịch sử. “Đã có bản xuất bản” chỉ báo bài từng xuất bản, không khẳng định nháp mới đã được duyệt.

CSV/Excel tại `/teach/import-csv` là công cụ Nhật; bài Trung dán bảng trong bước Từ vựng của wizard. Không nhập pinyin vào cột romaji của bài Nhật. Trước khi dạy thật, giáo viên chuyên môn cần duyệt bài Nhật/Trung, cách đọc, độ khó, đáp án và nguồn sử dụng; test kỹ thuật không chứng nhận chất lượng giáo trình.
