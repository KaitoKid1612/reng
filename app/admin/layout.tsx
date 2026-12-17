import { AdminNav } from "@/components/admin/admin-nav";
import { getCurrentAccount } from "@/lib/server/account";
import { isPlatformAdmin } from "@/lib/server/admin";

import type { Metadata } from "next";
import type { ReactNode } from "react";

export const metadata: Metadata = {
  title: { default: "Quản trị", template: "%s | Quản trị Reng" },
  robots: { index: false, follow: false },
};

interface AdminLayoutProps {
  readonly children: ReactNode;
}

// Each page checks the admin itself (requireAdmin). The navigation shows only to admins, so the
// 404 everyone else gets does not give the console away.
export default async function AdminLayout({ children }: AdminLayoutProps) {
  const account = await getCurrentAccount();
  const isAdmin = account !== null && (await isPlatformAdmin(account.id));
  return (
    <>
      {isAdmin && <AdminNav />}
      {children}
    </>
  );
}
