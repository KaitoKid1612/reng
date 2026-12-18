import { expect, test } from "@playwright/test";

import {
  RUN_ID,
  becomeTeacher,
  createConfirmedStudent,
  openAssignForm,
  openTab,
  signIn,
} from "./support";

import type { Browser, Locator, Page } from "@playwright/test";

test.describe.configure({ mode: "serial" });

const LESSON_TITLE = `Chào hỏi tiếng Trung ${RUN_ID}`;
const ASSIGNMENT_TITLE = `Luyện chữ Hán ${RUN_ID}`;
const HANZI_PROMPT = /Viết chữ Hán của “cảm ơn”/;
const MEANING_PROMPT = /你好 \(nǐ hǎo\) nghĩa là gì/;
const PASTED_TABLE = [
  "Chữ Hán\tPinyin\tNghĩa\tCâu ví dụ\tPinyin câu ví dụ\tNghĩa câu ví dụ",
  "你好\tnǐ hǎo\txin chào\t你好，老师！\tNǐ hǎo, lǎoshī!\tChào thầy cô!",
  "谢谢\txièxie\tcảm ơn",
  "你好\tnǐhǎo\tchào",
  "nǐ hǎo\t你好\txin chào",
].join("\n");

const MATCH_PROMPT = `Ghép từ với nghĩa ${RUN_ID}`;
const MATCH_PAIRS = [
  ["你好", "xin chào"],
  ["谢谢", "cảm ơn"],
  ["老师", "giáo viên"],
] as const;
const MATCH_ANSWER = "你好 → xin chào · 谢谢 → cảm ơn · 老师 → giáo viên";

const state = { lessonId: "", classId: "", code: "" };

async function newAccount(browser: Browser, role: "teacher" | "learner", name: string = role) {
  const email = `authoring-${name}-${RUN_ID}@example.test`;
  const password = `authoring-pass-${RUN_ID}`;
  await createConfirmedStudent(email, password, `Soạn bài ${role}`);
  const page = await (await browser.newContext()).newPage();
  await signIn(page, email, password, role === "teacher" ? "/teach/start" : "/classes");
  if (role === "teacher") {
    await becomeTeacher(page, email);
  }
  return page;
}

async function goToStep(page: Page, label: string) {
  await page.getByRole("button", { name: label, exact: true }).click();
}

// Each item on the left has a menu of lettered items ("B. cảm ơn"); the letters follow the shuffle.
async function pick(card: Locator, left: string, right: string) {
  const menu = card.getByLabel(left, { exact: true });
  const value = await menu
    .locator("option")
    .filter({ hasText: new RegExp(`^[A-H]\\. ${right}$`) })
    .getAttribute("value");
  await menu.selectOption(value ?? "");
}

async function expectSaved(page: Page) {
  await expect(page.locator(".editor-status")).toContainText(/Đã lưu/, { timeout: 10_000 });
}

