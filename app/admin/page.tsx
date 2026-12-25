import {
  BookOpen,
  CirclePause,
  CircleUser,
  ClipboardCheck,
  FileCheck,
  GraduationCap,
  School,
  Users,
} from "lucide-react";
import Link from "next/link";

import { ApprovalSettingForm } from "@/components/admin/approval-setting-form";
import { IconChip } from "@/components/ui/icon-chip";
import { loadAdminOverview, loadPlatformSettings, requireAdmin } from "@/lib/server/admin";
import { toStudyDay } from "@/lib/study-days";

import type { LucideIcon } from "lucide-react";
import type { Tint } from "@/components/ui/icon-chip";

interface AdminStat {
  icon: LucideIcon;
  tint: Tint;
  label: string;
  value: number;
  href: string | null;
}

const DAY_MS = 86_400_000;

export default async function AdminPage() {
  await requireAdmin("/admin");
  const now = new Date();
  const [overview, settings] = await Promise.all([
    loadAdminOverview(toStudyDay(now), new Date(now.getTime() - 7 * DAY_MS).toISOString()),
    loadPlatformSettings(),
  ]);
  const stats: AdminStat[] = [
    {
      icon: GraduationCap,
      tint: "indigo",
      label: "Giáo viên đang dạy",
      value: overview.teachers.active,
      href: "/admin/teachers",
    },
    {
      icon: Users,
      tint: "leaf",
      label: "Học viên đang trong lớp",
      value: overview.activeLearners,
      href: "/admin/accounts?state=student",
    },
    {
      icon: School,
      tint: "bell",
      label: "Lớp đang hoạt động",
      value: overview.activeClasses,
      href: "/admin/classes",
    },
    {
      icon: ClipboardCheck,
      tint: "plum",
      label: "Bài nộp 7 ngày qua",
      value: overview.submissionsLastWeek,
      href: "/admin/assignments",
    },
    {
      icon: CircleUser,
      tint: "indigo",
      label: "Tổng tài khoản",
      value: overview.accounts,
      href: "/admin/accounts",
    },
    {
      icon: CirclePause,
      tint: "bell",
      label: "Giáo viên tạm dừng",
      value: overview.teachers.suspended,
      href: "/admin/teachers",
    },
    { icon: BookOpen, tint: "leaf", label: "Bài học", value: overview.lessons, href: null },
    {
      icon: FileCheck,
      tint: "plum",
      label: "Phiên bản đã xuất bản",
      value: overview.publishedVersions,
      href: null,
    },
  ];
  return (
    <>
      <h1>Quản trị</h1>
      {overview.teachers.pending > 0 && (
        <p className="notice-panel">
          Có {overview.teachers.pending} yêu cầu giảng dạy đang chờ.{" "}
          <Link href="/admin/teachers">Xem và duyệt</Link>
        </p>
      )}
      {overview.expiredTeachers > 0 && (
        <p className="notice-panel">
          {overview.expiredTeachers} giáo viên đã quá hạn thuê nhưng vẫn đang dạy. Hệ thống không tự
          khóa; hãy gia hạn hoặc tạm dừng ở <Link href="/admin/teachers">danh sách giáo viên</Link>.
        </p>
      )}
      <section className="section-block" aria-labelledby="admin-stats">
        <h2 id="admin-stats">Tổng quan</h2>
        <dl className="admin-stats">
          {stats.map((stat) => (
            <div key={stat.label}>
              <dt>
                <IconChip icon={stat.icon} tint={stat.tint} />
                {stat.href ? <Link href={stat.href}>{stat.label}</Link> : stat.label}
              </dt>
              <dd>{stat.value}</dd>
            </div>
          ))}
        </dl>
      </section>
      <section className="section-block" aria-labelledby="admin-settings">
        <h2 id="admin-settings">Đăng ký giáo viên</h2>
        <ApprovalSettingForm isRequired={settings.teacherApprovalRequired} />
      </section>
    </>
  );
}
