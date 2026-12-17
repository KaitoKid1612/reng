import { expect, test } from "@playwright/test";

import { adminClient, createConfirmedStudent, findUserId, RUN_ID, signIn } from "./support";

import type { Browser, Page } from "@playwright/test";

const PASSWORD = `admin-pass-${RUN_ID}`;

async function newAccount(browser: Browser, suffix: string, fullName: string) {
  const email = `platform-${suffix}-${RUN_ID}@example.test`;
  await createConfirmedStudent(email, PASSWORD, fullName);
  const page = await (await browser.newContext()).newPage();
  await signIn(page, email, PASSWORD);
  const id = (await findUserId(email)) ?? "";
  return { page, email, id };
}

async function requestTeaching(page: Page) {
  await page.goto("/teach/start");
  await page.getByLabel(/Tôi chịu trách nhiệm/).check();
  await page.getByRole("button", { name: "Gửi yêu cầu giảng dạy", exact: true }).click();
  await expect(page.getByText(/Đã gửi yêu cầu/)).toBeVisible();
}

async function setApprovalRequired(isRequired: boolean) {
  const { error } = await adminClient()
    .from("platform_settings")
    .update({ teacher_approval_required: isRequired })
    .eq("id", true);
  expect(error).toBeNull();
}

test("an admin approves, tracks and suspends rented teachers; others cannot open the console", async ({
  browser,
}) => {
  await setApprovalRequired(true);
  const admin = await newAccount(browser, "admin", `Quản trị ${RUN_ID}`);
  const { error } = await adminClient().from("platform_admins").insert({ user_id: admin.id });
  expect(error).toBeNull();
  const applicantName = `Cô Mai ${RUN_ID}`;
  const applicant = await newAccount(browser, "applicant", applicantName);
  const rejectedName = `Anh Tú ${RUN_ID}`;
  const rejected = await newAccount(browser, "rejected", rejectedName);
  // Asked while approval is still required, then approval is turned off.
  const waiting = await newAccount(browser, "waiting", `Chị Lan ${RUN_ID}`);
  try {
    await requestTeaching(rejected.page);
    await requestTeaching(waiting.page);
    await applicant.page.goto("/admin");
    await expect(
      applicant.page.getByRole("heading", { name: "Quản trị", exact: true }),
    ).toHaveCount(0);

    await applicant.page.goto("/teach/start");
    await applicant.page.getByLabel(/Tôi chịu trách nhiệm/).check();
    await applicant.page
      .getByRole("button", { name: "Gửi yêu cầu giảng dạy", exact: true })
      .click();
    await expect(applicant.page.getByText(/Đã gửi yêu cầu/)).toBeVisible();
    await applicant.page.reload();
    await expect(applicant.page.getByText(/đang chờ quản trị viên duyệt/)).toBeVisible();
    await applicant.page.goto("/teach");
    await expect(
      applicant.page.getByRole("heading", { name: "Giảng dạy", exact: true }),
    ).toHaveCount(0);

    await admin.page.goto("/admin");
    await expect(admin.page.getByRole("heading", { name: "Quản trị", exact: true })).toBeVisible();
    await expect(admin.page.getByText(/yêu cầu giảng dạy đang chờ/)).toBeVisible();
    await expect(admin.page.getByRole("link", { name: "Quản trị", exact: true })).toBeVisible();
    await admin.page.getByRole("link", { name: "Giáo viên", exact: true }).click();
    const search = admin.page.getByLabel("Tìm tên hoặc email giáo viên", { exact: true });
    await search.fill(applicant.email);
    const row = admin.page.getByRole("listitem").filter({ hasText: applicant.email });
    await expect(row.getByText("Chờ duyệt", { exact: true })).toBeVisible();
    await row.getByRole("button", { name: `Duyệt ${applicantName}`, exact: true }).click();
    // The approved row moves down to the teaching group; the result is named at the top.
    await expect(
      admin.page.getByRole("status").filter({ hasText: `Đã duyệt ${applicantName}.` }),
    ).toBeInViewport();
    await expect(row.getByText("Đang dạy", { exact: true })).toBeVisible();
    await row.getByText(/^Hạn thuê và ghi chú/).click();
    await row.getByLabel(`Hạn thuê của ${applicantName}`).fill("2026-01-31");
    await row.getByLabel(`Ghi chú của ${applicantName}`).fill("Đã chuyển khoản tháng 1");
    await row.getByRole("button", { name: "Lưu", exact: true }).click();
    await expect(row.getByText("Quá hạn thuê", { exact: true })).toBeVisible();

    await applicant.page.goto("/teach");
    await expect(
      applicant.page.getByRole("heading", { name: "Giảng dạy", exact: true }),
    ).toBeVisible();

    const rejectedRow = admin.page.getByRole("listitem").filter({ hasText: rejected.email });
    await search.fill(rejected.email);
    await rejectedRow.getByRole("button", { name: `Từ chối ${rejectedName}`, exact: true }).click();
    await rejectedRow
      .getByRole("button", { name: `Xác nhận từ chối ${rejectedName}`, exact: true })
      .click();
    await expect(rejectedRow.getByText("Đã từ chối", { exact: true })).toBeVisible();
    await expect(
      admin.page.getByRole("status").filter({ hasText: `Đã từ chối yêu cầu của ${rejectedName}.` }),
    ).toBeVisible();
    await expect(
      rejectedRow.getByRole("button", { name: `Duyệt ${rejectedName}`, exact: true }),
    ).toBeVisible();
    await rejected.page.goto("/teach/start");
    await expect(rejected.page.getByText(/Yêu cầu giảng dạy chưa được chấp nhận/)).toBeVisible();

    await search.fill(applicant.email);
    await row.getByRole("button", { name: `Tạm dừng ${applicantName}`, exact: true }).click();
    await row
      .getByRole("button", { name: `Xác nhận tạm dừng ${applicantName}`, exact: true })
      .click();
    await expect(
      row.getByRole("button", { name: `Mở lại ${applicantName}`, exact: true }),
    ).toBeVisible();
    await applicant.page.goto("/teach/start");
    await expect(applicant.page.getByText(/Quyền giảng dạy đang tạm dừng/)).toBeVisible();

    await admin.page.goto("/admin/activity");
    await expect(admin.page.getByText("Quản trị viên tạm dừng giáo viên").first()).toBeVisible();
    await expect(admin.page.getByText("Cập nhật hạn thuê/ghi chú").first()).toBeVisible();

    await admin.page.goto("/admin");
    await admin.page.getByLabel("Duyệt giáo viên mới trước khi cho dạy").uncheck();
    await admin.page.getByRole("button", { name: "Lưu cài đặt", exact: true }).click();
    await expect(admin.page.getByText(/tự kích hoạt sau khi xác minh email/)).toBeVisible();
    // The request sent earlier is no longer stuck waiting for approval.
    await waiting.page.goto("/teach/start");
    await expect(waiting.page.getByText(/không còn yêu cầu duyệt giáo viên mới/)).toBeVisible();
    await waiting.page.getByLabel(/Tôi chịu trách nhiệm/).check();
    await waiting.page.getByRole("button", { name: "Kích hoạt giảng dạy", exact: true }).click();
    await waiting.page.waitForURL("**/teach");
    const selfServe = await newAccount(browser, "self", `Thầy Nam ${RUN_ID}`);
    await selfServe.page.goto("/teach/start");
    await selfServe.page.getByLabel(/Tôi chịu trách nhiệm/).check();
    await selfServe.page.getByRole("button", { name: "Kích hoạt giảng dạy", exact: true }).click();
    await selfServe.page.waitForURL("**/teach");
    await selfServe.page.context().close();

    const narrow = await (
      await browser.newContext({ viewport: { width: 360, height: 780 } })
    ).newPage();
    await signIn(narrow, admin.email, PASSWORD);
    for (const path of [
      "/admin",
      "/admin/teachers",
      "/admin/classes",
      "/admin/assignments",
      "/admin/accounts",
      `/admin/accounts/${applicant.id}`,
      "/admin/activity",
    ]) {
      await narrow.goto(path);
      const fits = await narrow.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      );
      expect(fits, path).toBe(true);
    }
    await narrow.context().close();
  } finally {
    await setApprovalRequired(true);
    await Promise.all(
      [admin, applicant, rejected, waiting].map((account) => account.page.context().close()),
    );
  }
});

