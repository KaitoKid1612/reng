import { expect, test } from "@playwright/test";

import { toVietnamDate } from "../lib/daily-practice";

import {
  RUN_ID,
  becomeTeacher,
  createConfirmedStudent,
  createFromMinnaStarter,
  openAssignForm,
  openTab,
  readEmailLink,
  signIn,
} from "./support";

import type { Browser, Locator, Page } from "@playwright/test";

test.describe.configure({ mode: "serial" });

const teacher = {
  email: `minna-teacher-${RUN_ID}@example.test`,
  password: `minna-teach-${RUN_ID}`,
  name: `Thầy Việt ${RUN_ID}`,
};
const learner = {
  email: `minna-learner-${RUN_ID}@example.test`,
  password: `minna-learn-${RUN_ID}`,
  name: `Phạm Thu Trang ${RUN_ID}`,
};
const LESSON_TITLE = "Bài 11 – Đếm số lượng, thời gian và số lần";
const CLASS_NAME = `Minna sơ cấp ${RUN_ID}`;
const ASSIGNMENT_TITLE = `Luyện bài 11 ${RUN_ID}`;
const CHOICE_PROMPT = "いすが 8（　　）あります。";
const FILL_PROMPT = "Viết cách đọc bằng hiragana: 2人";
// The answer ends in ん, which a learner usually types as a single final n.
const FINAL_N_PROMPT = "Viết cách đọc bằng hiragana: 4人";
const todayInVietnam = toVietnamDate(new Date());
const DAILY_TITLE = `Luyện tập hằng ngày ${todayInVietnam.slice(8, 10)}/${todayInVietnam.slice(5, 7)}`;
const state = { lessonId: "", classId: "", code: "" };

async function teacherPage(browser: Browser) {
  const page = await (await browser.newContext()).newPage();
  await signIn(page, teacher.email, teacher.password, "/teach");
  return page;
}

async function runMorningJob(page: Page) {
  const response = await page.request.get("/api/cron/daily-practice", {
    headers: { Authorization: `Bearer ${process.env.E2E_CRON_SECRET}` },
  });
  expect(response.status()).toBe(200);
  expect(await response.json()).toMatchObject({ failed: 0 });
}

// A full load each time: a hash-only jump right after a fragment step can lose the race with
// the deck writing its own position back into the URL.
async function openSlide(page: Page, position: number) {
  await page.goto("about:blank");
  await page.goto(`/lessons/${state.lessonId}/slide#${position}`);
  await expect(page.getByTestId("slide-counter")).toHaveText(`${position} / 41`);
  return page.locator(".reveal section.present");
}

// One question shows at a time: step back to the first question, then forward until the field
// is on screen.
async function showQuestion(page: Page, field: Locator) {
  const nav = page.locator(".question-nav");
  const previous = nav.getByRole("button", { name: "Câu trước", exact: true });
  while (await previous.isEnabled()) {
    await previous.click();
  }
  for (let step = 0; step < 10 && !(await field.isVisible()); step += 1) {
    await nav.getByRole("button", { name: "Câu sau", exact: true }).click();
  }
  await expect(field).toBeVisible();
}

test("a teacher starts Minna lesson 11 from the starter, publishes and presents it", async ({
  browser,
}) => {
  await createConfirmedStudent(teacher.email, teacher.password, teacher.name);
  const page = await (await browser.newContext()).newPage();
  const consoleErrors: string[] = [];
  page.on("console", (message) => {
    if (message.type() === "error") {
      consoleErrors.push(message.text());
    }
  });
  await signIn(page, teacher.email, teacher.password, "/teach/start");
  await becomeTeacher(page, teacher.email);
  await page.getByRole("link", { name: "Tạo bài mới", exact: true }).click();
  await createFromMinnaStarter(page, 11);
  await page.waitForURL(/\/teach\/lessons\/[a-z0-9-]+-[0-9]+-[0-9a-f]{6}\/edit$/);
  state.lessonId = page.url().split("/").at(-2) ?? "";
  await expect(page.getByLabel("Tiêu đề tiếng Việt", { exact: true })).toHaveValue(LESSON_TITLE);
  await expect(page.locator(".slide-list-item")).toHaveCount(41);
  // Long slide summaries end in an ellipsis instead of widening the editor on phones.
  await page.setViewportSize({ width: 360, height: 780 });
  const editorFits = await page.evaluate(
    () => document.documentElement.scrollWidth <= window.innerWidth,
  );
  expect(editorFits, "the lesson 11 editor fits a 360px screen").toBe(true);
  await page.setViewportSize({ width: 1280, height: 720 });
  await page.locator(".slide-list-select").filter({ hasText: "Hội thoại 1" }).click();
  await expect(page.getByLabel("Câu tiếng Nhật lượt 1")).toHaveValue(/ご家族\|ごかぞく/);
  await expect(page.locator(".slide-preview ruby").first()).toBeVisible();

  await page.getByRole("button", { name: "Xuất bản", exact: true }).click();
  await expect(page.locator(".editor-status")).toContainText("Đã xuất bản phiên bản mới");
  // The editor refreshes after publishing; leaving mid-refresh aborts its request.
  await expect(page.getByText("Đã xuất bản 1 lần; mỗi lần là một phiên bản.")).toBeVisible();

  const table = await openSlide(page, 13);
  await expect(table.locator(".slide-table tbody tr")).toHaveCount(11);
  await expect(table.locator("th ruby").first()).toContainText("人");
  const drill = await openSlide(page, 18);
  const answer = drill.locator("tbody tr").first().locator("td").last();
  await expect(answer).toHaveClass(/fragment/);
  await expect(answer).not.toHaveClass(/visible/);
  await page.getByRole("button", { name: "Tiếp", exact: true }).click();
  await expect(answer).toHaveClass(/visible/);
  const dialogue = await openSlide(page, 32);
  await expect(dialogue.locator(".slide-dialogue-ja > li")).toHaveCount(6);
  await expect(dialogue.locator("rt").first()).toHaveText("せんせい");
  await page.screenshot({ path: "test-results/minna-dialogue-slide.png", caret: "initial" });
  expect(consoleErrors, "editor and slides render without errors").toEqual([]);
  await page.context().close();
});

