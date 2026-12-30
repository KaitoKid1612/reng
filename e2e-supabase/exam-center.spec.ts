import { readFile } from "node:fs/promises";

import { expect, test } from "@playwright/test";

import { toVietnamInput } from "../lib/vietnam-time";

import {
  RUN_ID,
  TEACHER,
  adminClient,
  createConfirmedStudent,
  findUserId,
  openTab,
  signIn,
} from "./support";

import type { Page } from "@playwright/test";

const BANK_ID = `n5-mock-${RUN_ID}`;
const BANK_FILES = {
  n5: "content/review-banks/n5-jlpt-mock.json",
  n3: "content/review-banks/n3-jlpt-mock-standard.json",
};

// One of the repo's mock banks (written in the test's parts, with bundled MP3s) becomes a lesson of
// the E2E teacher, published through the same database function as the editor.
async function publishBank(lessonId = BANK_ID, level: keyof typeof BANK_FILES = "n5") {
  const teacherId = await findUserId(TEACHER.email);
  if (!teacherId) {
    throw new Error("The E2E teacher is missing.");
  }
  const label = level.toUpperCase();
  const bank = JSON.parse(await readFile(BANK_FILES[level], "utf8"));
  const published = await adminClient().rpc("publish_lesson", {
    p_lesson_id: lessonId,
    p_owner_id: teacherId,
    p_expected_revision: 0,
    p_title: `Đề Reng ${label} ${RUN_ID}`,
    p_title_ja: label,
    p_summary: `Đề Reng ${label}`,
    p_order_no: 951,
    p_course_id: level,
    p_content: bank.content,
  });
  if (published.error) {
    throw published.error;
  }
}

// A self-study class of the signed-in teacher whose only lesson is the bank; the page ends on the
// class's assign page.
async function createClassWithBank(page: Page, className: string, bankId: string) {
  await page.goto("/teach/classes");
  await page.getByLabel("Tên lớp", { exact: true }).fill(className);
  await page.getByLabel(/Lớp tự học của tôi/).check();
  await page.getByRole("button", { name: "Tạo lớp", exact: true }).click();
  await page.waitForURL(/\/teach\/classes\/[0-9a-f-]{36}$/);
  const classId = page.url().split("/").at(-1) ?? "";
  await page.goto(`/teach/classes/${classId}/assign`);
  await page.locator("#class-lesson").selectOption(bankId);
  await page.getByRole("button", { name: "Lưu vào lớp", exact: true }).click();
  await expect(page.getByText("Đã cập nhật nội dung lớp.")).toBeVisible();
  return classId;
}

