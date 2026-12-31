import {
  ArrowLeftRight,
  Award,
  CalendarClock,
  ChartColumn,
  ClipboardList,
  FileText,
  Languages,
  Library,
  ListChecks,
  Presentation,
  Printer,
  Share2,
  UserPlus,
  Users,
  Video,
  Wrench,
} from "lucide-react";

import type { GuideSection } from "@/components/guide/guide-section-card";

export const TEACHER_SECTIONS: readonly GuideSection[] = [
  {
    id: "teacher-sign-up",
    title: "Đăng ký giảng dạy",
    Icon: UserPlus,
    isSequence: true,
    topics: [
      {
        title: "Tạo tài khoản",
        points: [
          "Mở trang **Đăng ký giáo viên**, nhập họ tên, email và mật khẩu (ít nhất 8 ký tự).",
          "Nếu Reng báo đã gửi thư xác nhận, mở thư và bấm liên kết.",
        ],
      },
      {
        title: "Gửi yêu cầu giảng dạy",
        text: "Đánh dấu ô cam kết rồi bấm **Gửi yêu cầu giảng dạy** (hoặc **Kích hoạt giảng dạy** khi không cần duyệt).",
      },
      {
        title: "Đợi duyệt nếu cần",
        text: "Được mở quyền thì mục **Giảng dạy** hiện trên thanh đầu trang.",
      },
      {
        title: "Làm theo Các bước bắt đầu dạy",
        text: "Danh sách ở trang Giảng dạy dẫn bạn từ tạo lớp tới giao bài, và tự ẩn khi làm xong.",
      },
      {
        title: "Mỗi ngày, xem Hôm nay dạy gì",
        text: "Đầu trang Giảng dạy gom buổi dạy, bài đến hạn hôm nay và bài nộp mới trong 24 giờ.",
      },
    ],
  },
  {
    id: "teacher-self-study",
    title: "Vừa dạy vừa tự học",
    Icon: ArrowLeftRight,
    topics: [
      {
        title: "Tạo lớp tự học",
        text: "Vào **Giảng dạy** → **Tạo lớp**, đánh dấu **Lớp tự học của tôi**. Lớp chỉ có bạn, không có mã mời.",
      },
      {
        title: "Học trong lớp đó",
        points: [
          "Đưa bài hoặc ngân hàng ôn vào lớp và bật bài luyện hằng ngày như lớp thường.",
          "Bài đến bạn ở mục **Lớp đang học**; câu sai vào sổ lỗi và lịch ôn của bạn.",
        ],
      },
      {
        title: "Học ở lớp người khác",
        text: "Vẫn dùng tài khoản này. Riêng lớp bạn đang dạy thì không nhập mã vào học được.",
      },
    ],
  },
  {
    id: "teacher-class",
    title: "Mở lớp và mời học viên",
    Icon: Users,
    topics: [
      {
        title: "Tạo lớp",
        points: [
          "Vào **Giảng dạy** → **Tạo lớp**, nhập tên lớp và chọn ngôn ngữ.",
          "Số học viên tối đa để trống nếu không giới hạn.",
          "Dán link Google Meet dạng https://meet.google.com/abc-defg-hij.",
        ],
      },
      {
        title: "Mời học viên",
        points: [
          "Bấm **Sao chép link mời** rồi gửi qua Zalo hoặc Messenger; mã lớp được điền sẵn.",
          "Khi cần, bấm **Đổi mã mới** hoặc **Ngừng nhận học viên**.",
        ],
      },
      {
        title: "Đặt lịch học",
        points: [
          "Ở mục **Lịch và nhật ký**, bấm **Thêm buổi trong tuần**, chọn thứ, giờ và thời lượng.",
          "Ghi chú nếu nghỉ hoặc học bù, rồi bấm **Lưu lịch học**.",
        ],
      },
      {
        title: "Xóa học viên khỏi lớp",
        points: [
          "Bấm tên học viên → **Xóa khỏi lớp** → **Xác nhận xóa**. Bài đã nộp không bị xóa.",
          "Người còn mã lớp vẫn vào lại được; muốn chặn thì đổi mã.",
        ],
      },
      {
        title: "Cài đặt lớp",
        points: [
          "Đổi điểm đạt (%) và link Google Meet.",
          "Bỏ chọn **Lớp đang hoạt động** để lưu trữ: học viên không vào lớp và không bắt đầu bài mới được nữa.",
        ],
      },
    ],
  },
  {
    id: "teacher-lesson",
    title: "Soạn bài tiếng Nhật",
    Icon: FileText,
    isSequence: true,
    topics: [
      {
        title: "Tạo bài từ mẫu",
        points: [
          "Vào **Giảng dạy** → **Tạo bài mới**, chọn bài mẫu 1–50, bấm **Tạo bài từ mẫu**.",
          "Bài có sẵn từ vựng, mẫu câu, hội thoại, luyện thay thế và câu luyện.",
          "Muốn tự soạn, dùng mục **Soạn tiếng Nhật từ đầu**, hoặc **Tạo bản sao** từ bài đã có.",
        ],
      },
      {
        title: "Sửa rồi xuất bản",
        text: "Bài mẫu là bản nháp riêng của bạn. Sửa theo lớp mình rồi bấm **Xuất bản**.",
      },
      {
        title: "Đưa vào lớp",
        points: [
          "Ở mục **Dùng bài trong lớp** phía trên trình soạn, bấm **Đưa vào lớp**. Bài mở ngay.",
          "Lớp đang dùng bản cũ thì bấm **Cập nhật lên bản mới nhất**.",
        ],
      },
      {
        title: "Lấy bài mẫu mới hơn (khi có)",
        points: [
          "Khi mẫu thay đổi, đầu trình soạn có link so sánh và cập nhật từ mẫu.",
          "Thay bằng mẫu mới sẽ mất phần bạn đã sửa trong nháp.",
          "Bản đã xuất bản và lớp đang dùng giữ nguyên.",
        ],
      },
    ],
  },
  {
    id: "teacher-chinese",
    title: "Soạn bài tiếng Trung",
    Icon: Languages,
    isSequence: true,
    topics: [
      {
        title: "Dùng bài mẫu HSK 1",
        text: "Ở **Tạo bài mới**, mục **Tiếng Trung HSK 1** có 15 bài đủ 300 từ HSK 1; bấm tạo rồi sửa theo lớp bạn.",
      },
      {
        title: "Chọn loại bài",
        text: "Hoặc ở **Tạo bài mới**, chọn **Soạn tiếng Trung**, rồi chọn giản thể hoặc phồn thể, mẫu bài và mục tiêu đầu tiên.",
      },
      {
        title: "Đi qua năm bước",
        points: [
          "Mục tiêu, từ vựng, mẫu câu và hội thoại, câu luyện, slide và xuất bản.",
          "Từ vựng dán được từ Excel theo cột chữ Hán – pinyin – nghĩa Việt.",
        ],
      },
      {
        title: "Thêm dạng câu khác",
        points: [
          "**Thêm câu sắp xếp**: học viên xếp các mảnh thành câu.",
          "**Thêm câu ghép đôi**: gõ hai cột, cùng dòng là một cặp.",
          "Thêm đoạn văn vào một câu để luyện đọc hiểu.",
        ],
      },
      {
        title: "Duyệt đáp án trước khi xuất bản",
        text: "Pinyin cần đúng dấu thanh và khoảng trắng. Giản thể và phồn thể không tự đổi cho nhau.",
      },
    ],
  },
  {
    id: "teacher-editor",
    title: "Soạn slide và nội dung",
    Icon: Presentation,
    topics: [
      {
        title: "Thêm slide",
        points: [
          "Chọn loại: tiêu đề, từ vựng (tối đa 8 từ), mẫu câu, câu ví dụ, hội thoại, bảng, câu luyện, ghi chú hoặc ảnh.",
          "Kéo hoặc dùng mũi tên để đổi thứ tự. Khung bên cạnh xem trước đúng như khi chiếu.",
        ],
      },
      {
        title: "Nhập nhiều từ vựng một lúc",
        text: "Lưu nháp rồi bấm **Nhập từ vựng từ file CSV/Excel** ở mục Từ vựng.",
      },
      {
        title: "Viết furigana",
        points: [
          "Gõ {漢字|かんじ}, ví dụ {郵便局|ゆうびんきょく}.",
          "Dùng được cả trong câu luyện, trừ chữ đang hỏi cách đọc.",
        ],
      },
      {
        title: "Làm bảng",
        points: [
          "Dán từ Excel hoặc gõ các ô cách nhau bằng dấu |.",
          "Bật luyện thay thế để ẩn câu mẫu và hiện từng hàng khi dạy.",
        ],
      },
      {
        title: "Ghi chú giáo viên",
        text: "Chỉ hiện ở cửa sổ Presenter, học viên không thấy.",
      },
      {
        title: "Lưu và xuất bản",
        points: [
          "Bấm **Lưu nháp** thường xuyên. **Xuất bản** tạo một phiên bản mới.",
          "Lớp chỉ chuyển sang bản mới khi bạn bấm **Cập nhật lên bản mới nhất**.",
        ],
      },
    ],
  },
  {
    id: "teacher-questions",
    title: "Soạn câu luyện",
    Icon: ListChecks,
    topics: [
      {
        title: "Sắp xếp câu",
        text: "Ghi mỗi mảnh một dòng, theo đúng thứ tự câu. Không để hai mảnh giống nhau.",
      },
      {
        title: "Ghép đôi",
        text: "Soạn hai cột, cùng dòng là cặp đúng, 2–8 cặp. Reng tự xáo cột phải cho học viên.",
      },
      {
        title: "Đọc hiểu",
        text: "Bấm **Thêm đoạn văn đọc hiểu**, rồi **Thêm câu hỏi cho đoạn văn này** để hỏi tiếp.",
      },
      {
        title: "Câu kanji",
        text: "Bấm **Tạo câu kanji** để làm câu đọc và viết chữ Hán từ bảng từ vựng.",
      },
      {
        title: "Câu nghe",
        points: [
          "Bài 1–15 có sẵn: ở khung **Câu nghe Minna có sẵn**, chọn bài rồi bấm **Thêm**.",
          "Câu nghe tự soạn cần có audio mới xuất bản được; nhờ quản trị viên tạo audio.",
        ],
      },
    ],
  },
  {
    id: "teacher-content",
    title: "Đưa bài vào lớp",
    Icon: Library,
    topics: [
      {
        title: "Thêm một bài",
        points: [
          "Trong trang lớp, ở mục **Nội dung lớp**, bấm **Thêm bài hoặc đổi phiên bản, lịch mở**.",
          "Chọn bài, thứ tự và giờ mở, rồi bấm **Lưu vào lớp**.",
        ],
      },
      {
        title: "Thêm cả khoá",
        points: [
          "Bấm **Thêm cả khoá từ bài mẫu**. Lớp tiếng Nhật: Minna Sơ cấp I, II, ngữ pháp N4, mẹo thi N4 hoặc JLPT N3. Lớp tiếng Trung giản thể: HSK 1.",
          "Chọn giờ mở bài đầu và nhịp mở: cùng lúc, mỗi ngày hoặc mỗi tuần một bài.",
          "Bài bạn đã tạo từ mẫu được dùng lại. Bài còn nháp chưa xuất bản bị bỏ qua và được báo tên.",
        ],
      },
      {
        title: "Đổi phiên bản",
        points: [
          "Xuất bản lại không tự đổi bản lớp đang dùng.",
          "Đánh dấu ô **phiên bản cũ** khi cần một bản trước đó.",
          "Phiên bản cũ không xóa được vì bài đã giao vẫn dùng nó.",
        ],
      },
    ],
  },
  {
    id: "teacher-assign",
    title: "Giao bài tập",
    Icon: ClipboardList,
    isSequence: true,
    topics: [
      {
        title: "Bấm Giao bài ở đầu trang lớp, chọn loại",
        points: [
          "**Luyện tập**: làm nhiều lượt, xem giải thích ngay.",
          "**Kiểm tra**: một lượt, câu hỏi riêng; kết quả công bố ngay sau khi nộp hoặc sau hạn.",
        ],
      },
      {
        title: "Chọn câu và hạn nộp",
        points: [
          "Bài có câu nghe thì có nút **Chỉ chọn câu nghe**.",
          "Không cho nộp muộn: bài làm dở được Reng tự nộp khoảng 6 giờ sáng sau hạn.",
        ],
      },
      {
        title: "Xem lại rồi giao",
        text: "Bấm **Xem lại trước khi giao**, rồi **Giao bài cho lớp**.",
      },
      {
        title: "Báo cho lớp",
        text: "Bấm **Sao chép tin nhắn cho nhóm lớp** để dán tên bài, hạn và link vào nhóm Zalo hoặc Messenger.",
      },
    ],
  },
  {
    id: "teacher-assign-fix",
    title: "Sửa bài đã giao",
    Icon: Wrench,
    topics: [
      {
        title: "Đổi tên hoặc hạn nộp",
        points: [
          "Ở mục **Bài đã giao**, bấm **Sửa hoặc xóa** cạnh bài, sửa rồi bấm **Lưu thay đổi**.",
          "Dời hạn ra sau thì bài nộp trước hạn mới không còn tính muộn.",
        ],
      },
      {
        title: "Đóng bài sớm",
        text: "Bấm **Đóng bài**: không ai nộp được nữa, kể cả lượt đang làm. **Mở lại bài** khi cần.",
      },
      {
        title: "Xóa bài giao nhầm",
        text: "Bài vào **Thùng rác** ở cuối danh sách. Bấm **Khôi phục** thì bài nộp và điểm trở lại đủ.",
      },
      {
        title: "Sửa câu hỏi bị sai",
        points: [
          "Bấm **Xem câu hỏi** cạnh bài, rồi **Sửa** ở câu đó. So khung Trước và Sau rồi lưu.",
          "Sửa được đề bài, giải thích và furigana.",
          "Đáp án, lựa chọn và thứ tự giữ nguyên, nên điểm không đổi.",
          "Sửa cả trong bài nguồn để lần giao sau không lặp lỗi.",
        ],
      },
    ],
  },
  {
    id: "teacher-daily",
    title: "Bài luyện hằng ngày",
    Icon: CalendarClock,
    topics: [
      {
        title: "Bật cho lớp",
        points: [
          "Trong trang lớp, mở mục **Luyện tập hằng ngày**, chọn số câu (5–70) và bài ở ô **Lấy câu từ**, bấm **Lưu**.",
          "Để **Tự động** thì Reng lấy câu theo bài xa nhất học viên đã học hoặc lớp đã dạy tới.",
          "Tự động không lấy câu của đề thi. Muốn luyện bằng đề thì chọn đề ở ô **Lấy câu từ**.",
        ],
      },
      {
        title: "Reng giao lúc nào",
        points: [
          "Khoảng 6:00 sáng, hạn 23:59 cùng ngày. Nộp muộn vẫn được, tối đa 3 lượt.",
          "Muốn có bài ngay thì bấm **Giao bài hôm nay ngay**.",
          "Giao nhầm thì xóa bài hôm nay, chỉnh lại số câu hay bài nguồn rồi bấm lại nút đó.",
          "Câu đổi mỗi ngày. Bài nguồn quá ít câu thì trang lớp sẽ cảnh báo.",
        ],
      },
      {
        title: "Chia câu cho lớp ôn thi",
        points: [
          "Ở ô **Cách chia câu**, chọn **Theo cấu trúc đề JLPT** N4 hoặc N5.",
          "Chọn 67 câu (N4) hoặc 53 câu (N5) để đủ các phần chữ, ngữ pháp, đọc và 10 câu nghe.",
          "Bảng ở trang lớp cho biết câu của mỗi もんだい đủ dùng bao nhiêu ngày.",
        ],
      },
      {
        title: "Số câu nghe mỗi ngày",
        points: [
          "Chọn 0 để bỏ câu nghe, 1–10 để giới hạn; câu nghe nằm trong tổng số câu.",
          "Không đủ câu nghe thì Reng bù bằng câu thường.",
        ],
      },
    ],
  },
  {
    id: "teacher-jlpt",
    title: "Giao đề thi thử JLPT",
    Icon: Award,
    isSequence: true,
    topics: [
      {
        title: "Chuẩn bị ngân hàng ôn",
        text: "Lớp cần có ngân hàng ôn N5 hoặc N4 trong **Nội dung lớp**. Chưa có thì liên hệ quản trị viên; bài mẫu 1–15 không đủ làm đề.",
      },
      {
        title: "Chọn cấp và nguồn câu",
        points: [
          "Mở **Giao bài** → **Thi thử JLPT**, chọn N5 hoặc N4 và bài ở ô **Lấy câu từ**.",
          "Reng báo trước số câu mỗi phần và cho biết nếu ít hơn đề thật.",
        ],
      },
      {
        title: "Đặt giờ rồi giao",
        points: [
          "Mặc định N5 90 phút, N4 115 phút, tính riêng cho từng học viên.",
          "**Mở đến** là giờ đóng đề; lượt đang làm tự nộp lúc đó, nên dặn học viên bắt đầu sớm.",
          "Chọn lúc công bố điểm rồi bấm **Giao đề thi thử**.",
        ],
      },
      {
        title: "Học viên làm đề",
        text: "Một lượt, không nộp muộn. Phần nghe phát liền một mạch, mỗi câu một lần.",
      },
      {
        title: "Xem kết quả",
        text: "Bấm tên học viên trong trang lớp: bảng Thi thử JLPT có điểm từng phần, tăng giảm và ước tính đỗ.",
      },
    ],
    note: "Điểm thang 180 là ước tính từ tỉ lệ đúng; điểm JLPT thật tính theo độ khó từng câu nên có thể khác.",
  },
  {
    id: "teacher-jlpt-print",
    title: "In đề JLPT ra giấy",
    Icon: Printer,
    isSequence: true,
    topics: [
      {
        title: "Chọn đề",
        points: [
          "Bấm **Luyện đề** ở thanh đầu trang, mở tab **Bản in**. Có đề chính thức và đề Reng từ N5 tới N3.",
          "Đề đã mở cho lớp cũng có link **Bản in** cạnh tên đề, in đúng các câu lớp đã làm.",
        ],
      },
      {
        title: "Chọn tập cần in",
        points: [
          "Phát cho học viên: **Đề** và **Phiếu trả lời**.",
          "Chỉ giáo viên giữ: **Đáp án và giải thích**, **Lời thoại nghe**.",
        ],
      },
      {
        title: "In hoặc lưu file",
        points: [
          "Bấm **In / Lưu PDF**: khổ A4, hướng dọc, lề Mặc định, tỉ lệ 100%. In đen trắng vẫn rõ.",
          "Muốn lưu file thì chọn máy in **Lưu dưới dạng PDF**.",
        ],
      },
      {
        title: "Cho nghe",
        text: "Quét mã QR in cạnh từng câu bằng điện thoại, hoặc phát từ máy giáo viên.",
      },
    ],
    note: "Đề chính thức in kèm dòng 出典 日本語能力試験公式ウェブサイト theo điều kiện dùng của jlpt.jp; đề Reng ghi rõ là đề thi thử do Reng biên soạn, không phải đề thi thật.",
  },
  {
    id: "teacher-meet",
    title: "Dạy qua Google Meet",
    Icon: Video,
    isSequence: true,
    topics: [
      {
        title: "Mở phòng và slide",
        points: [
          "Ở đầu trang lớp, bấm **Mở Google Meet** và **Trình chiếu tiếp**.",
          "Buổi đầu tiên thì bấm **Trình chiếu** ở bài cần dạy trong Nội dung lớp.",
        ],
      },
      {
        title: "Chia sẻ slide",
        text: "Trong Google Meet chọn **Trình bày** → **Một thẻ**, chọn thẻ đang chiếu slide, rồi bấm **Toàn màn hình**.",
      },
      {
        title: "Chuyển slide",
        text: "Dùng phím mũi tên, phím cách hoặc nút **Tiếp**. Nghĩa và câu mẫu hiện dần để bạn hỏi lớp trước.",
      },
      {
        title: "Xem ghi chú riêng",
        text: "Bấm **Presenter** (phím S) để mở cửa sổ có ghi chú, slide kế tiếp và đồng hồ. Đừng chia sẻ cửa sổ này.",
      },
      {
        title: "Cho học viên mở bài bằng điện thoại",
        points: [
          "Bấm **Mã QR** (phím Q): có mã cho bài tập còn hạn, mã mở bài và mã vào lớp.",
          "Phím Esc để quay lại slide. Nút này chỉ có khi mở slide từ trang lớp.",
        ],
      },
      {
        title: "Thi đấu cả lớp",
        points: [
          "Bấm **Thi đấu**, chọn số câu và số giây, rồi **Mở phòng thi đấu**.",
          "Học viên quét mã và trả lời bằng điện thoại; đúng và nhanh được nhiều điểm hơn.",
          "Tên người vào phòng và người dẫn đầu hiện cho cả lớp thấy.",
        ],
      },
      {
        title: "Ghi buổi dạy và điểm danh",
        points: [
          "Bấm **Ghi buổi dạy** trên thanh trình chiếu. Nhật ký mở ở thẻ mới, học viên không thấy.",
          "Ở mục **Điểm danh**, bỏ chọn người vắng rồi bấm **Lưu điểm danh**.",
          "Buổi sau, **Trình chiếu tiếp** mở đúng slide đã dừng.",
        ],
      },
    ],
    note: "Tài khoản Google miễn phí giới hạn 60 phút cho cuộc gọi từ 3 người; buổi dài hơn cần chia buổi hoặc dùng Google Workspace.",
  },
  {
    id: "teacher-report",
    title: "Theo dõi lớp",
    Icon: ChartColumn,
    topics: [
      {
        title: "Xem cả lớp",
        text: "Trang lớp cho biết mỗi học viên đã nộp bao nhiêu bài, điểm trung bình, lần học gần nhất và ai cần chú ý.",
      },
      {
        title: "Biết ai chưa nộp",
        text: "Mỗi bài trong mục **Bài đã giao** ghi tên học viên chưa nộp.",
      },
      {
        title: "Biết phần cần giảng lại",
        text: "Mục **Câu cả lớp sai nhiều** xếp theo từng bài, kèm số học viên sai trên số đã nộp.",
      },
      {
        title: "Xem một học viên",
        points: [
          "Bấm tên để xem từng bài, lọc theo **Sai** hoặc **Đúng**, và điểm luyện tập từng ngày.",
          "Câu điền đúng ý nhưng khác chữ: bấm **Chấp nhận câu trả lời này** để cộng điểm cho mọi người trả lời giống vậy.",
        ],
      },
      {
        title: "Lưu điểm ra file",
        text: "Bấm **Xuất CSV** ở đầu trang lớp.",
      },
    ],
  },
  {
    id: "teacher-share",
    title: "Chia sẻ, công khai và lưu trữ bài",
    Icon: Share2,
    topics: [
      {
        title: "Chia sẻ cho giáo viên khác",
        points: [
          "Ở trang Giảng dạy, bấm **Chia sẻ** cạnh bài. Người nhận phải đã được mở quyền dạy.",
          "Ghi chú riêng và dữ liệu lớp không đi kèm.",
        ],
      },
      {
        title: "Dùng bài người khác chia sẻ",
        text: "Mở **Bài được chia sẻ với tôi**, bấm **Sao chép thành bài của tôi** để có bản nháp riêng.",
      },
      {
        title: "Cho mọi người đọc, không cần tài khoản",
        text: "Trong trình soạn, bấm dòng **Quyền đọc**, chọn **Công khai trên website**, rồi **Lưu quyền đọc**.",
      },
      {
        title: "Cất bài không dùng nữa",
        points: [
          "Bấm nút ba chấm → **Lưu trữ**. Cần lại thì bấm **Đưa trở lại** ở Bài đã lưu trữ.",
          "Gỡ khỏi lớp ở **Nội dung lớp** chỉ đóng bài với lớp đó.",
        ],
      },
    ],
  },
];
