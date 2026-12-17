import { readFile } from "node:fs/promises";

import { expect, test } from "@playwright/test";

import { adminClient, findUserId, RUN_ID, signIn, TEACHER } from "./support";

import type { Page } from "@playwright/test";

const BANK_ID = `n5-pause-${RUN_ID}`;

// The repo's N5 mock bank (written in the test's parts, with bundled MP3s) becomes a lesson of the
// E2E teacher, as in exam-center.spec.ts.
async function publishBank() {
  const teacherId = await findUserId(TEACHER.email);
  if (!teacherId) {
    throw new Error("The E2E teacher is missing.");
  }
  const bank = JSON.parse(await readFile("content/review-banks/n5-jlpt-mock.json", "utf8"));
  const published = await adminClient().rpc("publish_lesson", {
    p_lesson_id: BANK_ID,
    p_owner_id: teacherId,
    p_expected_revision: 0,
    p_title: `Đề Reng N5 ${RUN_ID}`,
    p_title_ja: "N5",
    p_summary: "Đề Reng N5",
    p_order_no: 952,
    p_course_id: "n5",
    p_content: bank.content,
  });
  if (published.error) {
    throw published.error;
  }
}

// A self-study class owns its exams, so its owner opens the first N5 exam and takes it.
async function openExam(page: Page, className: string) {
  await signIn(page, TEACHER.email, TEACHER.password, "/teach/classes");
  await page.getByLabel("Tên lớp", { exact: true }).fill(className);
  await page.getByLabel(/Lớp tự học của tôi/).check();
  await page.getByRole("button", { name: "Tạo lớp", exact: true }).click();
  await page.waitForURL(/\/teach\/classes\/[0-9a-f-]{36}$/);
  const classId = page.url().split("/").at(-1) ?? "";
  await page.goto(`/teach/classes/${classId}/assign`);
  await page.locator("#class-lesson").selectOption(BANK_ID);
  await page.getByRole("button", { name: "Lưu vào lớp", exact: true }).click();
  await expect(page.getByText("Đã cập nhật nội dung lớp.")).toBeVisible();
  await page.goto(`/exams?class=${classId}`, { timeout: 60_000 });
  const section = page.locator("section", { has: page.getByRole("heading", { name: className }) });
  await section
    .locator(".exam-library-row", { hasText: "Đề thi thử Reng N5 số 1" })
    .getByRole("button", { name: "Mở đề này" })
    .click();
  await page.waitForURL(/\/exams\?.*(opened|error)=/, { timeout: 60_000 });
  expect(new URL(page.url()).searchParams.get("error")).toBeNull();
  return section;
}

// "Phần 1/3: còn 19:58" or "Thời gian còn lại 1:12:03", in seconds.
async function secondsLeft(page: Page) {
  const text = (await page.getByRole("timer").textContent()) ?? "";
  const clock = /(\d+(?::\d\d)+)\s*$/.exec(text)?.[1] ?? "";
  return clock.split(":").reduce((total, part) => total * 60 + Number(part), 0);
}

