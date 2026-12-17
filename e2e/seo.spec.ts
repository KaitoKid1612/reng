import { expect, test } from "@playwright/test";

import type { Page } from "@playwright/test";

const ORIGIN = "http://127.0.0.1:3217";

async function readJsonLd(page: Page) {
  const scripts = await page.locator('script[type="application/ld+json"]').allTextContents();
  return scripts.map((script): unknown => JSON.parse(script));
}

test("robots and sitemap expose public pages and keep private areas out", async ({ request }) => {
  const robots = await (await request.get("/robots.txt")).text();
  expect(robots).toContain("Disallow: /teach");
  expect(robots).toContain("Disallow: /admin");
  expect(robots).toContain("Disallow: /lessons/*/slide");
  expect(robots).toContain(`Sitemap: ${ORIGIN}/sitemap.xml`);
  const sitemap = await (await request.get("/sitemap.xml")).text();
  expect(sitemap).toContain(`<loc>${ORIGIN}/for-teachers</loc>`);
  expect(sitemap).toContain(`<loc>${ORIGIN}/lessons/lesson-01</loc>`);
  expect(sitemap).toContain(`<loc>${ORIGIN}/guide</loc>`);
  expect(sitemap).toContain(`<loc>${ORIGIN}/privacy</loc>`);
  expect(sitemap).toContain(`<loc>${ORIGIN}/terms</loc>`);
  expect(sitemap).not.toContain("?version=");
});

