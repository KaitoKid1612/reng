import { expect, test } from "@playwright/test";

import { RUN_ID, TEACHER, adminClient, createConfirmedStudent, openTab, signIn } from "./support";

test("a Chinese class takes the whole HSK 1 course in one click and learners use it", async ({
  browser,
  page,
}) => {
  test.setTimeout(240_000);
  await signIn(page, TEACHER.email, TEACHER.password, "/teach/classes");
  await page.getByLabel("Tên lớp", { exact: true }).fill(`Tiếng Trung HSK 1 ${RUN_ID}`);
  await page.getByLabel("Môn học", { exact: true }).selectOption("zh-Hans");
  await page.getByRole("button", { name: "Tạo lớp", exact: true }).click();
  await page.waitForURL(/\/teach\/classes\/[0-9a-f-]{36}$/);
  const classId = page.url().split("/").at(-1) ?? "";
  const code = ((await page.locator(".join-code").textContent()) ?? "").replace("-", "");

  await page.goto(`/teach/classes/${classId}/assign`);
  // A Chinese class is only offered Chinese courses.
  await expect(page.getByLabel("Khoá học").locator("option")).toHaveText([
    "Tiếng Trung HSK 1 — 15 bài",
  ]);
  await page.getByRole("button", { name: "Thêm cả khoá vào lớp", exact: true }).click();
  await expect(page.getByText(/^Đã thêm 15 bài vào lớp/)).toBeVisible({ timeout: 150_000 });
  await page.getByRole("button", { name: "Thêm cả khoá vào lớp", exact: true }).click();
  await expect(
    page.getByText("Không có bài mới nào cần thêm. 15 bài đã có trong lớp nên giữ nguyên."),
  ).toBeVisible({ timeout: 60_000 });

  const { data: rows, error } = await adminClient()
    .from("class_lessons")
    .select("order_no, lesson:lessons!inner(id, course_id, published_version_id)")
    .eq("class_id", classId)
    .order("order_no");
  expect(error).toBeNull();
  expect(rows).toHaveLength(15);
  const lessons = (rows ?? []).flatMap((row) => row.lesson);
  expect(new Set(lessons.map((lesson) => lesson.course_id))).toEqual(new Set(["hsk1"]));
  expect(lessons.every((lesson) => lesson.published_version_id)).toBe(true);

  await page.goto(`/teach/classes/${classId}`);
  await openTab(page, "Luyện tập hằng ngày");
  await page.getByLabel("Mỗi ngày tự giao").selectOption("10");
  await page.getByRole("button", { name: "Lưu", exact: true }).click();
  await page.getByRole("button", { name: "Giao bài hôm nay ngay" }).click();
  await expect(page.getByText("Đã giao bài luyện hôm nay (10 câu)")).toBeVisible();

  const student = {
    email: `hsk1-${RUN_ID}@example.test`,
    password: `hsk1-course-${RUN_ID}`,
    name: `Học viên HSK ${RUN_ID}`,
  };
  await createConfirmedStudent(student.email, student.password, student.name);
  const learner = await (await browser.newContext()).newPage();
  await learner.addInitScript(() => localStorage.setItem("reng-attempt-view", "all"));
  await signIn(learner, student.email, student.password, `/join-class?code=${code}`);
  await learner.getByRole("button", { name: "Vào lớp", exact: true }).click();
  await learner.waitForURL(`**/classes/${classId}`);
  await openTab(learner, "Bài học");
  await expect(learner.getByRole("link", { name: "Flashcard", exact: true }).first()).toBeVisible();
  // The grammar lookup only knows Japanese points, so a Chinese class has no link to it.
  await expect(learner.getByRole("link", { name: "Tra ngữ pháp các bài của lớp" })).toHaveCount(0);
  await learner.getByRole("link", { name: "Flashcard", exact: true }).first().click();
  await expect(learner.getByRole("heading", { name: /Flashcard: Bài 1/ })).toBeVisible();
  await learner.goto(`/lessons/${lessons[0].id}?class=${classId}`);
  await expect(learner.getByRole("heading", { name: /Bài 1 – Xin chào/ }).first()).toBeVisible();

  await learner.goto(`/classes/${classId}`);
  await learner
    .getByRole("region", { name: "Bài tập cần làm" })
    .getByRole("link", { name: /Luyện tập hằng ngày/ })
    .click();
  await learner.getByRole("button", { name: "Bắt đầu làm bài", exact: true }).click();
  await learner.getByRole("radio").first().check();
  await expect(learner.locator(".save-status")).toContainText("Đã lưu");
  await learner.getByRole("button", { name: "Nộp bài", exact: true }).click();
  await learner.getByRole("button", { name: "Xác nhận nộp", exact: true }).click();
  await learner.waitForURL(/\/results/);
  await learner.goto(`/classes/${classId}`);
  await expect(learner.locator(".course-stage-stars").first()).toHaveAttribute(
    "aria-label",
    /^[1-3]\/3 sao/,
  );
  await learner.context().close();
});

test("one HSK 1 starter opens in the Chinese editor with its answers already confirmed", async ({
  page,
}) => {
  test.setTimeout(120_000);
  await signIn(page, TEACHER.email, TEACHER.password, "/teach/lessons/new");
  await openTab(page, "Tiếng Trung HSK 1");
  await page.getByRole("button", { name: "Tạo bài HSK 1 · 2 từ mẫu", exact: true }).click();
  await page.waitForURL(/\/teach\/lessons\/hsk1-[^/]+\/edit$/);
  await expect(page.getByRole("heading", { name: /^Soạn bài: Bài 2/ })).toBeVisible();
  const lessonId = page.url().split("/").at(-2) ?? "";
  const { data, error } = await adminClient()
    .from("lessons")
    .select("authoring_state, draft_content")
    .eq("id", lessonId)
    .single();
  expect(error).toBeNull();
  expect(Object.keys(data?.authoring_state.reviewedQuestions)).toHaveLength(
    data?.draft_content.questions.length,
  );
});
