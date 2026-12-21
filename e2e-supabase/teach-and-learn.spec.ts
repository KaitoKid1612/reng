import { expect, test } from "@playwright/test";

import {
  RUN_ID,
  adminClient,
  becomeTeacher,
  createConfirmedStudent,
  createFromMinnaStarter,
  openTab,
  signIn,
} from "./support";

import type { Browser, Page } from "@playwright/test";

test.describe.configure({ mode: "serial" });

const teacher = {
  email: `teach-learn-${RUN_ID}@example.test`,
  password: `teach-learn-${RUN_ID}`,
  name: `Cô Hạnh ${RUN_ID}`,
};
const LESSON_11 = "Bài 11 – Đếm số lượng, thời gian và số lần";
const LESSON_12 = "Bài 12 – Nói về chuyện đã qua và so sánh";
const CLASS_NAME = `Minna tối ${RUN_ID}`;
const SELF_STUDY_NAME = `Tự ôn N4 ${RUN_ID}`;
const state = { lesson11: "", lesson12: "", classId: "", code: "" };

async function teacherPage(browser: Browser) {
  const page = await (await browser.newContext()).newPage();
  await signIn(page, teacher.email, teacher.password, "/teach");
  return page;
}

async function createFromStarter(page: Page, lesson: number) {
  await page.goto("/teach/lessons/new");
  await createFromMinnaStarter(page, lesson);
  await page.waitForURL(/\/teach\/lessons\/[a-z0-9-]+-[0-9]+-[0-9a-f]{6}\/edit$/);
  const lessonId = page.url().split("/").at(-2) ?? "";
  await page.getByRole("button", { name: "Xuất bản", exact: true }).click();
  await expect(page.getByText("Đã xuất bản 1 lần; mỗi lần là một phiên bản.")).toBeVisible();
  return lessonId;
}

async function addToClass(page: Page, classId: string, lessonId: string) {
  await page.goto(`/teach/classes/${classId}/assign`);
  await openTab(page, "Nội dung lớp");
  await page.locator("#class-lesson").selectOption(lessonId);
  await page.getByRole("button", { name: "Lưu vào lớp", exact: true }).click();
  await expect(page.getByText("Đã cập nhật nội dung lớp.")).toBeVisible();
}