test("the privacy policy and terms are linked from every page and name who to contact", async ({
  page,
}) => {
  const pages = [
    { link: "Quyền riêng tư", path: "/privacy", heading: "Chính sách quyền riêng tư" },
    { link: "Điều khoản", path: "/terms", heading: "Điều khoản sử dụng" },
  ];
  for (const { link, path, heading } of pages) {
    await page.goto("/self-study");
    await page.getByRole("contentinfo").getByRole("link", { name: link, exact: true }).click();
    await expect(page).toHaveURL(new RegExp(`${path}$`));
    await page.reload();
    await expect(page.getByRole("heading", { level: 1, name: heading })).toBeVisible();
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${ORIGIN}${path}`);
    await expect(page.getByText("Có hiệu lực từ 17/12/2026.")).toBeVisible();
    await expect(page.getByText(/do Beto vận hành/)).toBeVisible();
    await expect(page.getByRole("link", { name: "leviet1612@gmail.com" }).first()).toHaveAttribute(
      "href",
      "mailto:leviet1612@gmail.com",
    );
  }
  // No placeholder from the draft is left on either page.
  await expect(page.locator("main")).not.toContainText("[");
  // A switch at the top moves between the two documents; the contents mark the section read.
  await page
    .getByRole("navigation", { name: "Văn bản pháp lý" })
    .getByRole("link", { name: "Quyền riêng tư" })
    .click();
  await expect(page).toHaveURL(/\/privacy$/);
  await expect(
    page
      .getByRole("navigation", { name: "Văn bản pháp lý" })
      .getByRole("link", { name: "Quyền riêng tư" }),
  ).toHaveAttribute("aria-current", "page");
  await expect(page.locator("main")).not.toContainText("[");
  const contents = page.getByRole("navigation", { name: "Mục lục chính sách quyền riêng tư" });
  const rights = contents.getByRole("link", { name: "6. Quyền của bạn" });
  await rights.click();
  await expect(page).toHaveURL(/#your-rights$/);
  await expect(rights).toHaveAttribute("aria-current", "location");
  await page.setViewportSize({ width: 360, height: 780 });
  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(fits).toBe(true);
});

// Crawlers load every URL directly. A click made before hydration finishes can leave the previous
// page's head tags behind for the rest of the visit, so head tags are checked after a fresh load.
test("the teacher landing page has a clear heading, description, canonical and FAQ data", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Cho giáo viên", exact: true }).click();
  await page.waitForURL("**/for-teachers");
  await page.reload();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Mở lớp dạy online cho học viên Việt Nam",
  );
  await expect(page).toHaveTitle("Mở lớp dạy online cho học viên Việt Nam | Reng");
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /Google Meet/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    `${ORIGIN}/for-teachers`,
  );
  const [graph] = await readJsonLd(page);
  expect(JSON.stringify(graph)).toContain('"@type":"FAQPage"');
  await page.getByRole("link", { name: "Đăng ký giáo viên" }).first().click();
  await page.waitForURL("**/sign-up/teacher");
});

test("lesson pages use the lesson URL as canonical and describe the lesson", async ({ page }) => {
  await page.goto("/lessons");
  await page.getByRole("link", { name: "Đọc bài" }).first().click();
  await page.waitForURL(/\/lessons\/lesson-01\?version=/);
  await page.reload();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
    "href",
    `${ORIGIN}/lessons/lesson-01`,
  );
  await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /.+/);
  const [resource] = await readJsonLd(page);
  expect(resource).toMatchObject({ "@type": "LearningResource", inLanguage: "ja" });
  await page.goto("/lessons/lesson-01/slide#1");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /noindex/);
});

test("the home page names the service and the landing page fits a 360px screen", async ({
  browser,
}) => {
  const context = await browser.newContext({ viewport: { width: 360, height: 780 } });
  const page = await context.newPage();
  await page.goto("/");
  // Next serializes the root canonical without a trailing slash; both forms are the same URL.
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", ORIGIN);
  await expect(page.getByRole("heading", { name: "Tôi muốn giảng dạy" })).toBeVisible();
  for (const path of ["/", "/for-teachers"]) {
    await page.goto(path);
    const fits = await page.evaluate(
      () => document.documentElement.scrollWidth <= window.innerWidth,
    );
    expect(fits, path).toBe(true);
  }
  await context.close();
});

test("the user guide is linked from every page, covers both roles and fits a 360px screen", async ({
  page,
}) => {
  await page.goto("/");
  await page.getByRole("contentinfo").getByRole("link", { name: "Hướng dẫn sử dụng" }).click();
  await expect(page).toHaveURL(/\/guide$/);
  await page.reload();
  await expect(page.getByRole("heading", { level: 1, name: "Hướng dẫn sử dụng" })).toBeVisible();
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", `${ORIGIN}/guide`);
  // One role at a time; the first tab is the learner's.
  await expect(page.getByRole("heading", { name: "Dành cho học viên" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Dành cho giáo viên" })).toBeHidden();
  const tabs = page.getByRole("navigation", { name: "Chọn phần hướng dẫn" });
  await tabs.getByRole("link", { name: /^Giáo viên/ }).click();
  await expect(page).toHaveURL(/#giao-vien$/);
  await expect(page.getByRole("heading", { name: "Dành cho giáo viên" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Dành cho học viên" })).toBeHidden();
  await page.setViewportSize({ width: 360, height: 780 });
  const fits = await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
  expect(fits).toBe(true);
  // A link from elsewhere to one topic opens its tab and its folded block.
  await page.goto("/");
  await page.goto("/guide#learner-practice");
  await expect(page.locator("#learner-practice")).toHaveAttribute("open", "");
  await expect(page.locator("#learner-practice")).toBeInViewport();
});

test("a legal page keeps its contents beside the text, and in a bar on a phone", async ({
  page,
}) => {
  await page.goto("/terms");
  const contents = page.getByRole("navigation", { name: "Mục lục điều khoản sử dụng" });
  const links = contents.getByRole("link");
  await links.nth(2).click();
  await expect(links.nth(2)).toHaveAttribute("aria-current", "location");
  await page.setViewportSize({ width: 360, height: 780 });
  const toggle = contents.getByRole("button", { name: /^Mục lục/ });
  await expect(links.nth(4)).toBeHidden();
  // From the top of the page the bar sits low on the screen; the list must still open in view.
  await page.evaluate(() => window.scrollTo(0, 0));
  await toggle.click();
  await expect(page.locator("#guide-toc-list")).toBeInViewport({ ratio: 1 });
  await links.nth(4).click();
  await expect(toggle).toHaveAttribute("aria-expanded", "false");
});
