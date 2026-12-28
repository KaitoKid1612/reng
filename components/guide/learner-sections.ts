import {
  Award,
  BookOpen,
  CalendarClock,
  House,
  KeyRound,
  Keyboard,
  Languages,
  PencilLine,
  RotateCcw,
  UserCog,
} from "lucide-react";

import type { GuideSection } from "@/components/guide/guide-section-card";

export const LEARNER_SECTIONS: readonly GuideSection[] = [
  {
    id: "learner-join",
    title: "Tạo tài khoản và vào lớp",
    Icon: KeyRound,
    isSequence: true,
    topics: [
      {
        title: "Mở link mời của giáo viên",
        text: "Mã lớp được điền sẵn. Chỉ có mã thì mở trang **Vào lớp** và nhập mã.",
      },
      {
        title: "Tạo tài khoản (lần đầu)",
        points: [
          "Bấm **Tạo tài khoản học viên**, nhập họ tên, email và mật khẩu.",
          "Nếu Reng báo đã gửi thư xác nhận, mở thư và bấm liên kết. Không thấy thư thì xem mục Spam.",
        ],
      },
      {
        title: "Bấm Vào lớp",
        text: "Sau khi tạo tài khoản, bạn quay lại trang này với mã đã nhập; bấm **Vào lớp** một lần nữa.",
      },
    ],
  },
  {
    id: "learner-home",
    title: "Trang chủ mỗi ngày",
    Icon: House,
    topics: [
      {
        title: "Hôm nay học gì",
        points: [
          "Gom buổi học, bài làm dở, bài đến hạn, bài mới mở và thẻ cần ôn.",
          "Bấm nút ở từng dòng để làm ngay; xong việc nào, việc đó rời danh sách.",
          "Bài mới mở rời danh sách khi bạn bấm **Đánh dấu đã đọc xong** ở cuối bài.",
        ],
      },
      {
        title: "Mục tiêu hôm nay",
        points: [
          "Chọn 10, 20, 40 hoặc 60 câu mỗi ngày.",
          "Tính cả câu trong bài đã nộp, thẻ đã ôn và câu tự luyện.",
          "Lưu trên trình duyệt đang dùng; giáo viên không thấy.",
        ],
      },
      {
        title: "Thẻ chuyên cần",
        text: "Ngày nào ôn một thẻ hoặc nộp một bài, ngày đó được đóng dấu hoa đỏ.",
      },
      {
        title: "Chữ hôm nay (lớp tiếng Nhật)",
        text: "Mỗi ngày một chữ Hán N5, N4 hoặc N3. Bấm vào chữ để xem lại thứ tự nét.",
      },
    ],
  },
  {
    id: "learner-study",
    title: "Học bài",
    Icon: BookOpen,
    topics: [
      {
        title: "Đọc bài",
        points: [
          "Vào **Lớp của tôi** → chọn lớp → **Đọc bài**.",
          "Từ vựng có nút **Nghe**, mẫu câu có furigana.",
          "Ở bảng luyện tập, bấm **Xem câu mẫu** để tự kiểm tra.",
          "Mở lại slide là vào đúng slide bạn xem lần trước.",
        ],
      },
      {
        title: "Vào buổi học online",
        text: "Trang lớp hiện buổi học tới. Đến giờ, bấm **Vào Google Meet**.",
      },
      {
        title: "Luyện từ của bài",
        points: [
          "Cuối bài có **Flashcard từ vựng**, **Luyện nghe** và **Luyện kanji** (lớp tiếng Trung: **Luyện chữ Hán**).",
          "Ở flashcard, chấm **Quên**, **Khó**, **Nhớ** hoặc **Dễ** để Reng hẹn ngày ôn lại.",
        ],
      },
      {
        title: "Rời lớp",
        points: [
          "Bấm **Rời lớp** ở cuối trang lớp. Kết quả đã nộp vẫn được giữ.",
          "Muốn học lại, nhập mã lớp giáo viên gửi.",
        ],
      },
    ],
  },
  {
    id: "learner-practice",
    title: "Làm bài tập",
    Icon: PencilLine,
    topics: [
      {
        title: "Bắt đầu",
        points: [
          "Ở **Lớp của tôi**, bấm **Làm bài** cạnh bài, rồi **Bắt đầu làm bài**.",
          "Bài tự lưu trong lúc làm. Quay lại thì bấm **Làm tiếp**.",
        ],
      },
      {
        title: "Kiểm tra từng câu (bài luyện tập)",
        points: [
          "Bấm **Kiểm tra câu này** hoặc phím Enter; Enter lần nữa để sang câu sau.",
          "Trả lời xong có tiếng báo ngắn; bấm nút loa để tắt.",
        ],
      },
      {
        title: "Chuyển câu",
        points: [
          "**Câu trước**, **Câu sau** để đi từng câu; **Danh sách câu** để nhảy tới câu bất kỳ.",
          "Trên máy tính, bấm **Cả bài** để xem mọi câu một lượt.",
        ],
      },
      {
        title: "Tra ngữ pháp khi đang làm",
        points: [
          "Lớp có bài giải thích ngữ pháp thì đầu trang có link **Tra ngữ pháp của lớp**, mở ở tab mới.",
          "Sau khi kiểm tra, câu hỏi về mẫu nào có link **Ôn lại mẫu** đó.",
          "Đề thi thử JLPT không có link tra cứu.",
        ],
      },
      {
        title: "Nộp và xem lại",
        points: [
          "Bấm **Nộp bài** để xem điểm và giải thích. Còn câu trống thì bấm **Đến câu chưa làm**.",
          "Trang kết quả mở ở câu sai đầu tiên; **Câu sai tiếp** đi thẳng qua các câu sai.",
          "Còn lượt thì bấm **Làm lại**. Điểm lượt mới thay điểm cũ, kể cả khi thấp hơn.",
        ],
      },
      {
        title: "Bài không cho nộp muộn",
        points: [
          "Giờ cuối có đồng hồ đếm ngược; bài tự nộp khi còn 1 phút.",
          "Đã đóng trang thì Reng nộp các câu đã lưu, muộn nhất khoảng 6 giờ sáng sau hạn.",
          "Lượt làm lại đang dở không bị nộp, để giữ điểm cũ.",
        ],
      },
    ],
  },
  {
    id: "learner-answer",
    title: "Cách trả lời từng dạng câu",
    Icon: Keyboard,
    topics: [
      {
        title: "Điền tiếng Nhật",
        points: [
          "Gõ romaji, Reng đổi thành hiragana: ko → こ.",
          "Chữ ん ở giữa từ gõ nn: さんにん là sannnin.",
          "Trợ từ は, へ, を gõ ha, he, wo.",
        ],
      },
      {
        title: "Điền tiếng Trung",
        points: [
          "Nhập chữ Hán hoặc pinyin có dấu, theo yêu cầu của câu.",
          "Không gõ được dấu thì gõ số thanh: ni3 hao3 → nǐ hǎo; v thay cho ü.",
        ],
      },
      {
        title: "Sắp xếp câu",
        points: [
          "Bấm các mảnh theo đúng thứ tự.",
          "Bấm mảnh đã xếp để bỏ ra, hoặc **Xếp lại từ đầu**.",
        ],
      },
      {
        title: "Ghép đôi",
        text: "Với mỗi mục bên trái, chọn chữ cái A, B, C… của mục hợp với nó.",
      },
      {
        title: "Đọc hiểu",
        text: "Đoạn văn nằm ngay trên câu hỏi; các câu cùng đoạn văn nằm liền nhau.",
      },
    ],
  },
  {
    id: "learner-daily",
    title: "Luyện tập hằng ngày",
    Icon: CalendarClock,
    topics: [
      {
        title: "Làm bài của ngày",
        text: "Hạn 23:59 cùng ngày. Nộp muộn vẫn được, tối đa 3 lượt.",
      },
      {
        title: "Làm bù ngày đã lỡ",
        text: "Ở **Lớp của tôi**, tìm dòng Luyện tập hằng ngày đã lỡ rồi bấm **Xem các ngày**.",
      },
      {
        title: "Xem điểm từng ngày",
        text: "Bấm **Điểm luyện tập hằng ngày** ở đầu trang lớp, rồi bấm một ngày để xem lại từng câu.",
      },
      {
        title: "Lớp ôn thi JLPT có đồng hồ",
        points: [
          "Đồng hồ đếm lên, so với giờ đề thật cho cùng số câu: 67 câu N4 khoảng 93 phút.",
          "Đồng hồ không tự nộp bài; thấy áp lực thì bấm **Ẩn đồng hồ**.",
        ],
      },
    ],
  },
  {
    id: "learner-jlpt",
    title: "Làm đề thi thử JLPT",
    Icon: Award,
    topics: [
      {
        title: "Tìm đề",
        points: [
          "Bấm **Luyện đề** ở thanh đầu trang: có đề chính thức và đề Reng, kèm điểm các đề đã làm.",
          "Ở lớp tự học, mở đề mới ngay trong **Thư viện đề** của lớp.",
        ],
      },
      {
        title: "Trước khi bắt đầu",
        points: [
          "Mỗi đề chỉ có một lượt: chọn chỗ yên tĩnh và chuẩn bị tai nghe.",
          "Đồng hồ chạy từ lúc bấm **Bắt đầu thi**, kể cả khi đóng trang hay mất mạng.",
          "Bắt đầu sát hạn thì lượt thi kết thúc ở hạn.",
        ],
      },
      {
        title: "Thi theo từng phần, mỗi phần một giờ riêng",
        points: [
          "N5: chữ Hán – từ vựng 20 phút, ngữ pháp – đọc hiểu 40 phút, nghe hiểu 30 phút.",
          "N4: 25, 55 và 35 phút.",
          "Làm xong sớm thì bấm **Nộp phần này**. Không quay lại được phần đã qua.",
          "Hết giờ phần nào, Reng khóa phần đó và chuyển sang phần sau.",
        ],
      },
      {
        title: "Nghỉ giữa chừng",
        points: [
          "Bấm **Tạm dừng** cạnh đồng hồ; mở lại đề và bấm **Làm tiếp** để chạy tiếp.",
          "Giờ đóng đề của lớp không dừng theo.",
          "Phần nghe không tạm dừng được, nên hãy nghỉ trước phần này.",
        ],
      },
      {
        title: "Phần nghe",
        points: [
          "Phát liền một mạch, mỗi câu một lần, không tua lại.",
          "Sau mỗi câu có vài giây chọn đáp án; nên đọc trước lựa chọn của câu sắp tới.",
        ],
      },
      {
        title: "Hết giờ",
        text: "Trang tự nộp. Nếu bạn đã đóng trang, Reng nộp các câu đã lưu khi bạn mở lại đề, hoặc khoảng 6 giờ sáng hôm sau.",
      },
      {
        title: "Đọc phiếu điểm",
        points: [
          "Ngôn ngữ và đọc hiểu: cần từ 38/120.",
          "Nghe hiểu: cần từ 19/60.",
          "Tổng: cần từ 80/180 ở N5, 90/180 ở N4. Phải đạt cả ba.",
          "Mỗi câu nghe có nút **Nghe lại** để đối chiếu với lời nghe.",
        ],
      },
      {
        title: "Làm lại một đề",
        points: [
          "Chủ lớp bấm **Mở lại** cạnh tên đề ở trang Luyện đề; ở lớp có giáo viên thì nhờ giáo viên.",
          'Đề mới có cùng câu, tên thêm "lần 2"; kết quả cũ vẫn giữ.',
        ],
      },
      {
        title: "Theo dõi điểm",
        text: "**Tiến độ của tôi** có bảng Thi thử JLPT ghi điểm tăng giảm so với lần trước cùng cấp.",
      },
      {
        title: "Đếm ngược tới kỳ thi",
        text: "Có lớp tiếng Nhật thì đầu trang hiện số ngày tới kỳ JLPT gần nhất; bấm × để ẩn.",
      },
    ],
    note: "Điểm trên phiếu là ước tính từ tỉ lệ đúng. Điểm thật tính theo độ khó từng câu nên có thể khác.",
  },
  {
    id: "learner-kanji",
    title: "Ôn kanji và từ vựng JLPT",
    Icon: Languages,
    topics: [
      {
        title: "Mở phần ôn",
        text: "Vào **Tự học** → **Tiếng Nhật**, chọn **Kanji N5–N3** hoặc từ vựng.",
      },
      {
        title: "Học chữ mới",
        points: [
          "Bấm **Học chữ mới** để học 5 chữ một lượt: nét, nghĩa, mẹo nhớ, từ ví dụ.",
          "Tập viết rồi làm bài kiểm tra nhanh.",
          "Học xong, chữ vào lịch **Ôn tập**.",
        ],
      },
      {
        title: "Tập viết có chấm nét",
        points: [
          "Nét đúng chuyển xanh; nét sai được chỉ lại chiều, thứ tự và chỗ đặt bút.",
          "Viết xong được 1–3 sao.",
          "Muốn viết tự do thì bỏ chọn **Chấm từng nét**.",
        ],
      },
      {
        title: "Hạng thuộc chữ",
        text: "Màu của chữ cho biết mức đã thuộc. Thuộc hết một nhóm thì được huy hiệu.",
      },
      {
        title: "Trò chơi",
        points: [
          "**Ghép chữ từ các bộ**: chọn đúng các bộ tạo thành chữ.",
          "**Thử thách 60 giây**: đúng được cộng giờ, đúng liền 5 câu được nhân đôi điểm.",
        ],
      },
      {
        title: "Luyện dạng đề",
        text: "Chọn cách đọc và chọn mặt chữ, giống phần chữ Hán của đề.",
      },
      {
        title: "Đoán âm On từ âm Hán Việt",
        text: "Các chữ chung phần âm thường đọc giống nhau: 門 問 聞 đều là モン.",
      },
      {
        title: "Từ vựng theo chủ đề",
        points: [
          "Mỗi từ có câu ví dụ kiểu đề.",
          "**Luyện chủ đề này** hỏi như đề JLPT; **Tự chọn dạng câu** thêm hai dạng về nghĩa tiếng Việt.",
        ],
      },
    ],
  },
  {
    id: "learner-review",
    title: "Ôn tập và tiến độ",
    Icon: RotateCcw,
    topics: [
      {
        title: "Ôn tập",
        text: "Đưa ra từ vựng và câu đã sai khi tới lịch ôn.",
      },
      {
        title: "Sổ lỗi",
        points: [
          "Gom câu sai theo từng bài; lọc được câu **Đến hạn ôn**.",
          "Ôn đúng 3 lần liên tiếp thì tính là đã thuộc.",
        ],
      },
      {
        title: "Mẫu ngữ pháp hay sai",
        points: [
          "Trang lớp liệt kê tối đa 8 mẫu bạn sai trong 30 ngày qua, kèm link **Ôn lại mẫu**.",
          "Chỉ hiện khi lớp có bài giải thích ngữ pháp và câu hỏi gắn mẫu.",
        ],
      },
      {
        title: "Tiến độ của tôi",
        text: "Chuỗi ngày học, lịch 12 tuần, huy chương, kết quả bài tập và tỉ lệ đúng theo dạng câu.",
      },
      {
        title: "Tìm ở đâu",
        text: "Mục **Ôn lại và tiến độ** trong Lớp của tôi, hoặc thanh dưới đáy trên điện thoại.",
      },
      {
        title: "Phần nào không lưu điểm",
        points: [
          "Các bài tự học kana, kanji, từ vựng và trò chơi không lưu điểm.",
          "Flashcard chỉ lưu lịch ôn khi bạn đã đăng nhập.",
        ],
      },
      {
        title: "Phím tắt trên máy tính",
        points: [
          "Bài luyện: 1–4 để chọn (Ghép chữ: 1–6), Enter để kiểm tra và sang câu tiếp.",
          "Flashcard: phím cách để lật, ← → để chuyển thẻ, 1–4 để chấm Quên, Khó, Nhớ, Dễ.",
        ],
      },
    ],
  },
  {
    id: "learner-account",
    title: "Tài khoản và nhắc học",
    Icon: UserCog,
    topics: [
      {
        title: "Đổi họ tên hoặc mật khẩu",
        text: "Bấm **Tài khoản** trên thanh đầu trang. Đổi mật khẩu sẽ đăng xuất các thiết bị khác.",
      },
      {
        title: "Bật nhắc học lúc 20:00",
        points: [
          "Mở tab **Nhắc học**, bấm **Bật thông báo trên thiết bị này** và cho phép.",
          "Reng chỉ nhắc khi có bài cần làm hoặc thẻ cần ôn; bấm **Gửi thử** để kiểm tra.",
          "Mỗi máy, mỗi trình duyệt bật riêng; đăng xuất là tắt.",
        ],
      },
      {
        title: "Nhắc học trên iPhone, iPad",
        points: [
          "Mở Reng bằng Safari, bấm **Chia sẻ** → **Thêm vào MH chính**.",
          "Mở Reng từ biểu tượng mới rồi bật thông báo.",
        ],
      },
      {
        title: "Tải dữ liệu của bạn",
        text: "Mục **Tải dữ liệu của tôi** cho một tệp chứa mọi dữ liệu Reng lưu về bạn.",
      },
      {
        title: "Xóa tài khoản",
        points: [
          "Ở mục **Xóa tài khoản**, gõ XÓA để xác nhận. Không khôi phục được.",
          "Họ tên, email và cách đăng nhập bị xóa; bạn rời mọi lớp.",
          "Bài đã nộp ở lại trong thống kê lớp dưới tên Học viên đã xóa.",
        ],
      },
    ],
  },
];
