"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ClipboardList,
  GraduationCap,
  History,
  LayoutDashboard,
  School,
  UsersRound,
} from "lucide-react";

const SECTIONS = [
  { href: "/admin", label: "Tổng quan", Icon: LayoutDashboard },
  { href: "/admin/teachers", label: "Giáo viên", Icon: GraduationCap },
  { href: "/admin/classes", label: "Lớp học", Icon: School },
  { href: "/admin/assignments", label: "Bài tập", Icon: ClipboardList },
  { href: "/admin/accounts", label: "Tài khoản", Icon: UsersRound },
  { href: "/admin/activity", label: "Nhật ký", Icon: History },
] as const;

/** The admin pages side by side, so every one is a click from the others. */
export function AdminNav() {
  const pathname = usePathname();
  return (
    <nav className="admin-nav" aria-label="Các mục quản trị">
      {SECTIONS.map(({ href, label, Icon }) => {
        const isCurrent = href === "/admin" ? pathname === href : pathname.startsWith(href);
        return (
          <Link key={href} href={href} aria-current={isCurrent ? "page" : undefined}>
            <Icon size={18} aria-hidden="true" />
            {label}
          </Link>
        );
      })}
    </nav>
  );
}
