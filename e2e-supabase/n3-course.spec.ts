import { expect, test } from "@playwright/test";

import { toVietnamInput } from "../lib/vietnam-time";

import { RUN_ID, TEACHER, adminClient, createConfirmedStudent, openTab, signIn } from "./support";

import type { Page } from "@playwright/test";

async function createClassWithLesson(
  page: Page,
  name: string,
  lessonId: string,
  selfStudy = false,
) {
  await page.goto("/teach/classes");
  await page.getByLabel("Tên lớp", { exact: true }).fill(name);
  if (selfStudy) {
    await page.getByLabel(/Lớp tự học của tôi/).check();
  }
  await page.getByRole("button", { name: "Tạo lớp", exact: true }).click();
  await page.waitForURL(/\/teach\/classes\/[0-9a-f-]{36}$/);
  const classId = page.url().split("/").at(-1) ?? "";
  const code = selfStudy
    ? ""
    : ((await page.locator(".join-code").textContent()) ?? "").replace("-", "");
  await page.goto(`/teach/classes/${classId}/assign`);
  await page.locator("#class-lesson").selectOption(lessonId);
  await page.getByRole("button", { name: "Lưu vào lớp", exact: true }).click();
  await expect(page.getByText("Đã cập nhật nội dung lớp.")).toBeVisible();
  return { classId, code };
}

test("N3 week one goes from a starter through flashcards, daily practice and a private test", async ({
  browser,
  page,
}) => {
  test.setTimeout(180_000);
  await signIn(page, TEACHER.email, TEACHER.password, "/teach/lessons/new");
  await openTab(page, "Ôn JLPT N3");
  await page.getByRole("button", { name: "Tạo bài N3 · 1 từ mẫu", exact: true }).click();
  await page.waitForURL(/\/teach\/lessons\/[^/]+\/edit$/);
  const lessonId = page.url().split("/").at(-2) ?? "";
  await page.getByRole("button", { name: "Xuất bản", exact: true }).click();
  // Publishing reloads the whole editor, which can pass 5 s when the suites run side by side.
  await expect(page.getByText("Đã xuất bản 1 lần; mỗi lần là một phiên bản.")).toBeVisible({
    timeout: 20_000,
  });

  const teaching = await createClassWithLesson(page, `N3 nhóm ${RUN_ID}`, lessonId);
  const selfStudy = await createClassWithLesson(page, `N3 tự học ${RUN_ID}`, lessonId, true);
  for (const { classId } of [teaching, selfStudy]) {
    await page.goto(`/teach/classes/${classId}`);
    await openTab(page, "Luyện tập hằng ngày");
    await page.getByLabel("Mỗi ngày tự giao").selectOption("20");
    await page.getByLabel("Lấy câu từ").selectOption(lessonId);
    await page.getByRole("button", { name: "Lưu", exact: true }).click();
    await expect(page.getByRole("button", { name: "Giao bài hôm nay ngay" })).toBeEnabled();
    await page.getByRole("button", { name: "Giao bài hôm nay ngay" }).click();
    await expect(page.getByText("Đã giao bài luyện hôm nay (20 câu)")).toBeVisible();
  }

  await page.goto(`/teach/classes/${teaching.classId}/assign`);
  await page.getByRole("radio", { name: "Kiểm tra", exact: true }).check();
  await page.getByRole("button", { name: "Dùng đề kiểm tra N3 tuần 1" }).click();
  await expect(page.getByLabel("Tiêu đề", { exact: true })).toHaveValue("N3 · Kiểm tra tuần 1");
  await page
    .getByLabel("Hạn nộp (giờ Việt Nam)")
    .fill(toVietnamInput(new Date(Date.now() + 86_400_000).toISOString()));
  await page.getByRole("button", { name: "Xem lại trước khi giao", exact: true }).click();
  await page.getByRole("button", { name: "Giao bài cho lớp", exact: true }).click();
  await page.waitForURL(/\/teach\/classes\/[0-9a-f-]{36}\?assigned=[0-9a-f-]{36}/);
  const testId = new URL(page.url()).searchParams.get("assigned");
  const { data: testItems, error } = await adminClient()
    .from("assignment_items")
    .select("question_id")
    .eq("assignment_id", testId);
  expect(error).toBeNull();
  expect(testItems).toHaveLength(8);

  const student = {
    email: `n3-${RUN_ID}@example.test`,
    password: `n3-week-one-${RUN_ID}`,
    name: `Học viên N3 ${RUN_ID}`,
  };
  await createConfirmedStudent(student.email, student.password, student.name);
  const learner = await (await browser.newContext()).newPage();
  await learner.addInitScript(() => localStorage.setItem("reng-attempt-view", "all"));
  await signIn(learner, student.email, student.password, `/join-class?code=${teaching.code}`);
  await learner.getByRole("button", { name: "Vào lớp", exact: true }).click();
  await learner.waitForURL(`**/classes/${teaching.classId}`);
  await openTab(learner, "Bài học");
  await learner.getByRole("link", { name: "Flashcard", exact: true }).click();
  await expect(learner.getByRole("heading", { name: /Flashcard: N3 · Bài 1/ })).toBeVisible();
  await learner.getByRole("button", { name: "Lật thẻ", exact: true }).click();
  await learner.getByRole("button", { name: "Nhớ", exact: true }).click();
  await expect(learner.getByText("Thẻ 2 / 96", { exact: true })).toBeVisible();
  await learner.goto(`/classes/${teaching.classId}`);
  await learner
    .getByRole("region", { name: "Bài tập cần làm" })
    .getByRole("link", { name: /Luyện tập hằng ngày/ })
    .click();
  await learner.getByRole("button", { name: "Bắt đầu làm bài", exact: true }).click();
  // The day's 20 questions are drawn from the unit's 49, so answer whichever comes first.
  await learner.getByRole("radio").first().check();
  await expect(learner.locator(".save-status")).toContainText("Đã lưu");
  await learner.getByRole("button", { name: "Nộp bài", exact: true }).click();
  await learner.getByRole("button", { name: "Xác nhận nộp", exact: true }).click();
  await learner.waitForURL(/\/results/);
  await learner.goto(`/classes/${teaching.classId}`);
  await expect(learner.locator(".course-stage-stars").first()).toHaveAttribute(
    "aria-label",
    /^[1-3]\/3 sao/,
  );
  await learner.getByRole("link", { name: "N3 · Kiểm tra tuần 1", exact: true }).click();
  await learner.getByRole("button", { name: "Bắt đầu làm bài", exact: true }).click();
  await learner.getByRole("radio", { name: "ちこく", exact: true }).check();
  await learner.getByRole("button", { name: "Nộp bài", exact: true }).click();
  await learner.getByRole("button", { name: "Xác nhận nộp", exact: true }).click();
  await learner.waitForURL(`**/assignments/${testId}/results`);
  await expect(learner.getByRole("heading", { name: "Đã nộp bài" })).toBeVisible();
  await expect(learner.locator(".score-ring")).toHaveCount(0);
  await page.goto(`/teach/classes/${teaching.classId}`);
  await expect(page.getByRole("row").filter({ hasText: student.name })).toBeVisible();
  await openTab(page, "Bài đã giao");
  await expect(
    page.getByRole("listitem").filter({
      has: page.getByRole("heading", { name: "N3 · Kiểm tra tuần 1", exact: true }),
    }),
  ).toContainText("học viên đã nộp");
  await learner.context().close();
});