test("a pinned daily source stays when the next lesson opens in the class", async ({ browser }) => {
  await createConfirmedStudent(teacher.email, teacher.password, teacher.name);
  const page = await (await browser.newContext()).newPage();
  await signIn(page, teacher.email, teacher.password, "/teach/start");
  await becomeTeacher(page, teacher.email);
  state.lesson11 = await createFromStarter(page, 11);
  state.lesson12 = await createFromStarter(page, 12);

  await page.goto("/teach/classes");
  await page.getByLabel("Tên lớp", { exact: true }).fill(CLASS_NAME);
  await page.getByRole("button", { name: "Tạo lớp", exact: true }).click();
  await page.waitForURL(/\/teach\/classes\/[0-9a-f-]{36}$/);
  state.classId = page.url().split("/").at(-1) ?? "";
  state.code = ((await page.locator(".join-code").textContent()) ?? "").replace("-", "");
  await addToClass(page, state.classId, state.lesson11);

  await page.goto(`/teach/classes/${state.classId}`);
  await openTab(page, "Luyện tập hằng ngày");
  // Daily practice is off, so the page does not look for a source yet.
  await expect(page.getByText("tự động theo tiến độ của lớp")).toHaveCount(0);
  await page.getByLabel("Mỗi ngày tự giao").selectOption("60");
  await page.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(page.getByText(`tự động theo tiến độ của lớp: “${LESSON_11}”`)).toBeVisible();
  await page.getByLabel("Lấy câu từ").selectOption({ label: LESSON_11 });
  await page.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(page.getByText("Đã bật: mỗi sáng 6:00 Reng tự giao 60 câu")).toBeVisible();
  await expect(
    page.getByText(`Đang lấy câu từ “${LESSON_11}” (50 câu luyện), giữ nguyên`),
  ).toBeVisible();
  // Fifty questions for a sixty-question day: every question comes back daily.
  await expect(page.getByText("ít hơn 60 câu mỗi ngày")).toBeVisible();
  // The JLPT layout lists the test's parts; lesson 11 has no question tagged with a part.
  await page.getByLabel("Cách chia câu").selectOption("jlpt-n4");
  await page.getByLabel("Mỗi ngày tự giao").selectOption("67");
  await page.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(page.getByText("Mỗi ngày 67 câu theo cấu trúc đề JLPT N4")).toBeVisible();
  await expect(page.getByRole("rowheader", { name: "文脈規定" })).toBeVisible();
  await expect(page.getByText("Bài nguồn chưa đủ câu cho 漢字読み")).toBeVisible();
  await page.getByLabel("Cách chia câu").selectOption("balanced");
  await page.getByLabel("Mỗi ngày tự giao").selectOption("60");
  await page.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(page.getByRole("rowheader", { name: "文脈規定" })).toHaveCount(0);

  await addToClass(page, state.classId, state.lesson12);
  await page.goto(`/teach/classes/${state.classId}`);
  await openTab(page, "Luyện tập hằng ngày");
  await expect(page.getByText(`Đang lấy câu từ “${LESSON_11}”`)).toBeVisible();
  await expect(page.getByLabel("Lấy câu từ")).toHaveValue(state.lesson11);
  await page.getByLabel("Lấy câu từ").selectOption("");
  await page.getByRole("button", { name: "Lưu", exact: true }).click();
  // Lesson 12 is open and can be picked, but nobody has started it yet, so the automatic source
  // stays on lesson 11.
  await expect(
    page.getByLabel("Lấy câu từ").getByRole("option", { name: LESSON_12 }),
  ).toBeAttached();
  await expect(page.getByText(`tự động theo tiến độ của lớp: “${LESSON_11}”`)).toBeVisible();
  await page.context().close();
});

test("the teaching log keeps the last slide and reopens it", async ({ browser }) => {
  const page = await teacherPage(browser);
  await page.goto(`/teach/classes/${state.classId}`);
  await openTab(page, "Lịch và nhật ký");
  await expect(page.getByText("Chưa ghi buổi dạy nào.")).toBeVisible();
  await page.getByLabel("Bài đã dạy").selectOption(state.lesson11);
  await page.getByLabel("Dạy đến slide số").fill("12");
  await page.getByLabel("Ghi chú", { exact: true }).fill("Học viên còn nhầm 〜つ và 〜人.");
  await page.getByRole("button", { name: "Ghi buổi dạy", exact: true }).click();
  await expect(page.getByText("Đã ghi buổi dạy vào nhật ký.")).toBeVisible();
  await expect(page.getByText(`${LESSON_11}, đến slide 12`, { exact: true })).toBeVisible();
  await expect(page.getByText("Học viên còn nhầm 〜つ và 〜人.")).toBeVisible();
  // The form starts empty again for the next session.
  await expect(page.getByLabel("Dạy đến slide số")).toHaveValue("");

  await page.setViewportSize({ width: 360, height: 780 });
  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  expect(fits, "the class page with the teaching log fits a 360px screen").toBe(true);
  await page.setViewportSize({ width: 1280, height: 720 });

  await openTab(page, "Tổng quan");
  await expect(page.getByText(/^Buổi gần nhất/)).toContainText(`${LESSON_11}, đến slide 12`);
  // The panel resumes the logged slide; the slides then fill the next log entry in.
  await expect(page.getByRole("link", { name: "Trình chiếu tiếp từ slide 12" })).toBeVisible();
  await openTab(page, "Lịch và nhật ký");
  await page.getByRole("link", { name: "Mở slide 12" }).first().click();
  await expect(page.getByTestId("slide-counter")).toHaveText("12 / 41");
  await page.getByRole("button", { name: "Tiếp", exact: true }).click();
  // The log opens in a new tab, so the tab shared in Meet keeps showing the slides.
  const [logPage] = await Promise.all([
    page.context().waitForEvent("page"),
    page.getByRole("link", { name: "Ghi buổi dạy (slide 13)" }).click(),
  ]);
  await expect(logPage.getByLabel("Bài đã dạy")).toHaveValue(state.lesson11);
  await expect(logPage.getByLabel("Dạy đến slide số")).toHaveValue("13");
  await expect(page.getByTestId("slide-counter")).toHaveText("13 / 41");
  await logPage.close();
  // The class scans a code from the shared slide: the invitation and the lesson itself.
  await page.getByRole("button", { name: "Mã QR", exact: true }).click();
  const qr = page.getByRole("region", { name: "Quét mã bằng điện thoại" });
  await qr.getByRole("button", { name: "Vào lớp", exact: true }).click();
  await expect(
    qr.getByText(`Mã lớp ${state.code.slice(0, 4)}-${state.code.slice(4)}`),
  ).toBeVisible();
  await expect(qr.getByText(`/join-class?code=${state.code}`)).toBeVisible();
  await qr.getByRole("button", { name: "Mở bài này trên điện thoại", exact: true }).click();
  await expect(qr.getByText(`/lessons/${state.lesson11}`)).toBeVisible();
  // Escape closes the code and leaves the slide where it was.
  await page.keyboard.press("Escape");
  await expect(qr).toHaveCount(0);
  await expect(page.getByTestId("slide-counter")).toHaveText("13 / 41");
  await page.goto(`/teach/classes/${state.classId}`);
  await openTab(page, "Lịch và nhật ký");
  // The deleted row, with its button, leaves the list; the empty log is the confirmation.
  await page.getByRole("button", { name: /^Xóa buổi dạy/ }).click();
  await page.getByRole("button", { name: "Xác nhận xóa", exact: true }).click();
  await expect(page.getByText("Chưa ghi buổi dạy nào.")).toBeVisible();
  await expect(page.getByText(/^Buổi gần nhất/)).toHaveCount(0);
  await page.context().close();
});

