import { expect, test } from "@playwright/test";

import type { Page } from "@playwright/test";

for (const width of [1280, 360]) {
  test(`visitors can find classroom, self-study and teaching paths at ${width}px`, async ({
    page,
  }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/");
    await expect(
      page.getByRole("link", { name: "Tự học miễn phí, chưa cần tài khoản", exact: true }),
    ).toHaveAttribute("href", "/self-study");
    await page.getByRole("link", { name: "Vào lớp bằng mã", exact: true }).click();
    await expect(page).toHaveURL(/\/join-class$/);
    await expect(page.getByRole("heading", { level: 1, name: "Vào lớp" })).toBeVisible();

    await page.goto("/");
    await page.getByRole("link", { name: "Xem các môn tự học", exact: true }).click();
    await expect(page).toHaveURL(/\/self-study$/);
    await expect(page.getByRole("heading", { level: 2, name: "Tiếng Nhật" })).toBeVisible();
    await page.goto("/");
    await page.getByRole("link", { name: "Tìm hiểu cách dạy trên Reng" }).click();
    await expect(page).toHaveURL(/\/for-teachers$/);
    // The platform is not tied to a subject; subjects are listed further down the page.
    await expect(page.getByRole("heading", { level: 1 })).toContainText("dạy online");
    await expect(page.getByRole("heading", { level: 2, name: "Môn học hiện có" })).toBeVisible();

    for (const path of ["/", "/join-class", "/for-teachers", "/self-study"]) {
      await page.goto(path);
      expect(
        await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
        path,
      ).toBe(true);
      await openMenuOnPhone(page, width);
      await expect(
        page.getByRole("navigation", { name: "Điều hướng chính" }).getByRole("link", {
          name: "Vào lớp",
          exact: true,
        }),
      ).toBeVisible();
    }
    await page.goto("/");
    await openMenuOnPhone(page, width);
    await expect(
      page.getByRole("navigation", { name: "Điều hướng chính" }).getByRole("link", {
        name: "Đăng nhập",
        exact: true,
      }),
    ).toBeVisible();
    await page.screenshot({ path: `test-results/home-flow-${width}.png`, fullPage: true });
  });
}

// Phones fold the menu behind a toggle; wider screens show it in the header.
async function openMenuOnPhone(page: Page, width: number) {
  if (width > 600) {
    return;
  }
  await page.getByRole("button", { name: "Menu", exact: true }).click();
}

test("the phone header keeps the person's main page and folds the rest", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/kana");
  const header = page.locator(".site-header");
  const navigation = page.getByRole("navigation", { name: "Điều hướng chính" });
  await expect(header.locator(".header-shortcut")).toHaveText("Đăng nhập");
  await expect(navigation).toBeHidden();
  // The folded header leaves the first screen to the page, not to a wall of links. A visitor has
  // no Japanese class, so no JLPT countdown either.
  expect((await header.locator(".header-inner").boundingBox())?.height ?? 0).toBeLessThan(90);
  await expect(header.locator(".jlpt-countdown")).toHaveCount(0);
  const toggle = page.getByRole("button", { name: "Menu", exact: true });
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
  await toggle.click();
  await expect(page.getByRole("button", { name: "Đóng", exact: true })).toHaveAttribute(
    "aria-expanded",
    "true",
  );
  // Subject tools are not header entries; the kana chart belongs to the Tự học area.
  await expect(navigation.getByRole("link", { name: "Luyện kana", exact: true })).toHaveCount(0);
  const selfStudy = navigation.getByRole("link", { name: "Tự học", exact: true });
  await expect(selfStudy).toHaveAttribute("aria-current", "page");
  await selfStudy.click();
  await expect(page).toHaveURL(/\/self-study$/);
  await expect(navigation).toBeHidden();
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  await page.keyboard.press("Escape");
  await expect(navigation).toBeHidden();
  await expect(page.getByRole("button", { name: "Menu", exact: true })).toBeFocused();
});

