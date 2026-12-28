import {
  BadgeCheck,
  Clock,
  Database,
  Eye,
  EyeOff,
  History,
  Lock,
  Scale,
  Server,
  Target,
  Trash2,
  Users,
} from "lucide-react";
import Link from "next/link";

import { ContactEmail } from "@/components/legal/contact-email";
import { LegalDocument } from "@/components/legal/legal-document";
import { DATA_REQUEST_DAYS, LEGAL_OPERATOR } from "@/lib/legal";

import type { LegalSection, LegalSummaryPoint } from "@/components/legal/legal-document";
import type { Metadata } from "next";

const DESCRIPTION =
  "Reng thu thập dữ liệu gì, dùng vào việc gì, ai xem được, lưu bao lâu và cách bạn xem, sửa hoặc xóa dữ liệu của mình.";

export const metadata: Metadata = {
  title: "Chính sách quyền riêng tư",
  description: DESCRIPTION,
  alternates: { canonical: "/privacy" },
  openGraph: {
    title: "Chính sách quyền riêng tư của Reng",
    description: DESCRIPTION,
    url: "/privacy",
  },
};

const SUMMARY: LegalSummaryPoint[] = [
  { Icon: EyeOff, text: "Không bán dữ liệu, không quảng cáo, không dùng công cụ theo dõi." },
  {
    Icon: Users,
    text: "Chỉ giáo viên của lớp bạn học mới xem được bài làm và kết quả của bạn trong lớp đó. Học viên khác chỉ thấy tên và điểm của bạn khi thi đấu cả lớp hoặc trên bảng tuần; bảng tuần bạn tự ẩn được.",
  },
  { Icon: Trash2, text: "Học viên tự xóa tài khoản ở trang Tài khoản bất kỳ lúc nào." },
  {
    Icon: Server,
    text: "Dữ liệu nằm trên máy chủ ở Singapore; chúng tôi không giữ bản sao lưu riêng.",
  },
];