test("a live round runs from the shared slides to a learner's phone", async ({ browser }) => {
  const learner = {
    email: `live-${RUN_ID}@example.test`,
    password: `live-${RUN_ID}`,
    name: `Học viên thi ${RUN_ID}`,
  };
  await createConfirmedStudent(learner.email, learner.password, learner.name);
  const phone = await (
    await browser.newContext({ viewport: { width: 390, height: 844 } })
  ).newPage();
  await signIn(phone, learner.email, learner.password);
  await phone.goto("/join-class");
  await phone.getByLabel("Mã lớp", { exact: true }).fill(state.code);
  await phone.getByRole("button", { name: "Vào lớp", exact: true }).click();
  await phone.waitForURL(`**/classes/${state.classId}`);

  const page = await teacherPage(browser);
  await page.goto(`/lessons/${state.lesson11}/slide?class=${state.classId}`);
  await page.getByRole("button", { name: "Thi đấu", exact: true }).click();
  const host = page.getByRole("region", { name: "Thi đấu cả lớp" });
  await host.getByRole("button", { name: "5 câu", exact: true }).click();
  await host.getByRole("button", { name: "30 giây", exact: true }).click();
  await host.getByRole("button", { name: "Mở phòng thi đấu", exact: true }).click();
  await expect(host.getByText("Quét mã để vào phòng")).toBeVisible();
  const joinUrl = (await host.getByText(/\/live\/[0-9a-f-]{36}$/).textContent()) ?? "";
  const quizPath = joinUrl.slice(joinUrl.indexOf("/live/"));

  await phone.goto(quizPath);
  await expect(phone.getByText(`Đã vào phòng, ${learner.name}.`)).toBeVisible();
  await expect(host.getByText("1 học viên đã vào:")).toBeVisible();
  await host.getByRole("button", { name: "Bắt đầu", exact: true }).click();
  await expect(host.getByText("Câu 1/5")).toBeVisible();
  // While the question is open the phone is never sent its key.
  const open = await phone.evaluate(async (path) => (await fetch(`/api${path}`)).json(), quizPath);
  expect(open.question.answer).toBeNull();
  await phone.locator("button.live-option").first().click();
  await expect(phone.getByText("Đã gửi. Chờ giáo viên hiện đáp án…")).toBeVisible();

  // The only player has answered, so the answer shows by itself on both screens.
  await expect(host.getByText("✓ Đáp án", { exact: true })).toBeVisible();
  const verdict = phone.getByText(/^(Đúng rồi! \+\d+ điểm|Chưa đúng\.)$/);
  await expect(verdict).toBeVisible();
  const isRight = (await verdict.textContent())?.startsWith("Đúng") ?? false;
  await expect(host.getByRole("list", { name: "Bảng xếp hạng" })).toContainText(learner.name);
  await host.getByRole("button", { name: "Kết thúc sớm", exact: true }).click();
  await expect(host.getByText("Kết quả", { exact: true })).toBeVisible();
  // The end screen lists the questions to go over again, out of the one question asked.
  if (isRight) {
    await expect(host.getByText("Cả lớp trả lời đúng hết 1 câu.")).toBeVisible();
  } else {
    const misses = host.getByRole("region", { name: "Câu cần chữa lại" });
    await expect(misses.getByText("Câu 1 · 1/1 bạn chưa đúng")).toBeVisible();
    await expect(misses.getByText(/^Đáp án:/)).toBeVisible();
  }
  await expect(phone.getByText("Kết thúc!")).toBeVisible();
  await expect(phone.getByText(/^Bạn hạng 1\/1 với \d+ điểm/)).toBeVisible();
  await page.context().close();
  await phone.context().close();
});