test("teachers can reach teaching and learning directly from the header", async ({ page }) => {
  // Only the header's account summary is simulated; protected routes retain their real guards.
  await page.route("**/api/me", (route) =>
    route.fulfill({
      json: {
        user: { name: "Giáo viên", role: "teacher", isAdmin: false, hasJapaneseClass: true },
      },
    }),
  );
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/");
  // The daily pages sit in the bar at the bottom, so the header needs no shortcut.
  await expect(page.locator(".site-header .header-shortcut")).toHaveCount(0);
  const bar = page.getByRole("navigation", { name: "Điều hướng nhanh" });
  await expect(bar.getByRole("link", { name: "Giảng dạy", exact: true })).toBeVisible();
  const today = bar.getByRole("link", { name: "Hôm nay", exact: true });
  await expect(today).toHaveAttribute("aria-current", "page");
  // The header menu's pills stay out of the bar: a straight line marks the page, and the hover a
  // tap leaves behind does not light a second entry.
  const selfStudy = bar.getByRole("link", { name: "Tự học", exact: true });
  await selfStudy.hover();
  for (const link of [today, selfStudy]) {
    await expect(link).toHaveCSS("background-color", "rgba(0, 0, 0, 0)");
    await expect(link).toHaveCSS("border-radius", "0px");
  }
  const barBox = await bar.boundingBox();
  expect((barBox?.y ?? 0) + (barBox?.height ?? 0)).toBe(800);
  // A Japanese class brings the JLPT clock, one short line under the folded header.
  const countdown = page.locator(".site-header .jlpt-countdown");
  await expect(countdown).toContainText(/Còn \d+ ngày|Hôm nay thi JLPT/);
  expect((await countdown.boundingBox())?.height ?? 0).toBeLessThanOrEqual(40);
  await page.getByRole("button", { name: "Menu", exact: true }).click();
  const navigation = page.getByRole("navigation", { name: "Điều hướng chính" });
  await expect(navigation.getByRole("link", { name: "Giảng dạy", exact: true })).toHaveAttribute(
    "href",
    "/teach",
  );
  // A teacher's own classes are under Giảng dạy; this entry is where they study as a learner.
  await expect(navigation.getByRole("link", { name: "Lớp đang học", exact: true })).toHaveAttribute(
    "href",
    "/classes",
  );
  // Signed-in teachers no longer see the visitor pages.
  await expect(navigation.getByRole("link", { name: "Cho giáo viên", exact: true })).toHaveCount(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  // On a desktop the clock shares the menu's line instead of taking a row of its own.
  await page.setViewportSize({ width: 1440, height: 900 });
  const menuBox = await navigation.boundingBox();
  const clockBox = await countdown.boundingBox();
  expect(Math.abs((clockBox?.y ?? 0) - (menuBox?.y ?? 0))).toBeLessThan(1);
  expect(clockBox?.x ?? 0).toBeGreaterThanOrEqual((menuBox?.x ?? 0) + (menuBox?.width ?? 0));
});

test("students see their classes first and no teaching or visitor links", async ({ page }) => {
  await page.route("**/api/me", (route) =>
    route.fulfill({
      json: {
        user: { name: "Học viên", role: "student", isAdmin: false, hasJapaneseClass: false },
      },
    }),
  );
  await page.goto("/");
  const navigation = page.getByRole("navigation", { name: "Điều hướng chính" });
  await expect(navigation.getByRole("link").first()).toHaveText("Lớp của tôi");
  // Without a Japanese class (a Chinese class, say) there is no JLPT countdown.
  await expect(page.locator(".site-header .jlpt-countdown")).toHaveCount(0);
  await expect(navigation.getByRole("link", { name: "Giảng dạy", exact: true })).toHaveCount(0);
  await expect(navigation.getByRole("link", { name: "Vào lớp", exact: true })).toHaveCount(0);
});

const STUDENT = {
  user: { name: "Lan Anh", role: "student", isAdmin: false, hasJapaneseClass: true },
};
const STUDY_WEEK = ["studied", "studied", "studied", "today", "future", "future", "future"].map(
  (state, index) => ({ day: `2026-12-${21 + index}`, state }),
);
// A learner of an N3 class with nothing to hand in and no card due.
const FREE_DAY = {
  agenda: { rows: [], moreAssignmentCount: 0 },
  streak: {
    days: 3,
    hasStudiedToday: false,
    previousMilestone: 3,
    nextMilestone: 7,
    week: STUDY_WEEK,
  },
  answeredToday: 0,
  hasClass: true,
  kanjiLevel: "n3",
};

test("a day without homework leads to what still earns the day's stamp", async ({ page }) => {
  await page.route("**/api/me", (route) => route.fulfill({ json: STUDENT }));
  await page.route("**/api/me/agenda", (route) => route.fulfill({ json: FREE_DAY }));
  await page.goto("/");
  const day = page.getByRole("region", { name: "Hôm nay không có bài phải nộp" });
  await expect(day).toContainText("Học một lượt chữ mới là có dấu hôm nay.");
  // The red flower is only for a day studied.
  await expect(day.locator(".study-stamp")).toHaveCount(0);
  await day.getByRole("link", { name: "Học chữ mới" }).click();
  await expect(page).toHaveURL(/\/jlpt-kanji\/n3\/learn$/);
});

test("a lost connection says so and offers another try, never an empty start page", async ({
  page,
}) => {
  // This browser was signed in before; now nobody can say who is here.
  await page.addInitScript(() => localStorage.setItem("reng-signed-in", "1"));
  await page.route("**/api/me", (route) => route.abort());
  await page.route("**/api/me/agenda", (route) => route.fulfill({ status: 500, json: {} }));
  await page.goto("/");
  await expect(page.getByRole("heading", { level: 1, name: "Chưa kết nối được" })).toBeVisible();

  // The account answers again, today's plan still does not.
  await page.unroute("**/api/me");
  await page.route("**/api/me", (route) => route.fulfill({ json: STUDENT }));
  await page.getByRole("button", { name: "Thử lại", exact: true }).click();
  const unread = page.getByRole("region", { name: "Chưa tải được việc hôm nay" });
  await expect(unread.getByRole("link", { name: "Mở Lớp của tôi" })).toBeVisible();

  // Once the connection is back the page asks again by itself.
  await page.unroute("**/api/me/agenda");
  await page.route("**/api/me/agenda", (route) => route.fulfill({ json: FREE_DAY }));
  await page.evaluate(() => window.dispatchEvent(new Event("online")));
  await expect(page.getByRole("region", { name: "Hôm nay không có bài phải nộp" })).toBeVisible();
});

test("old Sheet archive links lead to the learner's progress", async ({ page }) => {
  await page.goto("/history");
  await expect(page).toHaveURL(/\/(progress|sign-in)/);
});
