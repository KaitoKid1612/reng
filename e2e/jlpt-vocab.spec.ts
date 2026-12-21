import { readFileSync } from "node:fs";

import { expect, test } from "@playwright/test";

const n4 = JSON.parse(readFileSync("content/vocab/n4.json", "utf8")) as {
  groups: { id: string; title: string }[];
  items: {
    word: string;
    reading: string;
    group: string;
    similar?: string;
    example: { ja: string; choices: string[] };
  }[];
};
const firstGroup = n4.groups[0];
// The answer of each fill-in question of the first topic, keyed by the sentence with its blank.
const answers = new Map(
  n4.items
    .filter((item) => item.group === firstGroup.id)
    .map((item) => [
      item.example.ja.replace(/\[\[(.+?)\]\]/u, "（　　）"),
      item.example.ja.match(/\[\[(.+?)\]\]/u)?.[1] ?? "",
    ]),
);

test("learners open N4 vocabulary from self-study and fill blanks like the exam", async ({
  page,
}) => {
  await page.goto("/self-study");
  await page.getByRole("link", { name: /Từ vựng N4/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Từ vựng N4 theo chủ đề");
  // The list opens at its first topic; each topic is its own page.
  await expect(page.locator(".vocab-entry")).toHaveCount(
    n4.items.filter((item) => item.group === firstGroup.id).length,
  );
  // 寝坊 (ねぼう) was asked in the 2012 paper.
  await expect(page.locator("#vocab-ねぼう")).toContainText("Đã ra đề 2012");

  await page.locator(`#${firstGroup.id}`).getByRole("link", { name: "Luyện chủ đề này" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    `Luyện từ vựng N4: ${firstGroup.title}`,
  );
  await page.getByLabel("Tự chọn dạng câu").check();
  await page.getByLabel("Chọn cách đọc chữ Hán (もんだい1)").uncheck();
  await page.getByLabel("Chọn từ gần nghĩa (もんだい4)").uncheck();
  await page.getByLabel("Số câu mỗi phiên").selectOption("all");
  await page.getByRole("button", { name: "Bắt đầu luyện" }).click();
  for (let index = 0; index < answers.size; index++) {
    const prompt = (await page.getByTestId("vocab-prompt").textContent()) ?? "";
    const answer = answers.get(prompt);
    expect(answer, prompt).toBeTruthy();
    await expect(page.locator(".choice-option")).toHaveCount(4);
    await page.locator(".choice-option", { hasText: new RegExp(`^${answer}$`) }).click();
    await page.getByRole("button", { name: "Kiểm tra" }).click();
    await expect(page.locator(".answer-feedback")).toContainText("Đúng rồi!");
    await expect(page.locator('.choice-option[data-result="correct"]')).toHaveCount(1);
    await page
      .getByRole("button", { name: index + 1 === answers.size ? "Xem kết quả" : "Câu tiếp theo" })
      .click();
  }
  await expect(page.locator(".result-score")).toContainText(`${answers.size}`);
});

test("the exam mode asks readings, blanks and synonyms in the paper's order", async ({ page }) => {
  const topic = n4.groups.find((group) => group.id === "feelings");
  expect(topic).toBeTruthy();
  const blank = (sentence: string) => sentence.replace(/\[\[(.+?)\]\]/u, "（　　）");
  // The right option for each prompt: a word's reading, a sentence's word, a reading's synonym.
  const rightOption = new Map<string, string>();
  for (const item of n4.items) {
    rightOption.set(item.word, item.reading);
    rightOption.set(blank(item.example.ja), item.example.ja.match(/\[\[(.+?)\]\]/u)?.[1] ?? "");
    if (item.similar) {
      rightOption.set(item.reading, item.similar);
    }
  }
  await page.goto("/jlpt-vocab/n4/practice?group=feelings");
  await expect(page.getByLabel(/Như đề JLPT/)).toBeChecked();
  await page.getByLabel("Số câu mỗi phiên").selectOption("10");
  await page.getByRole("button", { name: "Bắt đầu luyện" }).click();
  const titles: string[] = [];
  for (let index = 0; index < 10; index++) {
    const title = (await page.locator(".practice-title").textContent()) ?? "";
    titles.push(title);
    const prompt = (await page.getByTestId("vocab-prompt").textContent()) ?? "";
    const answer = rightOption.get(prompt);
    expect(answer, prompt).toBeTruthy();
    await page.locator(".choice-option", { hasText: new RegExp(`^${answer}$`) }).click();
    await page.getByRole("button", { name: "Kiểm tra" }).click();
    await expect(page.locator(".answer-feedback")).toContainText("Đúng rồi!");
    await page.getByRole("button", { name: index === 9 ? "Xem kết quả" : "Câu tiếp theo" }).click();
  }
  // 9 : 10 : 5 of ten questions is 4 readings, 4 blanks and 2 synonyms, in that order.
  expect(titles).toEqual([
    ...Array(4).fill("Chữ Hán này đọc thế nào?"),
    ...Array(4).fill("Chọn từ điền vào （　　）"),
    ...Array(2).fill("Từ hoặc cụm nào gần nghĩa nhất?"),
  ]);
  await expect(page.locator(".result-score")).toContainText("10");
});

test("the vocabulary list fits a phone and unknown levels are not found", async ({
  page,
  request,
}) => {
  await page.setViewportSize({ width: 360, height: 800 });
  await page.goto("/jlpt-vocab/n4");
  await expect(page.locator(".vocab-entry").first()).toBeVisible();
  await expect(page.locator(".vocab-entry").first()).toBeInViewport();
  // The brief view keeps the word and meaning, hides the example, and is remembered.
  // A click made while the page hydrates is dropped, so it repeats until the view changes.
  await expect(async () => {
    await page.getByRole("button", { name: "Chỉ từ và nghĩa" }).click();
    await expect(page.locator(".vocab-example").first()).toBeHidden({ timeout: 1_000 });
  }).toPass({ timeout: 15_000 });
  await page.reload();
  await expect(page.getByRole("button", { name: "Chỉ từ và nghĩa" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
  await expect(page.locator(".vocab-meaning").first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  expect((await request.get("/jlpt-vocab/n3")).status()).toBe(200);
  expect((await request.get("/jlpt-vocab/n9")).status()).toBe(404);
  // The first topic is the level's page; it has no second address.
  expect((await request.get(`/jlpt-vocab/n4/topics/${firstGroup.id}`)).status()).toBe(404);
  expect((await request.get("/jlpt-vocab/n4/topics/khong-co")).status()).toBe(404);
});

test("each topic is its own page and links from the one-page list still open the word", async ({
  page,
}) => {
  const [first, second, third] = n4.groups;
  await page.goto("/jlpt-vocab/n4");
  // The chips move between topic pages; the page holds only the chosen topic's words.
  await page
    .getByRole("navigation", { name: "Chủ đề" })
    .getByRole("link", { name: new RegExp(`^${second.title}`) })
    .click();
  await expect(page).toHaveURL(`/jlpt-vocab/n4/topics/${second.id}`);
  await expect(page.getByRole("heading", { level: 2, name: second.title })).toBeVisible();
  await expect(page.locator(".vocab-entry")).toHaveCount(
    n4.items.filter((item) => item.group === second.id).length,
  );
  await page.getByRole("link", { name: new RegExp(`^Chủ đề tiếp theo: ${third.title}`) }).click();
  await expect(page).toHaveURL(`/jlpt-vocab/n4/topics/${third.id}`);
  await expect(page).toHaveTitle(new RegExp(third.title));

  // An address of the old one-page list (#<topic>, #vocab-<reading>) opens the page holding it.
  const word = n4.items.filter((item) => item.group === third.id).at(-1);
  if (!word) {
    throw new Error(`Topic ${third.id} has no words`);
  }
  await page.goto(`/jlpt-vocab/n4#${encodeURIComponent(`vocab-${word.reading}`)}`);
  await expect(page).toHaveURL(
    `/jlpt-vocab/n4/topics/${third.id}#${encodeURIComponent(`vocab-${word.reading}`)}`,
  );
  await expect(page.locator(`[id="vocab-${word.reading}"]`)).toBeInViewport();
  await page.goto(`/jlpt-vocab/n4#${second.id}`);
  await expect(page).toHaveURL(`/jlpt-vocab/n4/topics/${second.id}`);
  await page.goto(`/jlpt-vocab/n4#${first.id}`);
  await expect(page.getByRole("heading", { level: 2, name: first.title })).toBeVisible();
});