test("a teacher studies in a self-study class, never as a learner of their own class", async ({
  browser,
}) => {
  const page = await teacherPage(browser);
  // The invite page answers at once: no join button for the class's own teacher.
  await page.goto(`/join-class?code=${state.code}`);
  await expect(page.getByText("Đây là lớp bạn đang dạy")).toBeVisible();
  await expect(page.getByRole("button", { name: "Vào lớp", exact: true })).toHaveCount(0);

  await page.goto("/teach/classes");
  await page.getByLabel("Tên lớp", { exact: true }).fill(SELF_STUDY_NAME);
  await page.getByLabel(/Lớp tự học của tôi/).check();
  await page.getByRole("button", { name: "Tạo lớp", exact: true }).click();
  await page.waitForURL(/\/teach\/classes\/[0-9a-f-]{36}$/);
  const selfStudyId = page.url().split("/").at(-1) ?? "";
  await expect(page.getByText("Lớp tự học: bạn là học viên duy nhất.")).toBeVisible();
  await expect(page.locator(".join-code")).toHaveCount(0);
  await expect(page.getByRole("row", { name: new RegExp(teacher.name) })).toBeVisible();
  await expect(page.getByLabel("Số học viên tối đa")).toHaveCount(0);

  await addToClass(page, selfStudyId, state.lesson12);
  await page.goto(`/teach/classes/${selfStudyId}`);
  await expect(page.getByRole("heading", { name: "Nhật ký buổi dạy" })).toHaveCount(0);
  await openTab(page, "Luyện tập hằng ngày");
  await page.getByLabel("Mỗi ngày tự giao").selectOption("7");
  await page.getByRole("button", { name: "Lưu", exact: true }).click();
  await expect(page.getByText("Đã bật: mỗi sáng 6:00 Reng tự giao 7 câu")).toBeVisible();
  await page.getByRole("button", { name: "Giao bài hôm nay ngay", exact: true }).click();
  await expect(page.getByText("Đã giao bài luyện hôm nay (7 câu)")).toBeVisible();

  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/classes");
  const selfStudyItem = page.locator(".item-list li").filter({ hasText: SELF_STUDY_NAME });
  await expect(selfStudyItem).toContainText("Lớp tự học của bạn");
  await expect(page.locator(".item-list li").filter({ hasText: CLASS_NAME })).toHaveCount(0);
  // Lớp của tôi lists every open assignment, today's daily set among them; the day's plan is the
  // home page's.
  await expect(page.locator("section.today-plan")).toHaveCount(0);
  await expect(
    page
      .locator("section[aria-labelledby=open-work]")
      .getByRole("link", { name: /Luyện tập hằng ngày/ })
      .first(),
  ).toBeVisible();
  await page.goto("/");
  const plan = page.getByRole("region", { name: "Hôm nay học gì" });
  await expect(plan.getByRole("link", { name: /Luyện tập hằng ngày/ }).first()).toBeVisible();
  expect(await plan.evaluate((panel) => panel.scrollWidth)).toBeLessThanOrEqual(360);
  // The self-study class page leads back to where its owner assigns work to themselves.
  await page.goto(`/classes/${selfStudyId}`);
  await page.getByRole("link", { name: "Giao bài cho mình", exact: true }).click();
  await page.waitForURL(`**/teach/classes/${selfStudyId}/assign`);
  await page.goto(`/classes/${selfStudyId}`);
  await expect(page.getByRole("link", { name: "Quản lý lớp", exact: true })).toHaveAttribute(
    "href",
    `/teach/classes/${selfStudyId}`,
  );
  await page.goto("/teach");
  await expect(page.locator(".item-list li").filter({ hasText: SELF_STUDY_NAME })).toContainText(
    "lớp tự học của bạn",
  );
  await page.context().close();
});