test("the teacher opens a Japanese class, pins lesson 11 and assigns practice", async ({
  browser,
}) => {
  const page = await teacherPage(browser);
  await page.goto("/teach/classes");
  await expect(page.getByLabel("Môn học", { exact: true })).toHaveValue("ja-JP");
  await page.getByLabel("Tên lớp", { exact: true }).fill(CLASS_NAME);
  await page.getByLabel("Số học viên tối đa").fill("10");
  await page.getByLabel("Link Google Meet").fill("https://meet.google.com/abc-defg-hij");
  await page.getByRole("button", { name: "Tạo lớp", exact: true }).click();
  await page.waitForURL(/\/teach\/classes\/[0-9a-f-]{36}$/);
  state.classId = page.url().split("/").at(-1) ?? "";
  state.code = ((await page.locator(".join-code").textContent()) ?? "").replace("-", "");

  await page.goto(`/teach/classes/${state.classId}/assign`);
  await page.locator("#class-lesson").selectOption(state.lessonId);
  await page.getByRole("button", { name: "Lưu vào lớp", exact: true }).click();
  await expect(page.getByText("Đã cập nhật nội dung lớp.")).toBeVisible();
  await openAssignForm(page);
  await page.getByLabel("Tiêu đề", { exact: true }).fill(ASSIGNMENT_TITLE);
  await page.getByRole("checkbox", { name: CHOICE_PROMPT }).check();
  await page.getByRole("checkbox", { name: FILL_PROMPT }).check();
  await page.getByRole("checkbox", { name: FINAL_N_PROMPT }).check();
  await page.getByRole("button", { name: "Xem lại trước khi giao", exact: true }).click();
  await page.getByRole("button", { name: "Giao bài cho lớp", exact: true }).click();
  await page.waitForURL(/\/teach\/classes\/[0-9a-f-]{36}\?assigned=[0-9a-f-]{36}/);
  await expect(page.getByRole("heading", { name: ASSIGNMENT_TITLE })).toBeVisible();

  await openTab(page, "Luyện tập hằng ngày");
  const today = page.getByRole("button", { name: "Giao bài hôm nay ngay", exact: true });
  await expect(today).toBeDisabled();
  await page.getByLabel("Mỗi ngày tự giao").selectOption("7");
  await page.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(page.getByText("Đã bật: mỗi sáng 6:00 Reng tự giao 7 câu")).toBeVisible();
  // The form resets after saving; the menu must show the saved size, not the old one.
  await expect(page.getByLabel("Mỗi ngày tự giao")).toHaveValue("7");
  await today.click();
  await expect(page.getByText("Đã giao bài luyện hôm nay (7 câu)")).toBeVisible();
  await openTab(page, "Bài đã giao");
  await expect(page.getByRole("heading", { name: DAILY_TITLE })).toBeVisible();
  await openTab(page, "Luyện tập hằng ngày");
  // The morning job reuses today's assignment instead of creating a second one.
  await runMorningJob(page);
  await today.click();
  await expect(page.getByText("Hôm nay lớp đã có bài luyện (7 câu).")).toBeVisible();
  await openTab(page, "Bài đã giao");
  const dailySet = page.getByRole("heading", { name: DAILY_TITLE });
  await expect(dailySet).toHaveCount(1);

  // Once the teacher deletes today's set the job leaves the day alone, and the button gives another.
  await page
    .getByRole("listitem")
    .filter({ has: dailySet })
    .getByRole("button", { name: /^Sửa hoặc xóa/ })
    .click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Xóa bài", exact: true }).click();
  await dialog.getByRole("button", { name: "Xác nhận xóa", exact: true }).click();
  await expect(dailySet).toHaveCount(0);
  await runMorningJob(page);
  await page.reload();
  await expect(page.getByText("Thùng rác (1)", { exact: true })).toBeVisible();
  await expect(dailySet).toHaveCount(0);
  await openTab(page, "Luyện tập hằng ngày");
  await today.click();
  await expect(page.getByText("Đã giao bài luyện hôm nay (7 câu)")).toBeVisible();
  await openTab(page, "Bài đã giao");
  await expect(dailySet).toHaveCount(1);
  await expect(page.getByText("Thùng rác (1)", { exact: true })).toBeVisible();
  await page.context().close();
});

