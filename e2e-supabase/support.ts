import { expect } from "@playwright/test";
import { createClient } from "@supabase/supabase-js";

import { findAuthUserByEmail } from "../lib/auth-users";

import type { Page } from "@playwright/test";

export const TEACHER = {
  email: process.env.E2E_TEACHER_EMAIL ?? "",
  password: process.env.E2E_TEACHER_PASSWORD ?? "",
};
export const RUN_ID = process.env.E2E_RUN_ID ?? "local";

export function adminClient() {
  return createClient(
    process.env.E2E_SUPABASE_URL ?? "",
    process.env.E2E_SUPABASE_SECRET_KEY ?? "",
    {
      auth: { persistSession: false, autoRefreshToken: false },
    },
  );
}

// Many E2E runs leave more than one page of local users, so the lookup reads every page.
export async function findUserId(email: string) {
  return (await findAuthUserByEmail(adminClient().auth.admin, email))?.id;
}

export async function createConfirmedStudent(email: string, password: string, fullName: string) {
  const { error } = await adminClient().auth.admin.createUser({
    email,
    password,
    email_confirm: true,
    user_metadata: { full_name: fullName },
  });
  if (error) {
    throw new Error(`Unable to create ${email}: ${error.message}`);
  }
}

export async function signIn(page: Page, email: string, password: string, nextPath = "") {
  await page.goto(nextPath ? `/sign-in?next=${encodeURIComponent(nextPath)}` : "/sign-in");
  await page.getByLabel("Email", { exact: true }).fill(email);
  await page.getByLabel("Mật khẩu", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Đăng nhập", exact: true }).click();
  await page.waitForURL((url) => url.pathname !== "/sign-in");
}

interface MailpitMessage {
  ID: string;
  Subject: string;
}

export async function listEmails(email: string) {
  const search = await fetch(
    `${process.env.E2E_MAILPIT_URL}/api/v1/search?query=${encodeURIComponent(`to:"${email}"`)}`,
  ).then((response) => response.json() as Promise<{ messages: MailpitMessage[] }>);
  return search.messages;
}

export async function readEmail(id: string) {
  const base = process.env.E2E_MAILPIT_URL ?? "";
  const [detail, headers] = await Promise.all([
    fetch(`${base}/api/v1/message/${id}`).then(
      (response) => response.json() as Promise<{ HTML: string; Text: string }>,
    ),
    fetch(`${base}/api/v1/message/${id}/headers`).then(
      (response) => response.json() as Promise<Record<string, string[]>>,
    ),
  ]);
  return { ...detail, headers };
}

// Reads the newest message for an address from the local Mailpit inbox.
export async function readEmailLink(email: string, subject: string) {
  const base = process.env.E2E_MAILPIT_URL ?? "";
  for (let attempt = 0; attempt < 40; attempt++) {
    const search = await fetch(
      `${base}/api/v1/search?query=${encodeURIComponent(`to:"${email}"`)}`,
    ).then((response) => response.json() as Promise<{ messages: MailpitMessage[] }>);
    const message = search.messages.find((item) => item.Subject === subject);
    if (message) {
      const detail = await fetch(`${base}/api/v1/message/${message.ID}`).then(
        (response) => response.json() as Promise<{ HTML: string }>,
      );
      const href = /href="([^"]+)"/.exec(detail.HTML)?.[1];
      if (!href) {
        throw new Error("The email has no link.");
      }
      return href.replaceAll("&amp;", "&");
    }
    await new Promise((resolve) => setTimeout(resolve, 250));
  }
  throw new Error(`No "${subject}" email for ${email}.`);
}

// Requests teaching on /teach/start and, when the pilot approval setting holds the request,
// approves it the way an operator would. Works whether approval is on or off.
export async function becomeTeacher(page: Page, email: string) {
  await page.goto("/teach/start");
  await page.getByLabel(/Tôi chịu trách nhiệm/).check();
  await page.getByRole("button", { name: /Gửi yêu cầu giảng dạy|Kích hoạt giảng dạy/ }).click();
  const pending = page.getByText("Đã gửi yêu cầu.", { exact: false });
  await Promise.race([page.waitForURL("**/teach"), pending.waitFor()]);
  if (new URL(page.url()).pathname === "/teach") {
    return;
  }
  const id = await findUserId(email);
  const { error } = await adminClient()
    .from("teacher_accounts")
    .update({ status: "active", activated_at: new Date().toISOString() })
    .eq("user_id", id ?? "");
  if (!id || error) {
    throw new Error("Unable to approve the teacher fixture.");
  }
  await page.goto("/teach");
}

/** Opens one part of a page split into tabs. */
export async function openTab(page: Page, label: string) {
  const tab = page.locator(".page-tabs-bar").getByRole("link", {
    name: new RegExp(`^${label}( \\(\\d+\\))?$`),
  });
  await tab.click();
  await expect(tab).toHaveAttribute("aria-current", "true");
}

/** Goes from adding a lesson to the class to giving its questions, with every group unfolded. */
export async function openAssignForm(page: Page) {
  await openTab(page, "Giao bài tập");
  await page
    .locator("details.question-group")
    .evaluateAll((groups) => groups.forEach((group) => group.setAttribute("open", "")));
}

/** Makes a lesson from a Minna starter, found by the search box among the fifty. */
export async function createFromMinnaStarter(page: Page, lesson: number) {
  const panel = page.locator('[data-page-tab="minna"]');
  await panel.getByRole("searchbox").fill(`Bài ${lesson}`);
  await panel.getByRole("button", { name: `Tạo bài ${lesson} từ mẫu`, exact: true }).click();
}

/**
 * Fills "Soạn bài tiếng Nhật từ đầu" on /teach/lessons/new and returns the new lesson's ID, which
 * the server makes from the course and order (the form has no ID field).
 */
export async function createBlankLesson(page: Page, order: number, title: string) {
  await openTab(page, "Soạn tiếng Nhật từ đầu");
  await page.getByLabel("Thứ tự trong khóa", { exact: true }).fill(String(order));
  await page.getByLabel("Tiêu đề tiếng Việt", { exact: true }).fill(title);
  await page.getByRole("button", { name: "Tạo bài và mở trình soạn", exact: true }).click();
  await page.waitForURL(/\/teach\/lessons\/[a-z0-9-]+\/edit$/);
  const lessonId = /\/teach\/lessons\/([a-z0-9-]+)\/edit$/.exec(new URL(page.url()).pathname)?.[1];
  if (!lessonId) {
    throw new Error(`No lesson ID in ${page.url()}`);
  }
  return lessonId;
}