test("a teacher builds a Vietnamese–Chinese lesson from a template, reviews answers and publishes", async ({
  browser,
}) => {
  const page = await newAccount(browser, "teacher");
  await page.goto("/teach/lessons/new");
  await openTab(page, "Soạn tiếng Trung");
  await page.getByRole("radio", { name: /Dạy từ mới/ }).check();
  await page.getByLabel("Tên bài", { exact: true }).fill(LESSON_TITLE);
  await page.getByLabel("Mục tiêu nhỏ đầu tiên", { exact: true }).fill("Chào và cảm ơn");
  await page.getByRole("button", { name: "Tạo bài và bắt đầu soạn", exact: true }).click();
  await page.waitForURL(/\/teach\/lessons\/[a-z0-9-]+-[0-9]+-[0-9a-f]{6}\/edit$/);
  state.lessonId = page.url().split("/").at(-2) ?? "";
  await expect(page.getByLabel("Tên bài", { exact: true })).toHaveValue(LESSON_TITLE);
  await expect(page.getByLabel("Mục tiêu 1", { exact: true })).toHaveValue("Chào và cảm ơn");

  await page.getByRole("button", { name: "Bước tiếp", exact: true }).click();
  await page.getByText("Dán bảng từ Excel hoặc Google Sheets").click();
  await page.getByLabel("Nội dung dán", { exact: true }).fill(PASTED_TABLE);
  await page.getByRole("button", { name: "Xem trước bảng", exact: true }).click();
  const preview = page.locator(".teaching-paste table");
  await expect(preview.locator("tbody tr")).toHaveCount(4);
  await expect(preview).toContainText("Từ này đã có trong bài hoặc lặp lại ở dòng trên.");
  await expect(preview).toContainText("Cột 1 chưa có chữ Hán");
  await page.getByRole("button", { name: "Thêm 2 từ hợp lệ", exact: true }).click();
  await expect(page.getByLabel("Chữ Hán từ 1", { exact: true })).toHaveValue("你好");
  await expect(page.getByLabel("Pinyin từ 1", { exact: true })).toHaveValue("nǐ hǎo");
  await expect(page.getByLabel("Ví dụ 1 của từ 1: câu tiếng Trung")).toHaveValue("你好，老师！");
  await page.getByRole("button", { name: "Lưu nháp", exact: true }).click();
  await expectSaved(page);

  await goToStep(page, "4. Câu luyện");
  await page.getByLabel("Tạo từ từ vựng", { exact: true }).selectOption({ label: "谢谢 – cảm ơn" });
  await page.getByLabel("Dạng câu", { exact: true }).selectOption("hanzi");
  await page.getByRole("button", { name: "Tạo khung câu", exact: true }).click();
  await page
    .getByLabel("Tạo từ từ vựng", { exact: true })
    .selectOption({ label: "你好 – xin chào" });
  await page.getByLabel("Dạng câu", { exact: true }).selectOption("meaning");
  await page.getByRole("button", { name: "Tạo khung câu", exact: true }).click();
  await expect(page.getByText("Chưa xác nhận đáp án")).toHaveCount(2);
  await page.getByRole("button", { name: "Lưu và xác nhận đáp án câu 1", exact: true }).click();
  await expect(page.getByText("Đã xác nhận đáp án", { exact: true })).toHaveCount(1);
  await page.getByRole("button", { name: "Lưu và xác nhận đáp án câu 2", exact: true }).click();
  await expect(page.getByText("Đã xác nhận đáp án", { exact: true })).toHaveCount(2);
  // Editing a reviewed question needs a new review before publishing.
  await page.getByLabel("Giải thích câu 1", { exact: true }).fill("Chú ý viết 谢谢 hai lần 谢.");
  await expect(page.getByText("Đã xác nhận đáp án", { exact: true })).toHaveCount(1);

  await goToStep(page, "5. Slide và xuất bản");
  await page.getByRole("button", { name: "Dựng slide từ nội dung", exact: true }).click();
  await expect(page.getByRole("status").filter({ hasText: "Sẽ thêm" })).toBeVisible();
  await page.getByRole("button", { name: "Áp dụng thay đổi slide", exact: true }).click();
  await expect(page.locator(".slide-list-item")).toHaveCount(8);
  await page.getByRole("button", { name: "Dựng slide từ nội dung", exact: true }).click();
  await expect(page.getByText("Slide đã khớp với nội dung, không có gì thay đổi.")).toBeVisible();
  await page.getByRole("button", { name: "Đóng", exact: true }).click();
  await page.locator(".slide-list").getByRole("button", { name: /^3\. / }).click();
  await expect(page.locator(".slide-preview [lang='zh-Hans']").first()).toHaveText("你好");
  await page.getByLabel("Ghi chú riêng của giáo viên", { exact: true }).fill(`NOTE-${RUN_ID}`);

  await page.getByRole("button", { name: "Lưu và xuất bản", exact: true }).click();
  await expect(
    page.getByRole("region", { name: "Xem trước và xuất bản" }).getByRole("alert"),
  ).toContainText("Xác nhận đáp án sau lần sửa cuối");
  await goToStep(page, "4. Câu luyện");
  await page.getByRole("button", { name: "Lưu và xác nhận đáp án câu 1", exact: true }).click();
  await expect(page.getByText("Đã xác nhận đáp án", { exact: true })).toHaveCount(2);
  await goToStep(page, "5. Slide và xuất bản");
  await page.getByRole("button", { name: "Lưu và xuất bản", exact: true }).click();
  await expect(page.locator(".editor-status")).toContainText("Đã xuất bản phiên bản mới");
  await expect(page.getByRole("link", { name: "Xem bản đã xuất bản" })).toBeVisible();

  const visitor = await (await browser.newContext()).newPage();
  await visitor.goto(`/lessons/${state.lessonId}`);
  await expect(visitor.getByRole("heading", { name: LESSON_TITLE })).toHaveCount(0);
  await visitor.context().close();

  await page.goto("/teach/classes");
  await page.getByLabel("Tên lớp", { exact: true }).fill(`Lớp tiếng Trung ${RUN_ID}`);
  await page.getByLabel("Môn học", { exact: true }).selectOption("zh-Hans");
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
  await page.getByRole("checkbox", { name: HANZI_PROMPT }).check();
  await page.getByRole("checkbox", { name: MEANING_PROMPT }).check();
  await page.getByRole("button", { name: "Xem lại trước khi giao", exact: true }).click();
  await page.getByRole("button", { name: "Giao bài cho lớp", exact: true }).click();
  await page.waitForURL(/\/teach\/classes\/[0-9a-f-]{36}\?assigned=[0-9a-f-]{36}/);
  await page.context().close();
});