test("a self-study learner opens Reng's N5 exams from the library and starts one", async ({
  page,
}) => {
  await publishBank();
  await signIn(page, TEACHER.email, TEACHER.password, "/teach/classes");
  const className = `Tự ôn N5 ${RUN_ID}`;
  const classId = await createClassWithBank(page, className, BANK_ID);
  // The exam form previews the real N5 test for a bank written in its parts.
  await openTab(page, "Thi thử JLPT");
  const form = page.locator("section", {
    has: page.getByRole("heading", { name: "Thi thử JLPT", exact: true }),
  });
  await expect(form.getByRole("status")).toContainText(
    "67 câu, một lượt làm: 21 câu chữ Hán – từ vựng, 22 câu ngữ pháp – đọc hiểu, 24 câu nghe hiểu.",
  );

  await page.getByRole("link", { name: "Luyện đề", exact: true }).click();
  // The first visit compiles the page on the dev server.
  await page.waitForURL(/\/exams$/, { timeout: 60_000 });
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Luyện đề JLPT");
  // Each class has its own tab, so the page stays short however many classes there are.
  const tabs = page.getByRole("navigation", { name: "Lớp và bản in" });
  await tabs.getByRole("link", { name: className }).click();
  const section = page.locator("section", { has: page.getByRole("heading", { name: className }) });
  await expect(section).toContainText("Lớp chưa mở đề nào.");
  // The bank offers Reng's fixed exam and the exams composed from it, each on its own row.
  const fixed = section.locator(".exam-library-row", { hasText: "Đề thi thử Reng N5 số 1" });
  await expect(fixed).toBeVisible();
  const library = section.locator(".exam-library-row", { hasText: /Đề Reng N5 số \d/ });
  await expect(library).toContainText("Đề Reng N5 số 1");
  // Every row prints, the bank's next exam too: the copy printed before opening is that exam.
  await library.getByRole("link", { name: "Bản in" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Đề Reng N5 số 1");
  const questions = page.locator(".exam-print .exam-print-question");
  await expect(questions).toHaveCount(67);
  const printedBeforeOpening = await questions.allInnerTexts();
  await page.goto(`/exams?class=${classId}`);
  // A double click opens one exam, not two: the library below still counts 2 left.
  await library.getByRole("button", { name: "Mở đề này" }).dblclick();
  await page.waitForURL(/\/exams\?.*(opened|error)=/, { timeout: 60_000 });
  expect(new URL(page.url()).searchParams.get("error")).toBeNull();
  // The notice sits in the class the page lands on, not at the top of a long page.
  await expect(section.getByText("Đã mở đề mới.")).toBeInViewport();

  const row = section.locator(".exam-row", { hasText: /Đề Reng N5 số 1/ });
  await expect(row).toContainText("Đề Reng N5");
  await expect(row).toContainText("90 phút");
  // An exam from the library has no closing time.
  await expect(row).not.toContainText("Đóng");
  await expect(library).toContainText("Đề Reng N5 số 2");
  await expect(section.locator(".exam-row")).toHaveCount(1);
  await row.getByRole("link", { name: "Bản in" }).click();
  await expect(questions).toHaveCount(67);
  expect(await questions.allInnerTexts()).toEqual(printedBeforeOpening);
  await page.goto(`/exams?class=${classId}`);

  await row.getByRole("link", { name: "Làm đề" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Đề Reng N5 số 1");
  await expect(page.getByText(/67 câu/).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Bắt đầu thi" })).toBeVisible();
});

test("a class owner opens the fixed Reng exam once and prints its booklets; a learner cannot", async ({
  page,
  browser,
}) => {
  const bankId = `${BANK_ID}-fixed`;
  await publishBank(bankId);
  await signIn(page, TEACHER.email, TEACHER.password, "/teach/classes");
  const className = `Đề cố định N5 ${RUN_ID}`;
  const classId = await createClassWithBank(page, className, bankId);

  await page.goto(`/exams?class=${classId}`, { timeout: 60_000 });
  const section = page.locator("section", { has: page.getByRole("heading", { name: className }) });
  const fixed = section.locator(".exam-library-row", { hasText: "Đề thi thử Reng N5 số 1" });
  await fixed.getByRole("button", { name: "Mở đề này" }).click();
  await page.waitForURL(/\/exams\?.*(opened|error)=/, { timeout: 60_000 });
  expect(new URL(page.url()).searchParams.get("error")).toBeNull();
  await expect(section.locator(".exam-row", { hasText: /Đề thi thử Reng N5 số 1/ })).toContainText(
    "90 phút",
  );
  // Opened once: it leaves the library; its 67 questions count as asked, so the bank keeps 2 exams
  // and still numbers its own exams from 1.
  await expect(fixed).toHaveCount(0);
  const bank = section.locator(".exam-library-row", { hasText: /Đề Reng N5 số \d/ });
  await expect(bank).toContainText("Đề Reng N5 số 1");

  await page.goto("/exams/print/reng-n5-1");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Đề thi thử Reng N5 số 1");
  const sheet = page.locator(".exam-print");
  await expect(sheet).toContainText("Đề thi thử do Reng biên soạn, không phải đề thi thật.");
  await expect(sheet.locator(".exam-print-question")).toHaveCount(67);
  await expect(sheet.locator(".exam-print-qr")).toHaveCount(24);
  // The learner's booklet holds no answer; only the toolbar names the teacher's booklets.
  const learnerText = (await sheet.locator(".exam-print-section").allInnerTexts()).join("\n");
  expect(learnerText).not.toContain("Đáp án");
  await expect(sheet.locator(".exam-print-key-answer")).toHaveCount(0);
  await page.getByRole("link", { name: "Đáp án và giải thích" }).click();
  await expect(page.locator(".exam-print-key-row")).toHaveCount(67);
  await expect(page.getByRole("button", { name: "In / Lưu PDF" })).toBeVisible();

  // The print list on the exam page offers every booklet of the official tests too: 4 at N5,
  // 10 at N4 and the two Reng N3 exams.
  await page.goto("/exams");
  const tabs = page.getByRole("navigation", { name: "Lớp và bản in" });
  await tabs.getByRole("link", { name: "Bản in", exact: true }).click();
  await page.waitForURL(/\/exams\?view=print$/, { timeout: 30_000 });
  const prints = page.locator("section", {
    has: page.getByRole("heading", { name: "Bản in đề JLPT" }),
  });
  await expect(prints.locator(".exam-library-row")).toHaveCount(16);
  await expect(prints.locator(".exam-library-row:visible")).toHaveCount(8);
  await prints.getByRole("searchbox").fill("N4 2025");
  await expect(prints.locator(".exam-library-row:visible")).toHaveCount(2);

  const email = `print-learner-${RUN_ID}-${Date.now()}@reng.local`;
  await createConfirmedStudent(email, "learner-password-1", "Học viên in");
  const learner = await browser.newPage();
  await signIn(learner, email, "learner-password-1", "/exams/print/reng-n5-1?booklet=answers");
  await expect(learner.locator(".notice-panel")).toContainText("Chỉ giáo viên và chủ lớp");
  await expect(learner.locator(".exam-print")).toHaveCount(0);
  await learner.goto("/exams");
  await expect(learner.getByRole("heading", { name: "Bản in đề JLPT" })).toHaveCount(0);
  await learner.close();
});

test("a self-study learner takes an exam part by part, then takes it again as a new exam", async ({
  page,
}) => {
  const bankId = `${BANK_ID}-retake`;
  await publishBank(bankId);
  await signIn(page, TEACHER.email, TEACHER.password, "/teach/classes");
  const className = `Làm lại N5 ${RUN_ID}`;
  const classId = await createClassWithBank(page, className, bankId);

  await page.goto(`/exams?class=${classId}`, { timeout: 60_000 });
  const section = page.locator("section", { has: page.getByRole("heading", { name: className }) });
  const bank = section.locator(".exam-library-row", { hasText: /Đề Reng N5 số \d/ });
  await bank.getByRole("button", { name: "Mở đề này" }).click();
  await page.waitForURL(/\/exams\?.*(opened|error)=/, { timeout: 60_000 });
  expect(new URL(page.url()).searchParams.get("error")).toBeNull();
  const first = section.locator(".exam-row", { hasText: /Đề Reng N5 số 1/ });
  // Not taken yet: no second copy on offer.
  await expect(first.getByRole("button", { name: "Mở lại" })).toHaveCount(0);

  await first.getByRole("link", { name: "Làm đề" }).click();
  await page.getByRole("button", { name: "Bắt đầu thi", exact: true }).click();
  await expect(page.locator(".exam-section-head")).toContainText("Phần 1/3");
  await expect(page.locator(".question-card")).toHaveCount(21);
  for (const part of [1, 2]) {
    await page.getByRole("button", { name: "Nộp phần này", exact: true }).click();
    await page.getByRole("button", { name: `Nộp phần ${part}`, exact: true }).click();
    await expect(page.locator(".exam-section-head")).toContainText(`Phần ${part + 1}/3`);
  }
  await expect(page.locator(".question-card")).toHaveCount(24);
  await page.getByRole("button", { name: "Nộp bài", exact: true }).click();
  await page.getByRole("button", { name: "Xác nhận nộp", exact: true }).click();
  await page.waitForURL(/\/results/);
  await expect(page.locator(".jlpt-total")).toContainText("/180 điểm");

  // The owner takes the same exam again: a new exam with a new number, the first result kept.
  const examPath = new URL(page.url()).pathname.replace(/\/results$/, "");
  await page.goto(examPath);
  await expect(page.getByText("Bạn đã nộp đề này.")).toBeVisible();
  await page.getByRole("button", { name: "Làm lại đề này", exact: true }).click();
  await page.waitForURL(/\/exams\?.*(opened|error)=/, { timeout: 60_000 });
  expect(new URL(page.url()).searchParams.get("error")).toBeNull();
  const retake = section.locator(".exam-row", { hasText: /Đề Reng N5 số 1 — lần 2/ });
  await expect(retake.getByRole("link", { name: "Làm đề" })).toBeVisible();
  const original = section.locator(".exam-row").filter({ hasNotText: "lần 2" });
  await expect(original).toContainText("/180");
  await expect(original.getByRole("button", { name: "Mở lại" })).toBeVisible();
  // A retake is not a new exam from the bank: the bank still offers its second exam next.
  await expect(bank).toContainText("Đề Reng N5 số 2");
});

test("a class with Reng's N3 bank opens both fixed N3 exams from its library", async ({ page }) => {
  const bankId = `n3-mock-${RUN_ID}`;
  await publishBank(bankId, "n3");
  await signIn(page, TEACHER.email, TEACHER.password, "/teach/classes");
  const className = `Đề cố định N3 ${RUN_ID}`;
  const classId = await createClassWithBank(page, className, bankId);
  const section = page.locator("section", { has: page.getByRole("heading", { name: className }) });
  for (const title of ["Đề thi thử Reng N3 số 1", "Đề thi thử Reng N3 số 2"]) {
    await page.goto(`/exams?class=${classId}`, { timeout: 60_000 });
    await section
      .locator(".exam-library-row", { hasText: title })
      .getByRole("button", { name: "Mở đề này" })
      .click();
    await page.waitForURL(/\/exams\?.*(opened|error)=/, { timeout: 60_000 });
    expect(new URL(page.url()).searchParams.get("error")).toBeNull();
    await expect(section.locator(".exam-row", { hasText: title })).toContainText("140 phút");
  }
  await section
    .locator(".exam-row", { hasText: "Đề thi thử Reng N3 số 2" })
    .getByRole("link", { name: "Làm đề" })
    .click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Đề thi thử Reng N3 số 2");
  await expect(page.getByText(/102 câu/).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Bắt đầu thi" })).toBeVisible();
});

test("daily practice takes its questions from lessons, and from a mock exam only when picked", async ({
  page,
}) => {
  const bankId = `${BANK_ID}-daily`;
  await publishBank(bankId);
  await signIn(page, TEACHER.email, TEACHER.password, "/teach/classes");
  const classId = await createClassWithBank(page, `Luyện ngày N5 ${RUN_ID}`, bankId);
  const status = page.locator(".daily-practice-status");
  const source = page.getByLabel("Lấy câu từ");
  const save = page.getByRole("button", { name: "Lưu", exact: true });
  const today = page.getByRole("button", { name: "Giao bài hôm nay ngay", exact: true });

  // Learners should first meet an exam's questions in the exam, so a class with nothing else gets
  // no daily set and says why.
  await page.goto(`/teach/classes/${classId}`);
  await openTab(page, "Luyện tập hằng ngày");
  await page.getByLabel("Mỗi ngày tự giao").selectOption("20");
  await save.click();
  await expect(status).toContainText("Lớp chỉ có đề thi đang mở, nên Reng chưa giao bài luyện.");
  await today.click();
  await expect(page.getByText(/^Lớp chỉ có đề thi đang mở\. Thêm bài học/)).toBeVisible();

  // A lesson older than the exam is the source as soon as the class has one.
  await page.goto(`/teach/classes/${classId}/assign`);
  await openTab(page, "Nội dung lớp");
  await page.locator("#class-lesson").selectOption("lesson-01");
  await page
    .getByLabel(/^Mở cho học viên từ/)
    .fill(toVietnamInput(new Date(Date.now() - 86_400_000).toISOString()));
  await page.getByRole("button", { name: "Lưu vào lớp", exact: true }).click();
  await expect(page.getByText("Đã cập nhật nội dung lớp.")).toBeVisible();
  await page.goto(`/teach/classes/${classId}`);
  await openTab(page, "Luyện tập hằng ngày");
  await expect(status).toContainText(
    "Đang lấy câu tự động theo tiến độ của lớp: “Làm quen và chào hỏi”",
  );

  // The teacher may still practise with the exam by picking it.
  await source.selectOption(bankId);
  await today.click();
  await expect(page.getByText("Đã giao bài luyện hôm nay (20 câu)")).toBeVisible();
  await expect(status).toContainText(`Đang lấy câu từ “Đề Reng N5 ${RUN_ID}”`);
});

test("a class owner adds a whole JLPT test that ships with Reng and opens it, without a script", async ({
  page,
}) => {
  await signIn(page, TEACHER.email, TEACHER.password, "/teach/classes");
  const className = `Đề có sẵn N4 ${RUN_ID}`;
  await page.getByLabel("Tên lớp", { exact: true }).fill(className);
  await page.getByRole("button", { name: "Tạo lớp", exact: true }).click();
  await page.waitForURL(/\/teach\/classes\/[0-9a-f-]{36}$/);
  const classId = page.url().split("/").at(-1) ?? "";

  await page.goto(`/exams?class=${classId}`, { timeout: 60_000 });
  const section = page.locator("section", { has: page.getByRole("heading", { name: className }) });
  // An empty library shows the tests it can add, unfolded.
  const addable = section.locator(".exam-library-add");
  await expect(addable.locator("summary")).toHaveText("Thêm đề có sẵn của Reng");
  const test202407 = addable.locator(".exam-library-row", {
    hasText: "Đề JLPT N4 tháng 07/2024",
  });
  await addable.getByRole("searchbox").fill("N4 07/2024");
  // A double click adds the test once.
  await test202407.getByRole("button", { name: "Thêm vào thư viện" }).dblclick();
  await page.waitForURL(/\/exams\?.*(added|error)=/, { timeout: 60_000 });
  expect(new URL(page.url()).searchParams.get("error")).toBeNull();
  await expect(section.getByText("Đã thêm đề vào thư viện của lớp.")).toBeVisible();
  // What was added is no longer on offer.
  await addable.locator("summary").click();
  await addable.getByRole("searchbox").fill("N4 07/2024");
  await expect(test202407).toHaveCount(0);

  // The class pins the teacher's own published copy, closed to learners until the real test.
  const pinned = await adminClient()
    .from("class_lessons")
    .select("available_at, lessons!inner(creation_fingerprint)")
    .eq("class_id", classId);
  expect(pinned.error).toBeNull();
  expect(pinned.data).toHaveLength(1);
  expect(pinned.data?.[0].lessons).toMatchObject({
    creation_fingerprint: "jlpt-official:jlpt-n4-2024-07",
  });

  const row = section.locator(".exam-library-row", { hasText: "Đề JLPT N4 tháng 07/2024" }).first();
  await row.getByRole("button", { name: "Mở đề này" }).click();
  await page.waitForURL(/\/exams\?.*(opened|error)=/, { timeout: 60_000 });
  expect(new URL(page.url()).searchParams.get("error")).toBeNull();
  await expect(
    section.locator(".exam-row", { hasText: /Đề JLPT N4 tháng 07\/2024/ }),
  ).toContainText("115 phút");
});