test("a whole N3 course joins a new class in one click, one unit a week", async ({ page }) => {
  test.setTimeout(180_000);
  await signIn(page, TEACHER.email, TEACHER.password, "/teach/classes");
  await page.getByLabel("Tên lớp", { exact: true }).fill(`Ôn N3 cả khoá ${RUN_ID}`);
  await page.getByRole("button", { name: "Tạo lớp", exact: true }).click();
  await page.waitForURL(/\/teach\/classes\/[0-9a-f-]{36}$/);
  const classId = page.url().split("/").at(-1) ?? "";
  await page.goto(`/teach/classes/${classId}/assign`);
  // The class name says N3, so the N3 course is already chosen.
  await expect(page.getByLabel("Khoá học")).toHaveValue("n3-unit");
  const startsAt = new Date(Date.now() + 86_400_000);
  await page
    .getByLabel("Bài đầu mở từ (giờ Việt Nam)")
    .fill(toVietnamInput(startsAt.toISOString()));
  await page.getByLabel("Các bài sau mở").selectOption("7");
  await page.getByRole("button", { name: "Thêm cả khoá vào lớp", exact: true }).click();
  await expect(page.getByText(/^Đã thêm 16 bài vào lớp/)).toBeVisible({ timeout: 120_000 });
  await expect(page.getByLabel("Khoá học").locator("option:checked")).toHaveText(
    "JLPT N3 — 16 bài (lớp đã có 16)",
  );

  const { data: rows, error } = await adminClient()
    .from("class_lessons")
    .select("order_no, available_at")
    .eq("class_id", classId)
    .order("order_no");
  expect(error).toBeNull();
  expect(rows).toHaveLength(16);
  const opens = (rows ?? []).map((row) => new Date(row.available_at).getTime());
  expect(opens[15] - opens[0]).toBe(15 * 7 * 86_400_000);

  // A second click adds nothing and moves nothing.
  await page.getByRole("button", { name: "Thêm cả khoá vào lớp", exact: true }).click();
  await expect(
    page.getByText("Không có bài mới nào cần thêm. 16 bài đã có trong lớp nên giữ nguyên."),
  ).toBeVisible({ timeout: 60_000 });
});
