interface GuideQuestion {
  question: string;
  answer: string;
  points?: readonly string[];
}

export const GUIDE_QUESTIONS: readonly GuideQuestion[] = [
  {
    question: "Quên mật khẩu thì làm sao?",
    answer: "Bấm **Quên mật khẩu?** ở trang Đăng nhập, rồi chọn một cách:",
    points: [
      "Email của bạn là Gmail và trang có nút **Đăng nhập bằng Google**: bấm nút đó để vào ngay.",
      "Không thì nhập email để nhận link đặt lại mật khẩu.",
      "Không thấy thư: nhắn giáo viên nhờ quản trị viên Reng cấp mật khẩu tạm, rồi đổi lại ở trang Tài khoản.",
    ],
  },
  {
    question: "Không vào được lớp?",
    answer: "Kiểm tra lại mã với giáo viên. Các lý do hay gặp:",
    points: [
      "Lớp đã đổi mã, ngừng nhận học viên hoặc đủ chỗ.",
      "Nhập sai nhiều lần: đợi 15 phút rồi thử lại.",
    ],
  },
  {
    question: "Mở link lớp hoặc bài tập thì báo trang chưa có?",
    answer: "Link chỉ mở được bằng tài khoản đã vào lớp.",
    points: [
      "Xem bạn đang dùng tài khoản nào ở mục **Tài khoản**.",
      "Nếu khác, đăng xuất rồi đăng nhập lại bằng tài khoản đã vào lớp.",
    ],
  },
  {
    question: "Nút Nghe không có tiếng?",
    answer: "Bài chưa có file đọc mẫu sẽ dùng giọng đọc của thiết bị.",
    points: [
      "Mở phần chuyển văn bản thành giọng nói trong cài đặt điện thoại hoặc máy tính.",
      "Cài giọng tiếng Nhật hoặc tiếng Trung rồi thử lại.",
    ],
  },
  {
    question: "Bài giảng của giáo viên có bị công khai không?",
    answer:
      "Không. Chỉ giáo viên và lớp được giao xem được bài, trừ khi giáo viên tự chọn chia sẻ hoặc công khai.",
  },
];
