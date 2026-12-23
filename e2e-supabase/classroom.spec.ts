import { expect, test } from "@playwright/test";

import { toVietnamInput } from "../lib/vietnam-time";

import {
  RUN_ID,
  TEACHER,
  createConfirmedStudent,
  openAssignForm,
  openTab,
  readEmailLink,
  signIn,
} from "./support";

import type { Browser, Page } from "@playwright/test";

test.describe.configure({ mode: "serial" });

const PRIVATE_EXPLANATION = `PRIVATE_TEST_EXPLANATION_${RUN_ID}`;
const TEST_PROMPT = `Viết “bạn” bằng hiragana ${RUN_ID}`;
const PRACTICE_PROMPT = "わたしは がくせい___。";
const studentA = {
  email: `student-a-${RUN_ID}@example.test`,
  password: `pass-a-${RUN_ID}`,
  name: `Nguyễn Thị Thu Hương ${RUN_ID}`,
};
const studentB = {
  email: `student-b-${RUN_ID}@example.test`,
  password: `pass-b-${RUN_ID}`,
  name: `Trần Minh Khôi ${RUN_ID}`,
};
const state = {
  classA: "",
  classB: "",
  codeA: "",
  codeB: "",
  practiceId: "",
  testId: "",
};

async function newSignedInPage(browser: Browser, email: string, password: string) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await signIn(page, email, password);
  return page;
}

async function createClass(page: Page, name: string) {
  await page.goto("/teach/classes");
  await page.getByLabel("Tên lớp", { exact: true }).fill(name);
  await page.getByRole("button", { name: "Tạo lớp", exact: true }).click();
  await page.waitForURL(/\/teach\/classes\/[0-9a-f-]{36}$/);
  const id = page.url().split("/").at(-1) ?? "";
  const code = ((await page.locator(".join-code").textContent()) ?? "").replace("-", "");
  return { id, code };
}

async function publishAssignment(page: Page) {
  await page.getByRole("button", { name: "Xem lại trước khi giao", exact: true }).click();
  await page.getByRole("button", { name: "Giao bài cho lớp", exact: true }).click();
  await page.waitForURL(/\/teach\/classes\/[0-9a-f-]{36}\?assigned=[0-9a-f-]{36}/);
}

async function assignmentIdByTitle(page: Page, title: string) {
  await page.goto(`/classes/${state.classA}`);
  const href = await page.getByRole("link", { name: title, exact: true }).getAttribute("href");
  return href?.split("/").at(-1) ?? "";
}

async function waitForSaved(page: Page) {
  await expect(page.locator(".save-status")).toContainText("Đã lưu", { timeout: 10_000 });
}

test("teacher creates classes, adds a pinned lesson and publishes practice and test work", async ({
  page,
}) => {
  await signIn(page, TEACHER.email, TEACHER.password, "/teach");
  await expect(page.getByRole("heading", { name: "Giảng dạy", exact: true })).toBeVisible();
  ({ id: state.classA, code: state.codeA } = await createClass(page, `Lớp A ${RUN_ID}`));
  ({ id: state.classB, code: state.codeB } = await createClass(page, `Lớp B ${RUN_ID}`));
  expect(state.codeA).toMatch(/^[A-HJKMNP-Z2-9]{8}$/);

  await page.goto(`/teach/classes/${state.classA}/assign`);
  await page.locator("#class-lesson").selectOption("lesson-01");
  await page.getByRole("button", { name: "Lưu vào lớp", exact: true }).click();
  await expect(page.getByText("Đã cập nhật nội dung lớp.")).toBeVisible();
  await expect(page.locator("#assignment-lesson")).toContainText("Làm quen và chào hỏi");
  await openAssignForm(page);

  await page.getByLabel("Tiêu đề", { exact: true }).fill(`Luyện です ${RUN_ID}`);
  await page.getByRole("checkbox", { name: new RegExp(PRACTICE_PROMPT) }).check();
  await publishAssignment(page);

  await page.goto(`/teach/classes/${state.classA}/assign`);
  await page.getByLabel("Tiêu đề", { exact: true }).fill(`Kiểm tra nhanh ${RUN_ID}`);
  await page.getByRole("radio", { name: "Kiểm tra", exact: true }).check();
  await page
    .getByLabel("Hạn nộp (giờ Việt Nam)")
    .fill(toVietnamInput(new Date(Date.now() + 86_400_000).toISOString()));
  await page.getByRole("button", { name: "Thêm câu điền từ", exact: true }).click();
  await page.getByLabel("Đề bài", { exact: true }).fill(TEST_PROMPT);
  await page.getByLabel(/Các đáp án được chấp nhận/).fill("きみ\nあなた");
  await page.getByLabel("Giải thích đáp án", { exact: true }).fill(PRIVATE_EXPLANATION);
  await publishAssignment(page);
  await expect(page.getByRole("heading", { name: `Kiểm tra nhanh ${RUN_ID}` })).toBeVisible();
});