// Describes what the code stores and shares as of LEGAL_EFFECTIVE_DATE; a feature that collects,
// keeps or sends personal data differently must update this page in the same change.
const SECTIONS: LegalSection[] = [
  {
    id: "operator",
    title: "1. Ai chịu trách nhiệm",
    Icon: BadgeCheck,
    body: (
      <>
        <p>
          Reng do {LEGAL_OPERATOR} vận hành (sau đây gọi là “chúng tôi”). Mọi câu hỏi và yêu cầu về
          dữ liệu cá nhân gửi về <ContactEmail />.
        </p>
      </>
    ),
  },
  {
    id: "data-collected",
    title: "2. Dữ liệu chúng tôi thu thập",
    Icon: Database,
    body: (
      <>
        <ul>
          <li>
            <strong>Tài khoản:</strong> email, họ tên hiển thị, mật khẩu.
            <ul>
              <li>
                Mật khẩu được dịch vụ đăng nhập lưu ở dạng mã hóa một chiều; chúng tôi không đọc
                được.
              </li>
              <li>
                Khi bạn đăng nhập bằng Google, chúng tôi nhận email và tên từ tài khoản Google,
                không nhận mật khẩu Google.
              </li>
            </ul>
          </li>
          <li>
            <strong>Vai trò:</strong> học viên hoặc giáo viên, yêu cầu giảng dạy và trạng thái
            duyệt.
          </li>
          <li>
            <strong>Việc học:</strong>
            <ul>
              <li>lớp đã tham gia, ngày vào và rời lớp, bài đã đánh dấu đọc xong;</li>
              <li>bài làm và câu trả lời (kể cả đề thi thử JLPT), điểm;</li>
              <li>lịch ôn thẻ từ vựng, sổ lỗi;</li>
              <li>câu trả lời và điểm khi thi đấu cả lớp;</li>
              <li>các lần nhập mã lớp (để chặn việc dò mã).</li>
            </ul>
          </li>
          <li>
            <strong>Việc dạy:</strong> bài học, slide và câu hỏi giáo viên soạn; lớp, lịch học, link
            Google Meet, nhật ký buổi dạy và điểm danh học viên.
          </li>
          <li>
            <strong>Lịch sử học tập nhập từ Google Sheet</strong> (chỉ khi giáo viên nhập): tên,
            email và kết quả cũ của học viên.
          </li>
          <li>
            <strong>Nhắc học</strong> (chỉ khi bạn bật): lựa chọn nhận nhắc.
            <ul>
              <li>
                Với thông báo trên trình duyệt: địa chỉ nhận thông báo và khóa mã hóa mà trình duyệt
                cấp cho thiết bị, tên trình duyệt, ngày đã gửi nhắc.
              </li>
              <li>Với email nhắc học: nhật ký gửi thư (thời điểm gửi, đã mở thư hay chưa).</li>
            </ul>
          </li>
          <li>
            <strong>Dữ liệu kỹ thuật:</strong>
            <ul>
              <li>Cookie giữ phiên đăng nhập.</li>
              <li>
                Bộ nhớ của trình duyệt (localStorage) giữ bản nháp chưa lưu của bài đang soạn và bài
                đang làm, và ghi nhớ trình duyệt này đã đăng nhập để hiện đúng menu.
              </li>
              <li>
                Bộ nhớ này cũng giữ các lựa chọn hiển thị (nền sáng hoặc tối, âm thanh khi trả lời,
                cách hiện câu hỏi). Các lựa chọn này nằm trên máy bạn, không gửi về máy chủ.
              </li>
              <li>
                Nhật ký máy chủ của nhà cung cấp hạ tầng, có thể gồm địa chỉ IP và thời điểm truy
                cập.
              </li>
            </ul>
          </li>
        </ul>
        <p>
          Reng không dùng công cụ phân tích truy cập hay quảng cáo, không thu phí trên trang và
          không lưu thông tin thanh toán.
        </p>
      </>
    ),
  },
  {
    id: "data-use",
    title: "3. Chúng tôi dùng dữ liệu để làm gì",
    Icon: Target,
    body: (
      <>
        <ul>
          <li>
            Vận hành lớp học: cho học viên vào lớp, đọc bài, làm bài, chấm điểm và ôn tập; cho giáo
            viên theo dõi tiến độ lớp của mình.
          </li>
          <li>
            Bảo mật và chống lạm dụng: giới hạn số lần nhập mã lớp, ghi nhật ký thao tác quản trị.
          </li>
          <li>
            Gửi thư cần thiết (xác nhận email, đặt lại mật khẩu) và nhắc học bằng thông báo trên
            trình duyệt hoặc email khi bạn bật.
          </li>
          <li>Hỗ trợ khi bạn liên hệ.</li>
        </ul>
        <p>Chúng tôi không bán dữ liệu và không dùng dữ liệu của bạn cho quảng cáo.</p>
      </>
    ),
  },
  {
    id: "who-sees",
    title: "4. Ai xem được dữ liệu của bạn",
    Icon: Eye,
    body: (
      <>
        <ul>
          <li>
            <strong>Giáo viên của lớp bạn tham gia:</strong> họ tên, email, kết quả, tiến độ và điểm
            danh của bạn trong lớp đó. Giáo viên khác không xem được.
          </li>
          <li>
            <strong>Học viên khác cùng lớp:</strong> không xem được email hay kết quả bài làm của
            bạn. Khi giáo viên mở <em>thi đấu cả lớp</em> trong buổi học:
            <ul>
              <li>
                Màn hình giáo viên chia sẻ cho cả lớp hiện tên hiển thị của những người đã vào
                phòng, số bạn chọn mỗi phương án, tên và điểm của những bạn dẫn đầu.
              </li>
              <li>
                Điện thoại của mỗi người chỉ cho biết câu trả lời, điểm và hạng của chính mình.
              </li>
            </ul>
          </li>
          <li>
            <strong>Bảng xếp hạng tuần:</strong> chỉ có khi giáo viên đưa lớp vào bảng tuần.
            <ul>
              <li>
                Học viên các lớp của giáo viên đó đã vào bảng thấy họ tên hiển thị, số câu đúng và
                số ngày nộp bài trong tuần của nhau, không thấy bài làm hay email.
              </li>
              <li>
                Bạn tự ẩn mình được ở trang Tài khoản, mục Bảng xếp hạng tuần; khi đó chỉ bạn thấy
                điểm của mình.
              </li>
            </ul>
          </li>
          <li>
            <strong>Quản trị viên nền tảng:</strong> xem để hỗ trợ người dùng và xử lý vi phạm.
            <ul>
              <li>
                Xem được họ tên, email, lớp tham gia, ngày tạo tài khoản và lần hoạt động gần nhất
                của mọi tài khoản, cùng số liệu tổng hợp của từng lớp.
              </li>
              <li>Trang quản trị không hiện bài làm, điểm hay ghi chú riêng.</li>
              <li>
                Quản trị viên có thể khóa một tài khoản; dữ liệu của tài khoản bị khóa vẫn được giữ
                và mỗi lần khóa đều ghi vào nhật ký.
              </li>
              <li>
                Người bị khóa muốn lấy hoặc xóa dữ liệu thì gửi yêu cầu qua <ContactEmail />.
              </li>
            </ul>
          </li>
          <li>
            <strong>Nhà cung cấp xử lý dữ liệu thay chúng tôi:</strong> dữ liệu được lưu trữ và xử
            lý ở ngoài Việt Nam.
            <ul>
              <li>Supabase: cơ sở dữ liệu và đăng nhập, máy chủ ở Singapore.</li>
              <li>Vercel: máy chủ web, khu vực Singapore.</li>
              <li>
                Google: khi bạn đăng nhập bằng Google, và Gmail để gửi email của Reng (thư đặt lại
                mật khẩu, xác nhận email và email nhắc học khi bạn bật).
              </li>
              <li>
                Dịch vụ thông báo của trình duyệt bạn dùng (Google, Apple, Mozilla hoặc Microsoft):
                chỉ chuyển thông báo đã được mã hóa.
              </li>
              <li>
                Unreal Speech tạo trước giọng đọc mẫu chỉ từ chữ trong bài học, không kèm dữ liệu
                của bạn.
              </li>
            </ul>
          </li>
          <li>
            <strong>Cơ quan nhà nước</strong> khi pháp luật yêu cầu.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "retention",
    title: "5. Lưu trữ bao lâu",
    Icon: Clock,
    body: (
      <>
        <ul>
          <li>
            Khi bạn rời lớp hoặc được giáo viên xóa khỏi lớp, kết quả đã nộp vẫn được giữ để giáo
            viên xem báo cáo và để khôi phục nếu bạn vào lại lớp.
          </li>
          <li>
            Khi giáo viên xóa một bài tập, bài nằm trong Thùng rác của lớp: bạn không còn thấy bài
            đó, còn bài đã nộp và điểm được giữ để khôi phục được. Tệp Tải dữ liệu của tôi vẫn có
            các bài nộp này.
          </li>
          <li>
            Tài khoản và dữ liệu được giữ cho tới khi bạn xóa tài khoản. Khi xóa:
            <ul>
              <li>
                Bị xóa ngay: họ tên, email, cách đăng nhập, cài đặt nhắc học, thiết bị nhận thông
                báo, nhật ký nhắc học đã gửi và lịch sử học được giáo viên nhập vào.
              </li>
              <li>
                Ở lại trong thống kê của lớp dưới tên “Học viên đã xóa”, không còn gắn với bạn: bài
                đã nộp, điểm, lịch sử ôn và điểm danh.
              </li>
            </ul>
          </li>
          <li>
            Chúng tôi không tạo bản sao lưu riêng của cơ sở dữ liệu, nên dữ liệu đã xóa không còn ở
            bản sao nào do chúng tôi giữ.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "your-rights",
    title: "6. Quyền của bạn",
    Icon: Scale,
    body: (
      <>
        <p>
          Bạn có quyền được biết, xem, sửa dữ liệu của mình, yêu cầu xóa, rút lại sự đồng ý, phản
          đối hoặc yêu cầu hạn chế xử lý theo quy định pháp luật.
        </p>
        <ul>
          <li>
            Sửa họ tên và mật khẩu: <Link href="/settings/account">trang Tài khoản</Link>.
          </li>
          <li>
            Xem và tải dữ liệu của bạn: trang Tài khoản, mục Tải dữ liệu của tôi (một tệp JSON).
          </li>
          <li>
            Tắt nhắc học: <Link href="/settings/notifications">mục Nhắc học</Link> của trang Tài
            khoản, hoặc link cuối mỗi email nhắc học, bất kỳ lúc nào.
          </li>
          <li>
            Xóa tài khoản học viên: tự làm ở trang Tài khoản, mục Xóa tài khoản (gõ XÓA để xác
            nhận); không khôi phục được. Tài khoản giáo viên và quản trị viên có lớp, bài học phụ
            thuộc nên gửi yêu cầu về <ContactEmail />.
          </li>
          <li>
            Các yêu cầu khác: gửi về <ContactEmail />; chúng tôi trả lời trong vòng{" "}
            {DATA_REQUEST_DAYS} ngày kể từ khi nhận được thư.
          </li>
        </ul>
      </>
    ),
  },
  {
    id: "under-16",
    title: "7. Người chưa đủ 16 tuổi",
    Icon: Users,
    body: (
      <>
        <p>
          Reng không đặt giới hạn độ tuổi. Người chưa đủ 16 tuổi nên dùng Reng khi cha mẹ hoặc người
          giám hộ biết và đồng ý; cha mẹ có thể gửi thư về <ContactEmail /> để xem hoặc xóa tài
          khoản của con.
        </p>
      </>
    ),
  },
  {
    id: "security",
    title: "8. Bảo mật",
    Icon: Lock,
    body: (
      <>
        <ul>
          <li>Kết nối được mã hóa (HTTPS).</li>
          <li>Cookie đăng nhập không đọc được bằng JavaScript trên trang.</li>
          <li>
            Quyền đọc dữ liệu được kiểm tra ở máy chủ và bằng chính sách truy cập theo từng dòng của
            cơ sở dữ liệu.
          </li>
          <li>Khóa truy cập dịch vụ chỉ nằm ở máy chủ, không gửi xuống trình duyệt.</li>
        </ul>
      </>
    ),
  },
  {
    id: "changes",
    title: "9. Thay đổi chính sách",
    Icon: History,
    body: (
      <>
        <p>
          Khi thay đổi quan trọng, chúng tôi thông báo trên trang trước khi áp dụng và ghi ngày có
          hiệu lực ở đầu chính sách. Đọc cùng <Link href="/terms">Điều khoản sử dụng</Link>.
        </p>
      </>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <LegalDocument
      path="/privacy"
      title="Chính sách quyền riêng tư"
      lead="Reng thu thập những gì, dùng vào việc gì, ai xem được, lưu bao lâu và bạn có quyền gì với dữ liệu của mình."
      summary={SUMMARY}
      sections={SECTIONS}
    />
  );
}