test("a learner signs up, confirms the email, joins and completes the lesson 11 practice", async ({
  page,
}) => {
  // The invite names the class before the guest makes an account.
  await page.goto(`/join-class?code=${state.code}`);
  await expect(page.getByRole("heading", { name: CLASS_NAME, exact: true })).toBeVisible();
  await page.getByRole("link", { name: "Tạo tài khoản để vào lớp", exact: true }).click();
  await page.waitForURL(/\/sign-up\?next=/);
  await page.getByLabel("Họ tên", { exact: true }).fill(learner.name);
  await page.getByLabel("Email", { exact: true }).fill(learner.email);
  await page.getByLabel("Mật khẩu", { exact: true }).fill(learner.password);
  await page.getByRole("button", { name: "Tạo tài khoản", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Kiểm tra hộp thư của bạn" })).toBeVisible();
  await page.goto(await readEmailLink(learner.email, "Xác nhận email Reng"));
  await page.waitForURL(/\/join-class\?code=/);
  await page.getByRole("button", { name: "Vào lớp", exact: true }).click();
  await page.waitForURL(`**/classes/${state.classId}`);
  await expect(page.getByRole("link", { name: "Vào Google Meet" })).toBeVisible();
  await expect(page.getByRole("link", { name: DAILY_TITLE, exact: true })).toBeVisible();
  // Lesson 11 is the class's only teaching lesson, shown on the course map as the one to learn next.
  await openTab(page, "Bài học");
  await expect(page.getByRole("heading", { name: "Lộ trình khóa học" })).toBeVisible();
  await expect(
    page.locator(".course-stage").getByRole("heading", { name: LESSON_TITLE }),
  ).toBeVisible();

  await page.getByRole("link", { name: "Đọc bài", exact: true }).click();
  await expect(page.getByRole("heading", { name: LESSON_TITLE })).toBeVisible();
  await openTab(page, "Hội thoại");
  await expect(page.getByRole("heading", { name: "Hội thoại", exact: true })).toBeVisible();
  await openTab(page, "Mẫu câu");
  await expect(page.locator(".example-block ruby").first()).toBeVisible();
  await openTab(page, "Bảng và luyện tập");
  // Only the first table starts unfolded; open the first one that has sample sentences.
  const drill = page.locator("details.reader-fold").filter({ hasText: "Xem câu mẫu" }).first();
  if ((await drill.getAttribute("open")) === null) {
    await drill.locator("summary").first().click();
  }
  await expect(drill.getByText("Xem câu mẫu").first()).toBeVisible();
  await page.setViewportSize({ width: 360, height: 780 });
  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  expect(fits, "the reader with wide tables fits a 360px screen").toBe(true);
  await page.setViewportSize({ width: 1280, height: 720 });

  // A wide screen opens the set one question at a time unless the learner chose the whole set.
  await page.evaluate(() => localStorage.removeItem("reng-attempt-view"));
  await page.goto(`/classes/${state.classId}`);
  await page.getByRole("link", { name: ASSIGNMENT_TITLE, exact: true }).click();
  await page.getByRole("button", { name: "Bắt đầu làm bài", exact: true }).click();
  const viewSwitch = page.getByRole("group", { name: "Cách hiện câu hỏi" });
  await expect(viewSwitch.getByRole("button", { name: "Từng câu" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(".question-card:visible")).toHaveCount(1);
  const choice = page.getByRole("radio", { name: "つ", exact: true });
  const reading = page.getByLabel(FILL_PROMPT);
  const finalN = page.getByLabel(FINAL_N_PROMPT);
  await showQuestion(page, choice);
  await choice.check();
  await showQuestion(page, reading);
  await reading.pressSequentially("futari");
  await expect(reading).toHaveValue("ふたり");
  await showQuestion(page, finalN);
  await finalN.pressSequentially("yonin");
  await expect(finalN).toHaveValue("よにn");
  // Leaving the question finishes the pending "n" (its field leaves the page with it).
  await showQuestion(page, reading);
  await expect(finalN).toHaveCount(0);
  await showQuestion(page, finalN);
  await expect(finalN).toHaveValue("よにん");
  // The whole set is one click away, and the browser remembers the choice.
  await viewSwitch.getByRole("button", { name: "Cả bài" }).click();
  await expect(page.locator(".question-card:visible")).toHaveCount(3);
  await page.reload();
  await expect(viewSwitch.getByRole("button", { name: "Cả bài" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(reading).toHaveValue("ふたり");
  // Enter checks a typed practice answer, finishing romaji first.
  await reading.press("Enter");
  await expect(
    page.locator(".question-card").filter({ has: reading }).getByText("Đúng rồi!"),
  ).toBeVisible();
  await expect(page.locator(".save-status")).toContainText("Đã lưu", { timeout: 10_000 });
  await page.getByRole("button", { name: "Nộp bài", exact: true }).click();
  await page.getByRole("button", { name: "Xác nhận nộp", exact: true }).click();
  await page.waitForURL(/\/assignments\/[0-9a-f-]{36}\/results$/);
  await expect(page.locator(".score-ring")).toContainText("100%");
  await expect(page.locator(".result-headline")).toHaveText("Đúng hết, xuất sắc!");
  // The outcome filter narrows the review to wrong or right answers.
  const filter = page.getByRole("navigation", { name: "Lọc câu theo kết quả" });
  await expect(filter.getByRole("link", { name: "Sai 0" })).toBeVisible();
  await filter.getByRole("link", { name: "Đúng 3" }).click();
  await expect(page.getByText("Hiển thị 3 / 3 câu.")).toBeVisible();
  await filter.getByRole("link", { name: "Sai 0" }).click();
  await expect(page).toHaveURL(/outcome=wrong/);
  await expect(page.getByText("Hiển thị 0 / 3 câu.")).toBeVisible();
});

test("the teacher sees the learner's result in the class report", async ({ browser }) => {
  const page = await teacherPage(browser);
  await page.goto(`/teach/classes/${state.classId}`);
  const row = page.getByRole("row", { name: new RegExp(learner.name) });
  // Today's daily practice went out before the learner joined, but on the day they joined, so it
  // counts as theirs: one of two handed in.
  await expect(row).toContainText("1/2");
  await expect(row).toContainText("100%");
  await expect(row).toContainText("Đạt");
  // The learner's page groups answers by assignment and filters them like the results page.
  await row.getByRole("link", { name: learner.name }).click();
  const assignment = page
    .locator("details.student-assignment")
    .filter({ hasText: ASSIGNMENT_TITLE });
  // A plain visit starts folded, with the list of assignments first.
  await expect(assignment).not.toHaveAttribute("open");
  await expect(assignment.locator("summary")).toContainText("0 sai / 3 câu");
  await assignment.locator("summary").click();
  await expect(assignment).toHaveAttribute("open", "");
  await page
    .getByRole("navigation", { name: "Lọc câu theo kết quả" })
    .getByRole("link", { name: "Sai 0" })
    .click();
  await expect(page).toHaveURL(/outcome=wrong/);
  await expect(page.locator(".student-assignment .result-row")).toHaveCount(0);
  await page.context().close();
});

test("the editor folds the class panel until a new version needs a step", async ({ browser }) => {
  const page = await teacherPage(browser);
  await page.goto(`/teach/lessons/${state.lessonId}/edit`);
  const usage = page.locator(".lesson-usage-details");
  await expect(usage.locator("summary")).toHaveText("1 lớp dùng bản mới nhất");
  await expect(usage).not.toHaveAttribute("open");
  await expect(usage.getByRole("link", { name: CLASS_NAME })).toBeHidden();

  await page.getByLabel("Tóm tắt", { exact: true }).fill(`Ôn đếm số lượng ${RUN_ID}`);
  await page.getByRole("button", { name: "Xuất bản", exact: true }).click();
  await expect(page.locator(".editor-status")).toContainText("Đã xuất bản phiên bản mới");
  await expect(usage.locator("summary")).toHaveText("1 lớp dùng bản cũ");
  await expect(usage).toHaveAttribute("open", "");
  await usage.getByRole("button", { name: "Cập nhật lên bản mới nhất", exact: true }).click();
  await expect(page.getByText(`${CLASS_NAME}: đã cập nhật lên bản mới nhất.`)).toBeVisible();
  await expect(usage.locator("summary")).toHaveText("1 lớp dùng bản mới nhất");
  await expect(usage, "a step taken inside never folds the panel").toHaveAttribute("open", "");
  await expect(usage.getByText("Đang dùng bản mới nhất.")).toBeVisible();
  await page.context().close();
});