test("a new learner joins through sign-up, email confirmation and the class code", async ({
  page,
}) => {
  await page.goto("/join-class");
  await page.getByLabel("Mã lớp", { exact: true }).fill(state.codeA.toLowerCase());
  await page.getByRole("button", { name: "Vào lớp", exact: true }).click();
  // A guest sees which class the code opens before making an account.
  await page.waitForURL(/\/join-class\?code=/);
  await expect(page.getByRole("heading", { name: `Lớp A ${RUN_ID}` })).toBeVisible();
  await page.getByRole("link", { name: "Tạo tài khoản để vào lớp", exact: true }).click();
  await page.waitForURL(/\/sign-up\?next=/);
  await page.getByLabel("Họ tên", { exact: true }).fill(studentA.name);
  await page.getByLabel("Email", { exact: true }).fill(studentA.email);
  await page.getByLabel("Mật khẩu", { exact: true }).fill(studentA.password);
  await page.getByRole("button", { name: "Tạo tài khoản", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Kiểm tra hộp thư của bạn" })).toBeVisible();

  await page.goto(await readEmailLink(studentA.email, "Xác nhận email Reng"));
  await page.waitForURL(/\/join-class\?code=/);
  // Back from the email, the page names the class again and one button joins it.
  await expect(page.getByRole("heading", { name: `Lớp A ${RUN_ID}` })).toBeVisible();
  await expect(page.getByLabel("Mã lớp", { exact: true })).toHaveCount(0);
  await page.getByRole("button", { name: "Vào lớp", exact: true }).click();
  await page.waitForURL(`**/classes/${state.classA}`);
  await expect(page.getByRole("heading", { name: `Lớp A ${RUN_ID}` })).toBeVisible();
  // The lesson is the first stage of the course map: not yet taught, so it is the one to learn next.
  await openTab(page, "Bài học");
  const firstStage = page.locator(".course-stage").first();
  await expect(firstStage.getByRole("heading", { name: "Làm quen và chào hỏi" })).toBeVisible();
  await expect(firstStage).toHaveAttribute("data-status", "next");
  await expect(page.getByText("Đã học 0/1 bài")).toBeVisible();
  await page.screenshot({
    path: "test-results/classroom-class-desktop.png",
    fullPage: true,
    caret: "initial",
  });
  state.practiceId = await assignmentIdByTitle(page, `Luyện です ${RUN_ID}`);
  state.testId = await assignmentIdByTitle(page, `Kiểm tra nhanh ${RUN_ID}`);
  expect(state.practiceId).toMatch(/^[0-9a-f-]{36}$/);
});

test("practice feedback, mistake book, two-tab conflict and offline saving", async ({
  page,
  context,
}) => {
  await signIn(page, studentA.email, studentA.password, `/assignments/${state.practiceId}`);
  await page.getByRole("button", { name: "Bắt đầu làm bài", exact: true }).click();
  await page.getByRole("radio", { name: "ます", exact: true }).check();
  await waitForSaved(page);
  await page.getByRole("button", { name: "Kiểm tra câu này", exact: true }).click();
  await expect(page.getByText("Chưa đúng.")).toBeVisible();
  await expect(page.getByRole("radio", { name: /^ます , bạn chọn, chưa đúng$/ })).toBeDisabled();
  await page.getByRole("button", { name: "Nộp bài", exact: true }).click();
  await page.getByRole("button", { name: "Xác nhận nộp", exact: true }).click();
  // With a wrong practice answer the review opens on the mistakes.
  await page.waitForURL(`**/assignments/${state.practiceId}/results?outcome=wrong`);
  await expect(page.locator(".score-ring")).toContainText("0%");
  await expect(page.locator(".result-headline")).toHaveText(/^Còn \d+ điểm nữa là đạt$/);
  await expect(
    page.getByRole("navigation", { name: "Lọc câu theo kết quả" }).locator('[aria-current="true"]'),
  ).toContainText("Sai");

  await page.goto("/mistakes");
  await expect(page.getByText(PRACTICE_PROMPT)).toBeVisible();
  await page.goto("/review");
  // Skipping records nothing: the mistake stays due and comes back in the next session.
  await page.getByRole("button", { name: "Bỏ qua câu này", exact: true }).click();
  await expect(page.getByText("Bỏ qua 1 câu: các câu này sẽ quay lại ở lần ôn sau.")).toBeVisible();
  await page.goto("/review");
  await page.getByRole("radio", { name: "です", exact: true }).check();
  // The answer reaches the server but its response is lost. The answer stays locked for the retry,
  // and a replay of that request with another answer still gets the stored result.
  let sent: { answer?: unknown } = {};
  await page.route(
    "**/api/reviews",
    async (route) => {
      sent = route.request().postDataJSON();
      await route.fetch();
      await route.abort("failed");
    },
    { times: 1 },
  );
  await page.getByRole("button", { name: "Trả lời", exact: true }).click();
  await expect(page.getByText("Mất kết nối nên chưa lưu. Bấm lại để thử tiếp.")).toBeVisible();
  await expect(page.getByRole("radio", { name: "ます", exact: true })).toBeDisabled();
  const sentChoice = Array.isArray(sent.answer) ? sent.answer[0] : 0;
  const replay = await page.request.post("/api/reviews", {
    headers: { Origin: new URL(page.url()).origin },
    data: { ...sent, answer: [sentChoice === 0 ? 1 : 0] },
  });
  expect(replay.status()).toBe(200);
  expect(await replay.json()).toMatchObject({ isCorrect: true, correctStreak: 1 });
  await page.getByRole("button", { name: "Gửi lại câu trả lời", exact: true }).click();
  await expect(page.getByText("Đúng rồi!")).toBeVisible();
  await expect(page.getByText("Chuỗi đúng: 1/3.")).toBeVisible();

  await page.goto(`/assignments/${state.practiceId}`);
  await page.getByRole("button", { name: "Làm lại", exact: true }).click();
  await expect(page.getByRole("radio", { name: "です", exact: true })).toBeEnabled();
  const secondTab = await context.newPage();
  await secondTab.goto(`/assignments/${state.practiceId}`);
  await expect(secondTab.getByRole("radio", { name: "に", exact: true })).toBeEnabled();
  await page.getByRole("radio", { name: "です", exact: true }).check();
  await waitForSaved(page);
  await secondTab.getByRole("radio", { name: "に", exact: true }).check();
  await expect(
    secondTab.getByRole("alert").filter({ hasText: "tab hoặc thiết bị khác" }),
  ).toBeVisible();
  await secondTab.getByRole("button", { name: "Tải bản mới nhất", exact: true }).click();
  await expect(secondTab.getByRole("radio", { name: "です", exact: true })).toBeChecked();
  await secondTab.close();

  await context.setOffline(true);
  await page.getByRole("radio", { name: "を", exact: true }).check();
  await expect(page.locator(".save-status")).toContainText("Mất kết nối");
  await context.setOffline(false);
  await waitForSaved(page);
  await page.getByRole("radio", { name: "です", exact: true }).check();
  await waitForSaved(page);
  await page.getByRole("button", { name: "Nộp bài", exact: true }).click();
  await expect(page.getByRole("button", { name: "Xác nhận nộp", exact: true })).toBeFocused();
  await page.screenshot({
    path: "test-results/classroom-attempt-desktop.png",
    fullPage: true,
    caret: "initial",
  });
  await page.getByRole("button", { name: "Xác nhận nộp", exact: true }).click();
  await page.waitForURL(`**/assignments/${state.practiceId}/results`);
  await expect(page.locator(".score-ring")).toContainText("100%");
  await expect(page.locator(".result-headline")).toHaveText("Đúng hết, xuất sắc!");
  await expect(page.getByText("Bạn đã sửa đúng 1 câu từng sai ở lượt trước.")).toBeVisible();
  // The retry is compared with the attempt handed in before it, which scored nothing.
  await expect(page.locator(".result-change")).toHaveText(/^Tăng \d+ điểm so với lượt \d+$/);
});

test("test answers and results stay private until the feedback time", async ({ page }) => {
  await signIn(page, studentA.email, studentA.password, `/assignments/${state.testId}`);
  await page.getByRole("button", { name: "Bắt đầu làm bài", exact: true }).click();
  const input = page.getByLabel(TEST_PROMPT);
  await input.pressSequentially("watashi");
  await expect(input).toHaveValue("わたし");
  const attemptHtml = await (await page.request.get(`/assignments/${state.testId}`)).text();
  expect(attemptHtml).not.toContain(PRIVATE_EXPLANATION);
  expect(attemptHtml).not.toContain("あなた");
  await page.getByRole("button", { name: "Nộp bài", exact: true }).click();
  await page.getByRole("button", { name: "Xác nhận nộp", exact: true }).click();
  await page.waitForURL(`**/assignments/${state.testId}/results`);
  await expect(page.getByRole("heading", { name: "Đã nộp bài" })).toBeVisible();
  await expect(page.locator(".score-ring")).toHaveCount(0);
  const resultHtml = await (await page.request.get(`/assignments/${state.testId}/results`)).text();
  expect(resultHtml).not.toContain(PRIVATE_EXPLANATION);
  expect(resultHtml).not.toContain("Đáp án:");
  await page.goto("/mistakes");
  await expect(
    page.getByText(`Câu sai trong “Kiểm tra nhanh ${RUN_ID}” sẽ hiện sau`),
  ).toBeVisible();
  await expect(page.getByText(TEST_PROMPT)).toHaveCount(0);

  // The learner's own data file follows the same rule: the graded practice comes with its answers,
  // the test only with its receipt until the feedback time, and no internal field is in it.
  await page.goto("/settings/account");
  const exportLink = page.getByRole("link", { name: "Tải dữ liệu của tôi" });
  await expect(exportLink).toHaveAttribute("href", "/api/me/export");
  const exported = await page.request.get("/api/me/export");
  expect(exported.status()).toBe(200);
  expect(exported.headers()["content-disposition"]).toMatch(
    /^attachment; filename="reng-du-lieu-\d{4}-\d{2}-\d{2}\.json"$/,
  );
  expect(exported.headers()["cache-control"]).toContain("no-store");
  const text = await exported.text();
  const data = JSON.parse(text) as {
    account: { email: string; hide_from_board: boolean };
    classes: { class: string }[];
    live_quiz_rounds_joined: unknown[];
    attempts: { assignment: string; status: string; results: { answers: unknown[] } | null }[];
  };
  expect(data.account.email).toBe(studentA.email);
  expect(data.account.hide_from_board).toBe(false);
  expect(Array.isArray(data.live_quiz_rounds_joined)).toBe(true);
  expect(data.classes.map((item) => item.class)).toContain(`Lớp A ${RUN_ID}`);
  const testAttempts = data.attempts.filter(
    (item) => item.assignment === `Kiểm tra nhanh ${RUN_ID}`,
  );
  expect(testAttempts.length).toBeGreaterThan(0);
  expect(testAttempts.every((item) => item.results === null)).toBe(true);
  const practice = data.attempts.find(
    (item) => item.assignment === `Luyện です ${RUN_ID}` && item.results !== null,
  );
  expect(practice?.results?.answers.length).toBeGreaterThan(0);
  expect(text).toContain(PRACTICE_PROMPT);
  for (const secret of [TEST_PROMPT, "あなた", PRIVATE_EXPLANATION, "p256dh", "admin_note"]) {
    expect(text).not.toContain(secret);
  }
});

test("learners outside the class and anonymous callers are refused", async ({
  browser,
  playwright,
}) => {
  await createConfirmedStudent(studentB.email, studentB.password, studentB.name);
  const page = await newSignedInPage(browser, studentB.email, studentB.password);
  await page.goto("/join-class");
  await page.getByLabel("Mã lớp", { exact: true }).fill(state.codeB);
  await page.getByRole("button", { name: "Vào lớp", exact: true }).click();
  await page.waitForURL(`**/classes/${state.classB}`);
  for (const path of [
    `/assignments/${state.practiceId}`,
    `/assignments/${state.testId}/results`,
    `/classes/${state.classA}`,
  ]) {
    expect((await page.goto(path))?.status(), path).toBe(404);
  }
  // Teacher pages send a learner to the teaching start page before any class lookup.
  for (const path of ["/teach", `/teach/classes/${state.classA}`]) {
    await page.goto(path);
    await expect(page, path).toHaveURL(/\/teach\/start$/);
  }
  const origin = new URL(page.url()).origin;
  const start = await page.request.post(`/api/assignments/${state.practiceId}/attempts`, {
    headers: { Origin: origin },
  });
  expect(start.status()).toBe(404);
  const report = await page.request.get(`/api/teach/classes/${state.classA}/report`);
  expect(report.status()).toBe(404);

  const anonymous = await playwright.request.newContext({ baseURL: origin });
  expect(
    (
      await anonymous.post(`/api/assignments/${state.practiceId}/attempts`, {
        headers: { Origin: origin },
      })
    ).status(),
  ).toBe(401);
  expect((await anonymous.get(`/api/teach/classes/${state.classA}/report`)).status()).toBe(401);
  expect((await anonymous.get("/api/me/export")).status()).toBe(401);
  expect(
    (
      await anonymous.post(`/api/assignments/${state.practiceId}/attempts`, {
        headers: { Origin: "https://example.invalid" },
      })
    ).status(),
  ).toBe(403);
  await anonymous.dispose();
  await page.context().close();
});

test("teacher report shows labels, frequently missed questions and a safe CSV export", async ({
  browser,
}) => {
  const page = await newSignedInPage(browser, TEACHER.email, TEACHER.password);
  await page.goto(`/teach/classes/${state.classA}`);
  const row = page.getByRole("row", { name: new RegExp(studentA.name) });
  await expect(row).toContainText("2/2");
  await expect(row).toContainText("50%");
  await expect(row).toContainText("Chưa đạt");
  await openTab(page, "Câu sai nhiều");
  await expect(page.getByText("1/1 học viên sai")).toBeVisible();
  await page.screenshot({
    path: "test-results/classroom-report-desktop.png",
    fullPage: true,
    caret: "initial",
  });
  const csvResponse = await page.request.get(`/api/teach/classes/${state.classA}/report`);
  expect(csvResponse.headers()["content-type"]).toContain("text/csv");
  const csv = await csvResponse.text();
  expect(csv.charCodeAt(0)).toBe(0xfeff);
  expect(csv).toContain(`"${studentA.name}"`);
  expect(csv).toContain('"Chưa đạt"');

  await openTab(page, "Bài đã giao");
  const closing = page.getByRole("listitem").filter({ hasText: `Kiểm tra nhanh ${RUN_ID}` });
  await closing.getByRole("button", { name: /^Sửa hoặc xóa/ }).click();
  const dialog = page.getByRole("dialog");
  await dialog.getByRole("button", { name: "Đóng bài", exact: true }).click();
  await dialog.getByRole("button", { name: "Xác nhận đóng", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(closing).toContainText("Đã đóng");
  await page.context().close();
});

test("a teacher renames an assignment, moves its deadline, deletes it and takes it back", async ({
  browser,
}) => {
  const page = await (await browser.newContext()).newPage();
  await signIn(page, TEACHER.email, TEACHER.password);
  await page.goto(`/teach/classes/${state.classA}#bai-da-giao`);
  const oldTitle = `Kiểm tra nhanh ${RUN_ID}`;
  const newTitle = `Kiểm tra lại ${RUN_ID}`;
  const row = (title: string) =>
    page.locator("#main-content").getByRole("listitem").filter({ hasText: title });
  const dialog = page.getByRole("dialog");
  await row(oldTitle)
    .getByRole("button", { name: /^Sửa hoặc xóa/ })
    .click();
  await dialog.getByLabel("Tên bài", { exact: true }).fill(newTitle);
  await dialog.getByLabel("Hạn nộp (giờ Việt Nam)", { exact: true }).fill("2030-01-05T20:00");
  await dialog.getByRole("button", { name: "Lưu thay đổi", exact: true }).click();
  await expect(dialog).toHaveCount(0);
  await expect(row(newTitle)).toContainText("Hạn 05/01/2030, 20:00");

  // Esc leaves everything as it is and gives the focus back.
  const manage = row(newTitle).getByRole("button", { name: /^Sửa hoặc xóa/ });
  await manage.click();
  await page.keyboard.press("Escape");
  await expect(dialog).toHaveCount(0);
  await expect(manage).toBeFocused();

  await manage.click();
  await dialog.getByRole("button", { name: "Xóa bài", exact: true }).click();
  await dialog.getByRole("button", { name: "Xác nhận xóa", exact: true }).click();
  await expect(row(newTitle).getByRole("button", { name: /^Sửa hoặc xóa/ })).toHaveCount(0);
  await page.reload();
  await page.getByText("Thùng rác (1)", { exact: true }).click();
  await row(newTitle)
    .getByRole("button", { name: /^Khôi phục/ })
    .click();
  await expect(row(newTitle).getByRole("button", { name: /^Sửa hoặc xóa/ })).toBeVisible();
  await expect(page.getByText(/^Thùng rác/)).toHaveCount(0);
  await page.context().close();
});

test("learners reset a forgotten password through the email link", async ({ page }) => {
  await page.goto("/forgot-password");
  await page.getByLabel("Email đã đăng ký", { exact: true }).fill(studentA.email);
  await page.getByRole("button", { name: "Gửi link đặt lại", exact: true }).click();
  await expect(page.getByText("Nếu email này có tài khoản")).toBeVisible();
  await page.goto(await readEmailLink(studentA.email, "Đặt lại mật khẩu Reng"));
  await page.waitForURL("**/reset-password");
  const newPassword = `${studentA.password}-new`;
  await page.getByLabel("Mật khẩu mới", { exact: true }).fill(newPassword);
  await page.getByLabel("Nhập lại mật khẩu mới", { exact: true }).fill(newPassword);
  await page.getByRole("button", { name: "Đặt mật khẩu mới", exact: true }).click();
  // A learner lands on the home page, which leads with the day's plan.
  await page.waitForURL((url) => url.pathname === "/");
  await page.goto("/classes");
  await page.getByRole("button", { name: "Đăng xuất", exact: true }).click();
  await page.waitForURL((url) => url.pathname === "/");
  await signIn(page, studentA.email, newPassword);
  await expect(page).toHaveURL(/\/$/);
  studentA.password = newPassword;
  // Signed in with the password, the page offers a new email link instead of the form.
  await page.goto("/reset-password");
  await expect(page.getByText(/chỉ dùng được trong 1 giờ sau khi mở link/)).toBeVisible();
  await expect(page.getByLabel("Mật khẩu mới", { exact: true })).toHaveCount(0);
});

test("learner and teacher classroom pages fit a 360px screen", async ({ browser }) => {
  const student = await browser.newContext({ viewport: { width: 360, height: 780 } });
  const studentPage = await student.newPage();
  const consoleErrors: string[] = [];
  studentPage.on("console", (message) => {
    if (message.type() === "error") {
      consoleErrors.push(message.text());
    }
  });
  await signIn(studentPage, studentA.email, studentA.password);
  for (const path of [
    "/classes",
    `/classes/${state.classA}`,
    `/assignments/${state.practiceId}`,
    `/assignments/${state.practiceId}/results`,
    "/mistakes",
    "/progress",
    "/review",
  ]) {
    await studentPage.goto(path);
    const fits = await studentPage.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    );
    expect(fits, path).toBe(true);
  }
  await studentPage.goto(`/assignments/${state.practiceId}/results`);
  await studentPage.screenshot({
    path: "test-results/classroom-results-mobile.png",
    fullPage: true,
    caret: "initial",
  });
  expect(consoleErrors).toEqual([]);
  await student.close();

  const teacher = await browser.newContext({ viewport: { width: 360, height: 780 } });
  const teacherPage = await teacher.newPage();
  await signIn(teacherPage, TEACHER.email, TEACHER.password);
  for (const path of [`/teach/classes/${state.classA}`, `/teach/classes/${state.classA}/assign`]) {
    await teacherPage.goto(path);
    const fits = await teacherPage.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    );
    expect(fits, path).toBe(true);
  }
  await teacherPage.goto(`/teach/classes/${state.classA}`);
  await teacherPage.screenshot({
    path: "test-results/classroom-report-mobile.png",
    fullPage: true,
    caret: "initial",
  });
  await teacher.close();
});
