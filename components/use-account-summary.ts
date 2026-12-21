"use client";

import { usePathname } from "next/navigation";
import { useEffect, useSyncExternalStore } from "react";

import { rememberAccountHint } from "@/lib/account-hint";
import { shouldReadAccount } from "@/lib/account-refresh";

export interface AccountSummary {
  name: string;
  role: "student" | "teacher";
  isAdmin: boolean;
  // Teaches, studies in or self-studies an active Japanese class (for the JLPT countdown).
  hasJapaneseClass: boolean;
}

function parseAccount(data: unknown): AccountSummary | null {
  if (!data || typeof data !== "object" || !("user" in data) || !data.user) {
    return null;
  }
  const user: unknown = data.user;
  if (
    typeof user !== "object" ||
    user === null ||
    !("name" in user) ||
    !("role" in user) ||
    typeof user.name !== "string" ||
    (user.role !== "student" && user.role !== "teacher")
  ) {
    return null;
  }
  return {
    name: user.name,
    role: user.role,
    isAdmin: "isAdmin" in user && user.isAdmin === true,
    hasJapaneseClass: "hasJapaneseClass" in user && user.hasJapaneseClass === true,
  };
}

// One answer for everything on the page that asks (the header, the phone bar, the home page), kept
// while the person moves between pages and read again as lib/account-refresh.ts decides.
let account: AccountSummary | null | undefined;
let loadedAt = 0;
let lastPathname: string | null = null;
let loading: { pathname: string } | null = null;
const listeners = new Set<() => void>();

/** Drops the known account, e.g. when the person signs out; the next page reads it again. */
export function forgetAccountSummary() {
  account = undefined;
  loadedAt = 0;
  listeners.forEach((notify) => notify());
}

function subscribe(onChange: () => void) {
  listeners.add(onChange);
  return () => {
    listeners.delete(onChange);
  };
}

function publish(next: AccountSummary | null) {
  account = next;
  loadedAt = Date.now();
  listeners.forEach((notify) => notify());
}

async function refreshAccount(pathname: string) {
  const previousPathname = lastPathname;
  lastPathname = pathname;
  // Several components ask on the same page; one request answers them all.
  if (loading?.pathname === pathname || previousPathname === pathname) {
    return;
  }
  const isCurrent = !shouldReadAccount({
    hasAnswer: account !== undefined,
    age: Date.now() - loadedAt,
    previousPathname,
    pathname,
  });
  if (!loading && isCurrent) {
    return;
  }
  const request = { pathname };
  loading = request;
  try {
    const response = await fetch("/api/me", { cache: "no-store" });
    const next = parseAccount(response.ok ? await response.json() : null);
    // A newer page asked since; its answer counts.
    if (loading === request) {
      rememberAccountHint(next !== null);
      publish(next);
    }
  } catch {
    if (loading === request) {
      publish(null);
    }
  } finally {
    if (loading === request) {
      loading = null;
    }
  }
}

function readAccount() {
  return account;
}

function readUnknown() {
  return undefined;
}

// Loaded after hydration so static pages stay static and cacheable. Undefined while loading,
// null for guests.
export function useAccountSummary() {
  const pathname = usePathname();
  const current = useSyncExternalStore(subscribe, readAccount, readUnknown);

  useEffect(() => {
    void refreshAccount(pathname);
  }, [pathname]);

  return current;
}
