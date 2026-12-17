import { readFile } from "node:fs/promises";

import { expect, test } from "@playwright/test";

import { adminClient, findUserId, RUN_ID, signIn, TEACHER } from "./support";

import type { Page } from "@playwright/test";

const BANK_ID = `n5-resrev-${RUN_ID}`;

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

// Picks the first choice of every visible question, so the exam ends with right and wrong answers.
async function answerFirstChoices(page: Page) {
  const cards = page.locator(".question-card");
  const count = await cards.count();
  for (let index = 0; index < count; index += 1) {
    const card = cards.nth(index);
    if (await card.isVisible()) {
      await card.locator("label.choice-option").first().click();
    }
  }
}

test("a learner reviews a finished exam one question at a time, starting from the wrong answers", async ({
  page,
}) => {
  test.setTimeout(300_000);
  await publishBank();
  const section = await openExam(page, `Xem lại N5 ${RUN_ID}`);
  const row = section.locator(".exam-row", { hasText: /Đề thi thử Reng N5 số 1/ });
  await row.getByRole("link", { name: "Làm đề" }).click();
  await page.getByRole("button", { name: "Bắt đầu thi", exact: true }).click();
  // Part 1 answered (some right, some wrong), the other parts left blank (wrong).
  await answerFirstChoices(page);
  for (const part of [1, 2]) {
    await page.getByRole("button", { name: "Nộp phần này", exact: true }).click();
    await page.getByRole("button", { name: `Nộp phần ${part}`, exact: true }).click();
  }
  await expect(page.locator(".exam-listening-run")).toBeVisible();
  await page.getByRole("button", { name: "Nộp bài", exact: true }).click();
  await page.getByRole("button", { name: "Xác nhận nộp", exact: true }).click();
  await page.waitForURL(/\/results/);

  // One question at a time, opened on the first wrong answer; the map shows all 67 by part.
  const review = page.locator(".result-review");
  const current = review.locator(".result-row");
  await expect(current).toHaveCount(1);
  await expect(current).toHaveAttribute("data-correct", "false");
  await expect(review.locator(".result-map-label")).toHaveCount(3);
  await expect(review.locator(".question-map-grid button")).toHaveCount(67);
  const wrongCount = await review.locator('.question-map-grid button[data-state="wrong"]').count();
  expect(wrongCount).toBeGreaterThan(40);
  await expect(review.locator("summary")).toContainText(`${wrongCount} câu sai`);

  // "Câu sai tiếp" skips the right answers; "Câu sau" does not.
  const numberOf = async () => Number((await current.getAttribute("id"))?.replace("result-q", ""));
  const first = await numberOf();
  await review.getByRole("button", { name: "Câu sai tiếp" }).first().click();
  const second = await numberOf();
  expect(second).toBeGreaterThan(first);
  await expect(current).toHaveAttribute("data-correct", "false");
  await review.getByRole("button", { name: "Câu sau" }).first().click();
  expect(await numberOf()).toBe(second + 1);
  await review.getByRole("button", { name: "Câu trước" }).first().click();
  expect(await numberOf()).toBe(second);

  // The map jumps to any question and the address keeps the place; the arrows step on from there.
  await review.getByRole("button", { name: /^Câu 58, / }).click();
  await expect(review.locator("#result-q58")).toBeVisible();
  await expect(page).toHaveURL(/#result-q58$/);
  await page.keyboard.press("ArrowLeft");
  await expect(review.locator("#result-q57")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(review.locator("#result-q58")).toBeVisible();
  // A link to a question opens it, after a reload too, and the report's link goes to the first
  // listening question, which plays again.
  await page.reload();
  await expect(review.locator("#result-q58")).toBeVisible();
  await page.getByRole("link", { name: "Nghe lại từng câu" }).click();
  await expect(review.locator("#result-q44")).toBeVisible();
  await expect(
    review.locator("#result-q44").getByRole("button", { name: "Nghe lại" }),
  ).toBeVisible();

  // "Cả bài" brings the whole list back, and back to one at a time.
  await review.getByRole("button", { name: "Cả bài", exact: true }).click();
  await expect(current).toHaveCount(67);
  await review.getByRole("button", { name: "Từng câu", exact: true }).click();
  await expect(current).toHaveCount(1);

  // The filter narrows the map and the walk to the wrong answers.
  await page
    .getByRole("navigation", { name: "Lọc câu theo kết quả" })
    .getByRole("link", { name: /^Sai/ })
    .click();
  await expect(page).toHaveURL(/outcome=wrong/);
  await expect(review.locator(".question-map-grid button")).toHaveCount(wrongCount);
  await expect(review.locator('.question-map-grid button:not([data-state="wrong"])')).toHaveCount(
    0,
  );
  await expect(current).toHaveAttribute("data-correct", "false");

  const resultsUrl = page.url().split("?")[0].split("#")[0];
  // The mistake book plays a listening question's clip again too, beside its answer.
  await page.goto("/mistakes");
  // A group shows a few mistakes at a time; the listening ones come last.
  const nextPage = page.locator(".mistake-group[open]").getByRole("button", { name: "Sau" });
  while (
    !(await page.locator(".mistake-card .listening-player").first().isVisible()) &&
    (await nextPage.isEnabled())
  ) {
    await nextPage.click();
  }
  await expect(page.locator(".mistake-card .listening-player").first()).toBeVisible();
  await expect(
    page.locator(".mistake-card").getByRole("button", { name: "Nghe lại" }).first(),
  ).toBeVisible();

  // A phone keeps one question at a time, with the map folded and the walking buttons below it.
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto(resultsUrl);
  await expect(review.locator("details.result-map")).not.toHaveAttribute("open", "");
  await expect(review.getByRole("button", { name: "Cả bài", exact: true })).toBeHidden();
  await expect(review.getByRole("navigation", { name: "Chuyển câu (trên)" })).toBeHidden();
  await expect(review.getByRole("navigation", { name: "Chuyển câu (dưới)" })).toBeVisible();
  await expect(current).toHaveCount(1);
});
