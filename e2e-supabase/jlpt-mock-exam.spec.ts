import { readFile } from "node:fs/promises";

import { expect, test } from "@playwright/test";

import {
  RUN_ID,
  TEACHER,
  adminClient,
  createConfirmedStudent,
  findUserId,
  openTab,
  signIn,
} from "./support";

const BANK_ID = `jlpt-n5-${RUN_ID}`;
const BANK_TITLE = `Ngân hàng N5 thi thử ${RUN_ID}`;
const learner = {
  email: `jlpt-learner-${RUN_ID}@example.test`,
  password: `pass-jlpt-${RUN_ID}`,
  name: `Lê Thu Hà ${RUN_ID}`,
};

// The repo's N5 review bank (vocabulary, grammar and listening questions with audio) becomes a
// lesson of the E2E teacher, published through the same database function as the editor.
async function publishBank() {
  const admin = adminClient();
  const teacherId = await findUserId(TEACHER.email);
  if (!teacherId) {
    throw new Error("The E2E teacher is missing.");
  }
  const bank = JSON.parse(
    await readFile("content/review-banks/n5-daily-with-listening.json", "utf8"),
  );
  const published = await admin.rpc("publish_lesson", {
    p_lesson_id: BANK_ID,
    p_owner_id: teacherId,
    p_expected_revision: 0,
    p_title: BANK_TITLE,
    p_title_ja: "N5",
    p_summary: "Ngân hàng ôn N5",
    p_order_no: 950,
    p_course_id: "n5",
    p_content: bank.content,
  });
  if (published.error) {
    throw published.error;
  }
}

