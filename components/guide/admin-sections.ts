import { GraduationCap, School, ShieldCheck, UsersRound } from "lucide-react";

import type { GuideSection } from "@/components/guide/guide-section-card";

export const ADMIN_SECTIONS: readonly GuideSection[] = [
  {
    id: "admin-teachers",
    title: "Giáo viên",
    Icon: GraduationCap,
    topics: [
      {
        title: "Chọn cách nhận giáo viên mới",
        text: "Ở **Tổng quan**, bật hoặc tắt **Duyệt giáo viên mới trước khi cho dạy**, rồi bấm **Lưu cài đặt**.",
      },
      {
        title: "Duyệt hoặc dừng một giáo viên",
        text: "Mở mục **Giáo viên**, bấm **Duyệt**, **Từ chối** hoặc **Tạm dừng** cạnh tên.",
      },
      {
        title: "Ghi hạn thuê",
        points: [
          "Mở **Hạn thuê và ghi chú** cạnh tên giáo viên.",
          "Quá hạn, giáo viên vẫn dạy được: Reng không tự khóa.",
          "Trang Tổng quan báo số giáo viên quá hạn để bạn gia hạn hoặc tạm dừng.",
        ],
      },
    ],
  },
  {
    id: "admin-classes",
    title: "Lớp học và bài tập",
    Icon: School,
    topics: [
      {
        title: "Tìm nhanh",
        text: "Ô tìm ở mỗi mục không cần gõ dấu.",
      },
      {
        title: "Lớp học",
        text: "Đổi tên, lưu trữ lớp hoặc đưa học viên ra khỏi lớp.",
      },
      {
        title: "Bài tập",
        text: "Sửa hoặc xóa bài đã giao. Bài đã xóa nằm trong **Thùng rác**, khôi phục được.",
      },
    ],
  },
  {
    id: "admin-accounts",
    title: "Tài khoản",
    Icon: UsersRound,
    topics: [
      {
        title: "Sửa hoặc khóa",
        text: "Đổi họ tên, khóa hoặc mở khóa tài khoản.",
      },
    ],
  },
  {
    id: "admin-safety",
    title: "Nhật ký và quyền quản trị",
    Icon: ShieldCheck,
    topics: [
      {
        title: "Xem ai đã làm gì",
        text: "Mục **Nhật ký** ghi lại các thao tác quản trị.",
      },
      {
        title: "Ai có quyền quản trị",
        text: "Người vận hành Reng cấp quyền này; không đăng ký được trên trang.",
      },
    ],
  },
];