test("an admin finds a class and an account, changes them, and every change is in the log", async ({
  browser,
}) => {
  const admin = await newAccount(browser, "operator", `Điều hành ${RUN_ID}`);
  const learner = await newAccount(browser, "learner", `Đỗ Thị Hà ${RUN_ID}`);
  const owner = await newAccount(browser, "owner", `Cô Thu ${RUN_ID}`);
  const service = adminClient();
  expect((await service.from("platform_admins").insert({ user_id: admin.id })).error).toBeNull();
  expect(
    (await service.from("profiles").update({ role: "teacher" }).eq("id", owner.id)).error,
  ).toBeNull();
  const created = await service
    .from("classes")
    .insert({
      teacher_id: owner.id,
      name: `Lớp tối ${RUN_ID}`,
      join_code: RUN_ID.toUpperCase()
        .replace(/[^A-HJKMNP-Z2-9]/g, "Z")
        .padStart(8, "Q")
        .slice(-8),
    })
    .select("id")
    .single<{ id: string }>();
  expect(created.error).toBeNull();
  const classId = created.data?.id ?? "";
  expect(
    (await service.from("enrollments").insert({ class_id: classId, user_id: learner.id })).error,
  ).toBeNull();
  const { page } = admin;
  const toast = page.locator(".toaster");
  try {
    // Nobody else learns that the pages exist.
    for (const path of ["/admin/classes", `/admin/classes/${classId}`, "/admin/accounts"]) {
      await owner.page.goto(path);
      await expect(owner.page.getByRole("navigation", { name: "Các mục quản trị" })).toHaveCount(0);
      await expect(owner.page.getByText(`Lớp tối ${RUN_ID}`)).toHaveCount(0);
    }

    await page.goto("/admin");
    await page
      .getByRole("navigation", { name: "Các mục quản trị" })
      .getByRole("link", { name: "Lớp học", exact: true })
      .click();
    // Without accents and in lower case.
    await page
      .getByLabel("Tìm tên lớp, giáo viên hoặc mã lớp", { exact: true })
      .fill(`lop toi ${RUN_ID}`);
    await page.getByRole("button", { name: "Tìm", exact: true }).click();
    await expect(page.getByText("1 lớp", { exact: true })).toBeVisible();
    await page.getByRole("link", { name: `Lớp tối ${RUN_ID}`, exact: true }).click();

    await page.getByRole("link", { name: /^Học viên/ }).click();
    await page.getByRole("button", { name: `Đưa ra khỏi lớp Đỗ Thị Hà ${RUN_ID}` }).click();
    await page
      .getByRole("dialog")
      .getByRole("button", { name: "Đưa ra khỏi lớp", exact: true })
      .click();
    await expect(toast).toContainText("ra khỏi lớp");
    await expect(page.getByText("Lớp chưa có học viên.")).toBeVisible();

    await page.getByRole("link", { name: "Tên và trạng thái", exact: true }).click();
    await page.getByLabel("Tên học viên và giáo viên thấy").fill(`Lớp sáng ${RUN_ID}`);
    await page.getByRole("button", { name: "Lưu tên", exact: true }).click();
    await expect(page.getByRole("heading", { name: `Lớp sáng ${RUN_ID}`, level: 1 })).toBeVisible();
    await page.getByRole("button", { name: /^Lưu trữ lớp/ }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Lưu trữ", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Đã lưu trữ");

    // A locked account is out at once and told why; unlocking lets it back in.
    await page.goto(`/admin/accounts?q=${encodeURIComponent(learner.email)}`);
    await page.getByRole("link", { name: `Đỗ Thị Hà ${RUN_ID}`, exact: true }).click();
    await page.getByRole("button", { name: /^Khóa tài khoản/ }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Khóa", exact: true }).click();
    await expect(toast).toContainText("Đã khóa");
    await learner.page.goto("/classes");
    await expect(learner.page).toHaveURL(/\/sign-in\?error=locked/);
    await expect(learner.page.getByText(/khóa/).first()).toBeVisible();
    expect(await (await learner.page.request.get("/api/me")).json()).toMatchObject({ user: null });
    await page.getByRole("button", { name: /^Mở khóa/ }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Mở khóa", exact: true }).click();
    await expect(toast).toContainText("Đã mở khóa");
    await learner.page.goto("/classes");
    await expect(learner.page).toHaveURL(/\/classes$/);

    await page.goto("/admin/activity");
    for (const action of [
      "Quản trị viên đổi tên lớp",
      "Quản trị viên lưu trữ lớp",
      "Quản trị viên đưa học viên ra khỏi lớp",
      "Quản trị viên khóa tài khoản",
      "Quản trị viên mở khóa tài khoản",
    ]) {
      await expect(page.getByText(action, { exact: true }).first()).toBeVisible();
    }
  } finally {
    await Promise.all([admin, learner, owner].map((account) => account.page.context().close()));
  }
});