test("a learner pauses an exam, finds it waiting and goes on with the clock where it stopped", async ({
  page,
}) => {
  await publishBank();
  const section = await openExam(page, `Tạm dừng N5 ${RUN_ID}`);
  const row = section.locator(".exam-row", { hasText: /Đề thi thử Reng N5 số 1/ });
  await row.getByRole("link", { name: "Làm đề" }).click();
  // The start page tells how to rest before the exam begins.
  await expect(page.locator(".exam-rules")).toContainText("Cần nghỉ giữa chừng: bấm Tạm dừng");
  await page.getByRole("button", { name: "Bắt đầu thi", exact: true }).click();
  await expect(page.locator(".exam-section-head")).toContainText("Phần 1/3: Chữ Hán – từ vựng");
  await expect(page.locator(".question-card")).toHaveCount(21);

  const choice = page.locator("label.choice-option:visible");
  await choice.first().click();
  await expect(page.locator(".save-status")).toContainText("Đã lưu", { timeout: 10_000 });
  const before = await secondsLeft(page);

  // Pausing saves the answer, stops the clock and takes the questions off the page.
  await page.getByRole("button", { name: "Tạm dừng", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Đề đang tạm dừng" })).toBeVisible({
    timeout: 20_000,
  });
  await expect(page.locator(".question-card")).toHaveCount(0);
  await expect(page.getByRole("timer")).toHaveCount(0);
  const facts = page.locator(".exam-paused-facts");
  await expect(facts).toContainText("Phần 1/3: Chữ Hán – từ vựng");
  await expect(facts).toContainText("1/67 câu");
  const left = (await facts.locator("div", { hasText: "Phần này còn" }).textContent()) ?? "";
  const examPath = new URL(page.url()).pathname;

  const submission = await adminClient()
    .from("submissions")
    .select("id, draft_revision, paused_at")
    .eq("assignment_id", examPath.split("/").at(-1) ?? "")
    .single();
  expect(submission.error).toBeNull();
  expect(submission.data?.paused_at).not.toBeNull();
  // The server refuses a save from a tab that still shows the questions.
  const save = await page.request.put(`/api/submissions/${submission.data?.id}/draft`, {
    headers: { Origin: new URL(page.url()).origin },
    data: { revision: submission.data?.draft_revision, draft: { answers: {}, checked: [] } },
  });
  expect(save.status()).toBe(409);
  expect(await save.json()).toMatchObject({ code: "paused" });

  // The clock stands still: the same time is left after the page is loaded again, seconds later.
  await page.waitForTimeout(4000);
  await page.reload();
  await expect(page.locator(".exam-paused-facts")).toContainText(
    (left.match(/\d+:\d\d(?::\d\d)?/) ?? [""])[0],
  );
  // The exam list says it waits, and offers Làm tiếp.
  await page.goto("/exams");
  await page
    .getByRole("navigation", { name: "Lớp và bản in" })
    .getByRole("link", { name: `Tạm dừng N5 ${RUN_ID}` })
    .click();
  await expect(row).toContainText("Đang tạm dừng, đồng hồ chưa chạy");
  await row.getByRole("link", { name: "Làm tiếp" }).click();

  await page.getByRole("button", { name: "Làm tiếp", exact: true }).click();
  await expect(page.locator(".question-card")).toHaveCount(21, { timeout: 20_000 });
  // The answer is kept, and the clock goes on from where it stopped, not from 4 seconds later.
  await expect(page.locator(".attempt-progress")).toContainText("Phần này: đã trả lời 1/21");
  const after = await secondsLeft(page);
  expect(before - after).toBeLessThan(8);
  expect(after).toBeLessThanOrEqual(before);
  const resumed = await adminClient()
    .from("submissions")
    .select("paused_at, paused_total")
    .eq("id", submission.data?.id ?? "")
    .single();
  expect(resumed.data?.paused_at).toBeNull();
  expect(resumed.data?.paused_total).not.toBe("00:00:00");

  // A part handed in early moves the clock into the next one. The listening section runs straight
  // through as in the exam room: it has no pause button, and the server refuses a direct request.
  for (const part of [1, 2]) {
    await page.getByRole("button", { name: "Nộp phần này", exact: true }).click();
    // The part before listening says what is coming: the audio plays at once and cannot be paused.
    const confirm = page.locator(".submit-confirm");
    if (part === 2) {
      await expect(confirm).toContainText("Phần sau là Nghe hiểu");
      await expect(confirm).toContainText("không tạm dừng được");
    } else {
      await expect(confirm).not.toContainText("không tạm dừng được");
    }
    await page.getByRole("button", { name: `Nộp phần ${part}`, exact: true }).click();
    await expect(page.locator(".exam-section-head")).toContainText(`Phần ${part + 1}/3`);
    if (part === 1) {
      // Part 2 can still be paused.
      await expect(page.getByRole("button", { name: "Tạm dừng", exact: true })).toBeEnabled();
    }
  }
  await expect(page.locator(".exam-listening-run")).toBeVisible();
  await expect(page.getByRole("button", { name: "Tạm dừng", exact: true })).toHaveCount(0);
  const refused = await page.request.post(`/api/submissions/${submission.data?.id}/pause`, {
    headers: { Origin: new URL(page.url()).origin },
  });
  expect(refused.status()).toBe(409);
  expect(await refused.json()).toMatchObject({ code: "listening" });
  const running = await adminClient()
    .from("submissions")
    .select("paused_at")
    .eq("id", submission.data?.id ?? "")
    .single();
  expect(running.data?.paused_at).toBeNull();

  await page.getByRole("button", { name: "Nộp bài", exact: true }).click();
  await page.getByRole("button", { name: "Xác nhận nộp", exact: true }).click();
  await page.waitForURL(/\/results/);

  // The result keeps the clips: each listening question plays again beside its answer.
  // The review shows one question at a time; the whole list is one click away.
  await page.getByRole("button", { name: "Cả bài", exact: true }).click();
  const replays = page.locator(".result-row .listening-player");
  await expect(replays).toHaveCount(24);
  await expect(page.getByRole("button", { name: "Nghe lại" })).toHaveCount(24);
  await expect(page.locator("[data-testid='listen-count']")).toHaveCount(0);
  await page.getByRole("link", { name: "Nghe lại từng câu" }).click();
  const first = page.locator("#result-q44");
  await expect(first).toBeInViewport();
  await first.getByRole("button", { name: "Nghe lại" }).click();
  await expect(first.getByRole("button", { name: "Tạm dừng" })).toBeVisible({ timeout: 15_000 });
  await expect(first.getByRole("button", { name: "Lùi 5 giây" })).toBeEnabled();
  // Playing another clip stops the first, so two clips never overlap.
  const second = page.locator("#result-q45");
  await second.getByRole("button", { name: "Nghe lại" }).click();
  await expect(second.getByRole("button", { name: "Tạm dừng" })).toBeVisible({ timeout: 15_000 });
  await expect(first.getByRole("button", { name: /Nghe lại|Phát tiếp/ })).toBeVisible();
});
