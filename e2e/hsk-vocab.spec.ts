import { expect, test } from "@playwright/test";

test("HSK 1 words are listed by lesson and practised with the keyboard", async ({ page }) => {
  await page.goto("/self-study");
  await page.getByRole("link", { name: "Từ vựng HSK 1", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Từ vựng HSK 1", exact: true })).toBeVisible();
  await expect(page.getByText("300 từ, 15 bài.")).toBeVisible();
  await page.getByRole("link", { name: /^2\. / }).click();
  await expect(page).toHaveURL(/\/hsk-vocab\/1\/lessons\/2$/);
  await page.getByRole("searchbox").fill("bằng hữu");
  await expect(page.locator(".vocab-entry:visible")).toHaveCount(1);
  await expect(page.locator(".vocab-entry:visible")).toContainText("朋友");

  await page.getByRole("link", { name: "Luyện bài này" }).click();
  await expect(page.getByRole("heading", { name: "Luyện từ vựng HSK 1: bài 2" })).toBeVisible();
  await page.getByRole("button", { name: "Bắt đầu luyện" }).click();
  await expect(page.getByText("Câu 1 / 10")).toBeVisible();
  await page.keyboard.press("1");
  await page.keyboard.press("Enter");
  await expect(page.getByRole("button", { name: "Câu tiếp theo" })).toBeFocused();
});