test("a lesson made from a starter is refreshed with the latest starter content", async ({
  browser,
}) => {
  const page = await teacherPage(browser);
  // A draft made before the starter gained its pictures.
  const { data, error } = await adminClient()
    .from("lessons")
    .select("draft_content, draft_revision")
    .eq("id", state.lesson12)
    .single();
  if (error) {
    throw new Error(error.message);
  }
  const content = data.draft_content as { vocab: Record<string, unknown>[] };
  const { error: updateError } = await adminClient()
    .from("lessons")
    .update({
      draft_content: {
        ...content,
        vocab: content.vocab.map((item) => ({ ...item, image: undefined })),
      },
      draft_revision: data.draft_revision + 1,
    })
    .eq("id", state.lesson12);
  if (updateError) {
    throw new Error(updateError.message);
  }

  // The editor offers the refresh only while the draft differs from the latest starter.
  await page.goto(`/teach/lessons/${state.lesson12}/edit`);
  await page.getByRole("link", { name: "so sánh và cập nhật từ mẫu" }).click();
  await page.waitForURL(`**/teach/lessons/${state.lesson12}/starter`);
  const row = (label: string) => page.locator(".data-table tbody tr").filter({ hasText: label });
  await expect(row("Từ vựng")).toContainText("Khác mẫu");
  await expect(row("Mẫu câu")).toContainText("Giống mẫu");
  await expect(row("Hình minh họa")).toContainText("Khác mẫu");
  await expect(row("Slide").locator('[data-label="Mẫu mới nhất"]')).toHaveText("46");
  await expect(row("Câu luyện").locator('[data-label="Mẫu mới nhất"]')).toHaveText("50");

  await page.getByLabel(/Tôi hiểu bản nháp hiện tại/).check();
  await page.getByRole("button", { name: "Thay bản nháp bằng mẫu mới nhất", exact: true }).click();
  await page.waitForURL(`**/teach/lessons/${state.lesson12}/edit`);
  await expect(page.getByText("Đã xuất bản 1 lần; mỗi lần là một phiên bản.")).toBeVisible();
  await expect(page.getByRole("link", { name: "so sánh và cập nhật từ mẫu" })).toHaveCount(0);
  await page.goto(`/teach/lessons/${state.lesson12}/starter`);
  await expect(page.getByRole("heading", { name: "Không có gì để cập nhật" })).toBeVisible();
  await expect(page.locator(".data-table tbody tr")).toHaveCount(5);
  await expect(page.getByText("Khác mẫu")).toHaveCount(0);
  await expect(
    page.getByRole("button", { name: "Thay bản nháp bằng mẫu mới nhất", exact: true }),
  ).toHaveCount(0);
  await page.context().close();
});