test("a teacher gives a timed N5 mock exam and a learner sees section results", async ({
  page,
  browser,
}) => {
  await publishBank();
  await signIn(page, TEACHER.email, TEACHER.password, "/teach/classes");
  await page.getByLabel("Tên lớp", { exact: true }).fill(`Luyện thi N5 ${RUN_ID}`);
  await page.getByRole("button", { name: "Tạo lớp", exact: true }).click();
  await page.waitForURL(/\/teach\/classes\/[0-9a-f-]{36}$/);
  const classId = page.url().split("/").at(-1) ?? "";
  const code = ((await page.locator(".join-code").textContent()) ?? "").replace("-", "");

  await page.goto(`/teach/classes/${classId}/assign`);
  await page.locator("#class-lesson").selectOption(BANK_ID);
  await page.getByRole("button", { name: "Lưu vào lớp", exact: true }).click();
  await expect(page.getByText("Đã cập nhật nội dung lớp.")).toBeVisible();
  await openTab(page, "Thi thử JLPT");
  const exam = page.locator("section", {
    has: page.getByRole("heading", { name: "Thi thử JLPT", exact: true }),
  });
  await expect(exam.getByRole("status")).toContainText(
    "Đề gồm 25 câu chữ Hán – từ vựng, 20 câu ngữ pháp – đọc hiểu, 20 câu nghe hiểu: 65 câu",
  );
  // The daily bank lacks the test's parts: the teacher sees the exam is not a real test's shape.
  await expect(exam.getByRole("status")).toContainText(
    "Không theo cấu trúc đề thật (65 câu, đề N5 thật có 67 câu)",
  );
  await expect(exam.getByLabel("Thời gian làm bài (phút)")).toHaveValue("90");
  await exam.getByLabel("N4", { exact: true }).check();
  await expect(exam.getByLabel("Thời gian làm bài (phút)")).toHaveValue("115");
  await exam.getByLabel("N5", { exact: true }).check();
  await exam.getByRole("button", { name: "Giao đề thi thử", exact: true }).click();
  await page.waitForURL(/\/teach\/classes\/[0-9a-f-]{36}\?assigned=[0-9a-f-]{36}/);
  const examId = new URL(page.url()).searchParams.get("assigned") ?? "";
  await expect(page.getByText("Thi thử JLPT N5 (90 phút)").first()).toBeVisible();

  await createConfirmedStudent(learner.email, learner.password, learner.name);
  const context = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const learnerPage = await context.newPage();
  await signIn(learnerPage, learner.email, learner.password);
  await learnerPage.goto("/join-class");
  await learnerPage.getByLabel("Mã lớp", { exact: true }).fill(code);
  await learnerPage.getByRole("button", { name: "Vào lớp", exact: true }).click();
  await learnerPage.waitForURL(`**/classes/${classId}`);

  await learnerPage.goto(`/assignments/${examId}`);
  // The start page lists the three timed parts of the real N5 test.
  await expect(learnerPage.getByText(/90 phút, 3 phần/)).toBeVisible();
  const plan = learnerPage.locator(".exam-part-plan li");
  await expect(plan).toHaveCount(3);
  await expect(plan.nth(0)).toContainText("Chữ Hán – từ vựng");
  await expect(plan.nth(0)).toContainText("25 câu · 20 phút");
  await expect(plan.nth(1)).toContainText("20 câu · 40 phút");
  await expect(plan.nth(2)).toContainText("20 câu · 30 phút");
  await expect(learnerPage.getByText(/Phần nghe phát liền một mạch/)).toBeVisible();
  await expect(learnerPage.getByText(/không theo đúng cấu trúc đề thật/)).toBeVisible();
  await learnerPage.getByRole("button", { name: "Bắt đầu thi", exact: true }).click();
  // Each part has its own clock and shows only its own questions.
  await expect(learnerPage.locator(".exam-section-head")).toContainText(
    "Phần 1/3: Chữ Hán – từ vựng",
  );
  await expect(learnerPage.getByRole("timer")).toContainText(/Phần 1\/3: còn (20:00|19:\d\d)/);
  await expect(learnerPage.locator(".exam-pacing")).toHaveText("Hết giờ tự sang phần 2");
  // One question at a time renders only that question.
  await expect(learnerPage.locator(".question-card")).toHaveCount(1);
  await expect(learnerPage.locator(".attempt-progress")).toContainText("Phần này: đã trả lời 0/25");
  await expect(learnerPage.locator(".listening-player")).toHaveCount(0);
  const choice = learnerPage.locator("label.choice-option:visible");
  if (await choice.count()) {
    await choice.first().click();
  } else {
    await learnerPage.locator('input[type="text"]:visible').first().fill("がっこう");
  }
  await expect(learnerPage.locator(".save-status")).toContainText("Đã lưu", { timeout: 10_000 });
  await expect(learnerPage.locator(".attempt-progress")).toContainText("Phần này: đã trả lời 1/25");
  // Handing a part in early opens the next one at once, with its full minutes.
  for (const [part, name, minutes] of [
    [1, "Ngữ pháp – đọc hiểu", "40"],
    [2, "Nghe hiểu", "30"],
  ] as const) {
    await learnerPage.getByRole("button", { name: "Nộp phần này", exact: true }).click();
    await learnerPage.getByRole("button", { name: `Nộp phần ${part}`, exact: true }).click();
    await expect(learnerPage.locator(".exam-section-head")).toContainText(
      `Phần ${part + 1}/3: ${name}`,
    );
    await expect(learnerPage.getByRole("timer")).toContainText(
      new RegExp(`Phần ${part + 1}/3: còn (${minutes}:00|${Number(minutes) - 1}:\\d\\d)`),
    );
  }
  await expect(learnerPage.locator(".exam-steps li[data-state='done']")).toHaveCount(2);
  // Like the exam room, the listening part plays as one run: no player on the questions, each
  // clip once, a few seconds to answer, then the next by itself.
  await expect(learnerPage.locator(".listening-player")).toHaveCount(0);
  // The question on screen says its clip plays in the run (one question is rendered at a time).
  await expect(learnerPage.locator(".question-card .listening-run-note")).toHaveCount(1);
  await expect(learnerPage.locator(".attempt-progress")).toContainText("/20");
  await expect(learnerPage.locator(".exam-listening-run")).toContainText(/phần nghe|câu 46/i);
  await learnerPage.getByRole("button", { name: "Nộp bài", exact: true }).click();
  await learnerPage.getByRole("button", { name: "Xác nhận nộp", exact: true }).click();
  await learnerPage.waitForURL(/\/results/);
  // The result reads like a JLPT score report: the total, then each scored part against its line.
  const results = learnerPage.locator(".jlpt-result");
  await expect(results.locator(".jlpt-meter")).toHaveCount(3);
  for (const section of [
    "Chữ Hán – từ vựng (文字・語彙)",
    "Ngữ pháp – đọc hiểu (文法・読解)",
    "Nghe hiểu (聴解)",
  ]) {
    await expect(results.locator(".jlpt-section-list")).toContainText(section);
  }
  await expect(results).toContainText("/180 điểm (ước tính)");
  await expect(results).toContainText("Đỗ N5 cần tổng từ 80/180 và mỗi phần không dưới điểm sàn.");
  await expect(results).toContainText("không theo đúng cấu trúc đề thật");
  await expect(learnerPage.locator(".result-summary")).toHaveCount(0);
  const total = (await results.locator(".jlpt-total strong").textContent()) ?? "";
  // The single attempt is used: the exam page offers the results, not a new attempt.
  await learnerPage.goto(`/assignments/${examId}`);
  await expect(learnerPage.getByRole("button", { name: "Bắt đầu thi" })).toHaveCount(0);
  await expect(learnerPage.getByText("Bạn đã nộp đề này.")).toBeVisible();
  // Only the class owner may give the exam again; a learner of a taught class may not.
  await expect(learnerPage.getByRole("button", { name: "Làm lại đề này" })).toHaveCount(0);

  // Progress and the teacher's learner page list the exam with the result page's estimate.
  const historyOf = (target: typeof page) =>
    target.locator("section", {
      has: target.getByRole("heading", { name: "Thi thử JLPT", exact: true }),
    });
  await learnerPage.goto("/progress");
  await openTab(learnerPage, "Thi thử JLPT");
  const learnerRow = historyOf(learnerPage).locator("tbody tr");
  await expect(learnerRow).toHaveCount(1);
  await expect(learnerRow.locator('[data-label="Tổng"]')).toHaveText(`${total.trim()}/180`);
  await expect(learnerRow.locator('[data-label="Kết quả"]')).toContainText("Chưa đỗ");
  await learnerRow.getByRole("link").click();
  await learnerPage.waitForURL(`**/assignments/${examId}/results`);
  await context.close();

  await page.goto(`/teach/classes/${classId}`);
  // The roster, not the Thi thử JLPT table, which lists the learner too.
  await page
    .getByRole("region", { name: "Học viên", exact: true })
    .getByRole("row", { name: new RegExp(learner.name) })
    .getByRole("link", { name: learner.name })
    .click();
  await page.waitForURL(/\/students\//);
  await openTab(page, "Thi thử JLPT");
  await expect(historyOf(page).locator('tbody [data-label="Tổng"]')).toHaveText(
    `${total.trim()}/180`,
  );
});