test("a learner reads the Chinese lesson, sees the slides and is graded with exact Chinese answers", async ({
  browser,
}) => {
  const page = await newAccount(browser, "learner");
  await page.goto("/join-class");
  await page.getByLabel("Mã lớp", { exact: true }).fill(state.code);
  await page.getByRole("button", { name: "Vào lớp", exact: true }).click();
  await page.waitForURL(`**/classes/${state.classId}`);
  await openTab(page, "Bài học");
  await page.getByRole("link", { name: "Đọc bài", exact: true }).click();
  await expect(page.getByRole("heading", { name: LESSON_TITLE, exact: true })).toBeVisible();
  await expect(page.getByText("Chào và cảm ơn", { exact: true })).toBeVisible();
  await expect(page.locator(".vocabulary-list [lang='zh-Hans']").first()).toHaveText("你好");
  expect(await page.content()).not.toContain(`NOTE-${RUN_ID}`);
  await page.getByRole("link", { name: "Flashcard từ vựng", exact: true }).click();
  const flashcards = page.getByRole("region", { name: "Flashcard từ vựng" });
  await expect(flashcards.locator(".flashcard-front")).toHaveText("你好");
  await expect(flashcards.locator(".flashcard-front")).toHaveAttribute("lang", "zh-Hans");
  await page.getByRole("button", { name: "Lật thẻ", exact: true }).click();
  await expect(flashcards.getByText("nǐ hǎo", { exact: true })).toBeVisible();
  await expect(flashcards.getByText("xin chào", { exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Nhớ", exact: true }).click();
  await expect(flashcards.locator(".flashcard-front")).toHaveText("谢谢");
  await page.getByRole("button", { name: "Thẻ trước", exact: true }).click();
  await expect(flashcards.getByText("Đã có lịch ôn")).toBeVisible();
  await page.goBack();
  await page.getByRole("link", { name: "Xem slide", exact: true }).click();
  await expect(page.locator(".reveal")).toBeVisible();
  await expect(page.getByTestId("slide-counter")).toHaveText("1 / 8");

  await page.goto(`/classes/${state.classId}`);
  await page.getByRole("link", { name: ASSIGNMENT_TITLE, exact: true }).click();
  await page.waitForURL(/\/assignments\/[0-9a-f-]{36}$/);
  const assignmentUrl = page.url();
  await page.getByRole("button", { name: "Bắt đầu làm bài", exact: true }).click();
  const hanzi = page.locator(".question-card").filter({ hasText: HANZI_PROMPT });
  await hanzi.getByRole("textbox").fill("謝謝");
  await expect(page.locator(".save-status")).toContainText("Đã lưu", { timeout: 10_000 });
  await hanzi.getByRole("button", { name: "Kiểm tra câu này", exact: true }).click();
  await expect(hanzi.getByText("Chưa đúng.")).toBeVisible();
  const meaning = page.locator(".question-card").filter({ hasText: MEANING_PROMPT });
  await meaning.getByRole("radio", { name: "xin chào", exact: true }).check();
  await expect(page.locator(".save-status")).toContainText("Đã lưu", { timeout: 10_000 });
  await meaning.getByRole("button", { name: "Kiểm tra câu này", exact: true }).click();
  await expect(meaning.getByText("Đúng rồi!")).toBeVisible();
  await page.getByRole("button", { name: "Nộp bài", exact: true }).click();
  await page.getByRole("button", { name: "Xác nhận nộp", exact: true }).click();
  // A wrong practice answer opens the review on the mistakes.
  await page.waitForURL(/\/results\?outcome=wrong$/);
  await expect(page.locator(".score-ring")).toContainText("50%");
  // Chinese answers keep a Chinese language tag, not the Japanese font's.
  const wrongRow = page.locator(".result-row").filter({ hasText: HANZI_PROMPT });
  await expect(wrongRow.locator(".question-prompt")).toHaveAttribute("lang", "vi");
  await expect(wrongRow.locator("strong", { hasText: "謝謝" })).toHaveAttribute("lang", "zh");

  await page.goto(assignmentUrl);
  await page.getByRole("button", { name: "Làm lại", exact: true }).click();
  await hanzi.getByRole("textbox").fill("谢谢");
  await meaning.getByRole("radio", { name: "xin chào", exact: true }).check();
  await expect(page.locator(".save-status")).toContainText("Đã lưu", { timeout: 10_000 });
  await page.getByRole("button", { name: "Nộp bài", exact: true }).click();
  await page.getByRole("button", { name: "Xác nhận nộp", exact: true }).click();
  await page.waitForURL(/\/results$/);
  await expect(page.locator(".score-ring")).toContainText("100%");
  await page.context().close();
});

test("a Chinese teacher writes a matching question, shows it on a slide and a learner pairs it", async ({
  browser,
}) => {
  const page = await newAccount(browser, "teacher", "match-teacher");
  await page.goto("/teach/lessons/new");
  await openTab(page, "Soạn tiếng Trung");
  await page.getByRole("radio", { name: /Dạy từ mới/ }).check();
  await page.getByLabel("Tên bài", { exact: true }).fill(`Ghép đôi tiếng Trung ${RUN_ID}`);
  await page.getByLabel("Mục tiêu nhỏ đầu tiên", { exact: true }).fill("Nhớ nghĩa từ mới");
  await page.getByRole("button", { name: "Tạo bài và bắt đầu soạn", exact: true }).click();
  await page.waitForURL(/\/teach\/lessons\/[a-z0-9-]+-[0-9]+-[0-9a-f]{6}\/edit$/);
  const lessonId = page.url().split("/").at(-2) ?? "";
  await page.getByRole("button", { name: "Bước tiếp", exact: true }).click();
  await page.getByText("Dán bảng từ Excel hoặc Google Sheets").click();
  await page.getByLabel("Nội dung dán", { exact: true }).fill(PASTED_TABLE);
  await page.getByRole("button", { name: "Xem trước bảng", exact: true }).click();
  await page.getByRole("button", { name: "Thêm 2 từ hợp lệ", exact: true }).click();

  await goToStep(page, "4. Câu luyện");
  await page.getByRole("button", { name: "Thêm câu ghép đôi", exact: true }).click();
  await page.getByLabel("Đề bài câu 1", { exact: true }).fill(MATCH_PROMPT);
  await page.getByLabel(/Cột trái/).fill(MATCH_PAIRS.map(([left]) => left).join("\n"));
  // One partner short: publishing names the problem of that question.
  await page.getByLabel(/Cột phải/).fill(
    MATCH_PAIRS.slice(0, 2)
      .map(([, right]) => right)
      .join("\n"),
  );
  await page.getByLabel("Giải thích câu 1", { exact: true }).fill("Từ của bài chào hỏi.");
  await page.getByRole("button", { name: "Lưu và xác nhận đáp án câu 1", exact: true }).click();
  await expect(page.getByText("Đã xác nhận đáp án", { exact: true })).toHaveCount(1);
  await goToStep(page, "5. Slide và xuất bản");
  await page.getByRole("button", { name: "Dựng slide từ nội dung", exact: true }).click();
  await page.getByRole("button", { name: "Áp dụng thay đổi slide", exact: true }).click();
  await page.getByRole("button", { name: "Lưu và xuất bản", exact: true }).click();
  await expect(
    page.getByRole("region", { name: "Xem trước và xuất bản" }).getByRole("alert"),
  ).toContainText("Câu luyện 1: mỗi dòng bên trái cần đúng một dòng bên phải");

  await goToStep(page, "4. Câu luyện");
  await page.getByLabel(/Cột phải/).fill(MATCH_PAIRS.map(([, right]) => right).join("\n"));
  await expect(page.getByText(`Các cặp đúng: ${MATCH_ANSWER}`)).toBeVisible();
  await page.getByRole("button", { name: "Lưu và xác nhận đáp án câu 1", exact: true }).click();
  await expect(page.getByText("Đã xác nhận đáp án", { exact: true })).toHaveCount(1);
  await goToStep(page, "5. Slide và xuất bản");
  // The quiz slide shows both columns, the right one lettered and shuffled.
  await page
    .locator(".slide-list-item")
    .filter({ hasText: "Câu luyện" })
    .getByRole("button", { name: /^\d+\. / })
    .click();
  const slideMatch = page.locator(".slide-preview .slide-match");
  await expect(slideMatch.getByRole("list", { name: "Cột trái" }).locator("li")).toHaveText(
    MATCH_PAIRS.map(([left]) => left),
  );
  const shown = await slideMatch
    .getByRole("list", { name: "Cột phải" })
    .locator("li")
    .allTextContents();
  expect([...shown].sort()).toEqual(MATCH_PAIRS.map(([, right]) => right).sort());
  expect(shown, "the right column is not in pair order").not.toEqual(
    MATCH_PAIRS.map(([, right]) => right),
  );
  await page.getByRole("button", { name: "Lưu và xuất bản", exact: true }).click();
  await expect(page.locator(".editor-status")).toContainText("Đã xuất bản phiên bản mới");

  await page.goto("/teach/classes");
  await page.getByLabel("Tên lớp", { exact: true }).fill(`Lớp ghép đôi tiếng Trung ${RUN_ID}`);
  await page.getByLabel("Môn học", { exact: true }).selectOption("zh-Hans");
  await page.getByRole("button", { name: "Tạo lớp", exact: true }).click();
  await page.waitForURL(/\/teach\/classes\/[0-9a-f-]{36}$/);
  const classId = page.url().split("/").at(-1) ?? "";
  const code = ((await page.locator(".join-code").textContent()) ?? "").replace("-", "");
  await page.goto(`/teach/classes/${classId}/assign`);
  await page.locator("#class-lesson").selectOption(lessonId);
  await page.getByRole("button", { name: "Lưu vào lớp", exact: true }).click();
  await expect(page.getByText("Đã cập nhật nội dung lớp.")).toBeVisible();
  await openAssignForm(page);
  const assignmentTitle = `Ghép đôi ${RUN_ID}`;
  await page.getByLabel("Tiêu đề", { exact: true }).fill(assignmentTitle);
  await page.getByRole("checkbox", { name: MATCH_PROMPT }).check();
  await page.getByRole("button", { name: "Xem lại trước khi giao", exact: true }).click();
  await page.getByRole("button", { name: "Giao bài cho lớp", exact: true }).click();
  await page.waitForURL(/\/teach\/classes\/[0-9a-f-]{36}\?assigned=[0-9a-f-]{36}/);
  await page.context().close();

  const learner = await newAccount(browser, "learner", "match-learner");
  try {
    await learner.goto("/join-class");
    await learner.getByLabel("Mã lớp", { exact: true }).fill(code);
    await learner.getByRole("button", { name: "Vào lớp", exact: true }).click();
    await learner.waitForURL(`**/classes/${classId}`);
    await learner.getByRole("link", { name: assignmentTitle, exact: true }).click();
    await learner.getByRole("button", { name: "Bắt đầu làm bài", exact: true }).click();
    const card = learner.locator(".question-card").filter({ hasText: MATCH_PROMPT });
    for (const [left, right] of MATCH_PAIRS) {
      await pick(card, left, right);
    }
    await expect(learner.locator(".save-status")).toContainText("Đã lưu", { timeout: 10_000 });
    await card.getByRole("button", { name: "Kiểm tra câu này", exact: true }).click();
    await expect(card.getByText("Đúng rồi!")).toBeVisible();
    await learner.getByRole("button", { name: "Nộp bài", exact: true }).last().click();
    await learner.getByRole("button", { name: "Xác nhận nộp", exact: true }).click();
    await learner.waitForURL(/\/results$/);
    await expect(learner.locator(".score-ring")).toContainText("100%");
    // The key lists one pair per line.
    await expect(learner.locator(".answer-pairs").first().locator("> span")).toHaveText(
      MATCH_ANSWER.split(" · "),
    );

    // On the class slideshow the matching slide reveals the pairs.
    await learner.goto(`/lessons/${lessonId}/slide`);
    await expect(learner.locator(".reveal")).toBeVisible();
    const quiz = learner.locator(".slide-quiz").filter({ hasText: MATCH_PROMPT });
    for (let step = 0; step < 20 && !(await quiz.isVisible()); step += 1) {
      await learner.keyboard.press("ArrowRight");
    }
    await quiz.getByRole("button", { name: "Hiện đáp án", exact: true }).click();
    await expect(quiz.getByRole("status")).toContainText(MATCH_ANSWER);
  } finally {
    await learner.context().close();
  }
});

test("the new authoring, reading and sharing pages fit a 360px screen", async ({ browser }) => {
  const context = await browser.newContext({ viewport: { width: 360, height: 780 } });
  const page = await context.newPage();
  await signIn(page, `authoring-teacher-${RUN_ID}@example.test`, `authoring-pass-${RUN_ID}`);
  const fitsScreen = () =>
    page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  for (const path of [
    "/teach",
    "/teach/lessons/new",
    "/teach/library",
    `/teach/lessons/${state.lessonId}/sharing`,
    `/lessons/${state.lessonId}`,
  ]) {
    await page.goto(path);
    expect(await fitsScreen(), path).toBe(true);
  }
  await page.goto(`/teach/lessons/${state.lessonId}/edit`);
  for (const step of [
    "1. Mục tiêu",
    "2. Từ vựng",
    "3. Mẫu câu và hội thoại",
    "4. Câu luyện",
    "5. Slide và xuất bản",
  ]) {
    await page.getByRole("button", { name: step, exact: true }).click();
    expect(await fitsScreen(), step).toBe(true);
  }
  await context.close();
});

test("teachers filter lesson languages and draft Chinese private questions without kana defaults", async ({
  page,
}) => {
  await signIn(page, `authoring-teacher-${RUN_ID}@example.test`, `authoring-pass-${RUN_ID}`);
  await page.goto(`/teach?q=${encodeURIComponent(LESSON_TITLE)}&language=zh-Hans&status=published`);
  await expect(page.getByRole("heading", { name: LESSON_TITLE, exact: true })).toBeVisible();
  await page.getByLabel("Ngôn ngữ bài học", { exact: true }).selectOption("zh-Hant");
  await page.getByRole("button", { name: "Lọc bài học", exact: true }).click();
  await expect(page.getByText("Không có bài phù hợp bộ lọc.", { exact: false })).toBeVisible();
  await page.getByRole("link", { name: "Xóa bộ lọc", exact: true }).click();
  await expect(page.getByLabel("Ngôn ngữ bài học", { exact: true })).toHaveValue("all");
  await expect(page.getByLabel("Tìm bài học theo tên", { exact: true })).toHaveValue("");

  await page.goto(`/teach/classes/${state.classId}/assign`);
  await expect(page.locator("#class-lesson-version")).toContainText("Tiếng Trung giản thể");
  await page.getByRole("radio", { name: "Kiểm tra", exact: true }).check();
  await page.getByRole("button", { name: "Thêm câu điền từ", exact: true }).click();
  const mode = page.getByLabel("Ô nhập", { exact: true });
  await expect(mode).toHaveValue("chinese");
  await expect(page.getByText("Bắt buộc viết kanji", { exact: true })).toHaveCount(0);
  await mode.selectOption("pinyin");
  const answers = page.getByLabel("Các đáp án được chấp nhận (mỗi dòng một đáp án)", {
    exact: true,
  });
  await answers.fill("nǐ hǎo");
  await expect(answers).toHaveValue("nǐ hǎo");
  await expect(page.getByText("pinyin cần đúng dấu thanh", { exact: false })).toBeVisible();
  await mode.selectOption("hiragana");
  await expect(page.getByLabel("Bắt buộc viết kanji", { exact: true })).toBeVisible();
  await page.getByLabel("Bắt buộc viết kanji", { exact: true }).check();
  await mode.selectOption("pinyin");
  await mode.selectOption("hiragana");
  await expect(page.getByLabel("Bắt buộc viết kanji", { exact: true })).not.toBeChecked();
  await page.setViewportSize({ width: 360, height: 780 });
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
});
