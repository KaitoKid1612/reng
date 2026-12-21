import { readFileSync } from "node:fs";

import { expect, test } from "@playwright/test";

import { pathPoints } from "../lib/kanji-stroke-grading";

const strokesFile = JSON.parse(readFileSync("content/kanji/strokes.json", "utf8")) as {
  strokes: Record<string, string[]>;
};
const partsFile = JSON.parse(readFileSync("content/kanji/parts.json", "utf8")) as {
  parts: Record<string, { part: string }[]>;
};
const n4Items = JSON.parse(readFileSync("content/kanji/n4.json", "utf8")).items as {
  kanji: string;
  hanViet: string;
  meaning: string;
}[];
const n5 = JSON.parse(readFileSync("content/kanji/n5.json", "utf8")) as {
  items: {
    kanji: string;
    group: string;
    hanViet: string;
    meaning: string;
    words: { written: string; reading: string }[];
  }[];
};
// Written form → reading for the words of the N5 body group (口, 目, 耳, 手, 足).
const readings = new Map(
  n5.items
    .filter((item) => item.group === "body")
    .flatMap((item) => item.words.map((word) => [word.written, word.reading] as const)),
);

test("learners find the N5 kanji from self-study, read a card and practise one group", async ({
  page,
}) => {
  await page.goto("/self-study");
  await page.getByRole("link", { name: /Kanji N5–N3/ }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Kanji N5 cho người Việt");
  // The list opens at its first group; each group is its own page.
  await expect(page.locator(".kanji-card")).toHaveCount(
    n5.items.filter((item) => item.group === n5.items[0].group).length,
  );

  // 週 was asked in an official sample paper (先週, 2012). A link of the old one-page list
  // (#kanji-週) opens the page of its group, days.
  await page.goto(`/jlpt-kanji/n5#${encodeURIComponent("kanji-週")}`);
  await expect(page).toHaveURL(`/jlpt-kanji/n5/groups/days#${encodeURIComponent("kanji-週")}`);
  const card = page.locator("#kanji-週");
  await expect(card).toContainText("Chu");
  await expect(card).toContainText("Đã ra đề");
  await expect(card.locator(".kanji-paper")).toContainText("先週 (2012)");

  await page.getByRole("link", { name: "Kanji N4", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Kanji N4 cho người Việt");
  await page.getByRole("link", { name: "Kanji N5", exact: true }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Kanji N5 cho người Việt");

  // One group per page; the chip opens the body group's page.
  await expect(page.locator(".kanji-group:visible")).toHaveCount(1);
  await page
    .getByRole("navigation", { name: "Nhóm chữ" })
    .getByRole("link", { name: /^Cơ thể \(/ })
    .click();
  await expect(page).toHaveURL("/jlpt-kanji/n5/groups/body");
  await expect(page.locator(".kanji-group:visible")).toHaveCount(1);
  await page.locator("#body").getByRole("link", { name: "Luyện đề" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Luyện kanji N5: Cơ thể");
  // The exam kinds start ticked; this run types the readings instead.
  await expect(
    page.getByLabel("Chọn cách đọc: bốn cách đọc gần giống nhau, như đề JLPT"),
  ).toBeChecked();
  await page.getByLabel("Chọn cách đọc: bốn cách đọc gần giống nhau, như đề JLPT").uncheck();
  await page.getByLabel("Nhận mặt chữ: chọn chữ Hán đúng").uncheck();
  await page.getByLabel("Đọc chữ: nhìn chữ Hán, gõ cách đọc").check();
  await page.getByLabel("Số câu mỗi phiên").selectOption("all");
  await page.getByRole("button", { name: "Bắt đầu luyện" }).click();
  for (let index = 0; index < readings.size; index++) {
    const written = (await page.getByTestId("kanji-prompt").textContent()) ?? "";
    expect(readings.has(written)).toBe(true);
    await page.getByLabel("Cách đọc bằng hiragana").fill(readings.get(written) ?? "");
    await page.getByRole("button", { name: "Kiểm tra" }).click();
    await expect(page.locator(".answer-feedback")).toContainText("Đúng rồi!");
    await page
      .getByRole("button", { name: index + 1 === readings.size ? "Xem kết quả" : "Câu tiếp theo" })
      .click();
  }
  await expect(page.locator(".result-score")).toContainText(`${readings.size}`);
});

test("a guest learns the N5 body kanji: stroke order, writing, then a quiz until all are right", async ({
  page,
}) => {
  const body = n5.items.filter((item) => item.group === "body");
  // The right option of each quiz question, from what the question shows.
  const answers = new Map<string, string>();
  for (const item of body) {
    const name = item.hanViet.toLocaleUpperCase("vi");
    answers.set(`Chữ này nghĩa là gì?|${item.kanji}`, `${name} – ${item.meaning}`);
    answers.set(`Chữ nào đúng?|${name}`, item.kanji);
    for (const word of item.words) {
      answers.set(`Từ này đọc thế nào?|${word.written}`, word.reading);
    }
  }

  await page.goto("/jlpt-kanji/n5/groups/body");
  await page.locator("#body").getByRole("link", { name: "Học nhóm này" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Học kanji N5: Cơ thể");
  await expect(page.getByRole("img", { name: "Thứ tự viết chữ 口: 3 nét" })).toBeVisible();
  await expect(page.getByRole("heading", { level: 2 })).toContainText(body[0].meaning);

  // The square grades each stroke: 口 written from its last stroke is out of order; written in
  // order along KanjiVG's strokes every stroke snaps, and the character earns its stars.
  const pad = page.getByRole("img", { name: /^Ô tập viết chữ 口/ });
  await pad.scrollIntoViewIfNeeded();
  const box = await pad.boundingBox();
  if (!box) {
    throw new Error("The writing square has no size");
  }
  const square = box;
  const mouth = strokesFile.strokes["口"];
  async function write(stroke: string) {
    const points = pathPoints(stroke).map((point) => ({
      x: square.x + (point.x / 109) * square.width,
      y: square.y + (point.y / 109) * square.height,
    }));
    await page.mouse.move(points[0].x, points[0].y);
    await page.mouse.down();
    for (const point of points.slice(1)) {
      await page.mouse.move(point.x, point.y);
    }
    await page.mouse.up();
  }
  await write(mouth[2]);
  await expect(page.getByText("Đó là nét 3. Giờ cần viết nét 1")).toBeVisible();
  for (const stroke of mouth) {
    await write(stroke);
  }
  await expect(page.getByText("Xong chữ 口! Đúng ngay từ lần đầu 2/3 nét.")).toBeVisible();
  await expect(page.getByRole("img", { name: "2 trên 3 sao" })).toBeVisible();

  for (let index = 1; index < body.length; index++) {
    await page.getByRole("button", { name: "Chữ tiếp" }).click();
  }
  await page.getByRole("button", { name: "Làm bài kiểm tra" }).click();
  for (let index = 0; index < body.length * 3; index++) {
    const title = await page.locator(".kanji-learn-quiz .practice-title").innerText();
    const prompt = await page
      .locator(".kanji-learn-quiz")
      .locator(".flashcard-front, .kanji-quiz-name")
      .innerText();
    const shown = `${title}|${prompt}`;
    const answer = answers.get(shown);
    expect(answer, shown).toBeTruthy();
    await page.locator(".kanji-quiz-option").filter({ hasText: answer }).first().click();
    await expect(page.locator(".answer-feedback")).toContainText("Đúng rồi!");
    await page.keyboard.press("Enter");
  }
  await expect(page.getByRole("heading", { name: "Xong lượt 5 chữ" })).toBeFocused();
  await expect(page.getByText("Bạn trả lời đúng hết ngay lần đầu.")).toBeVisible();
  await expect(page.getByRole("link", { name: "Đăng nhập" }).last()).toHaveAttribute(
    "href",
    "/sign-in?next=%2Fjlpt-kanji%2Fn5%2Flearn",
  );
});

test("the kanji lists fit a phone and unknown levels are not found", async ({ page, request }) => {
  await page.setViewportSize({ width: 360, height: 800 });
  for (const path of ["n5", "n4", "n3", "n5/radicals", "n4/radicals", "n3/radicals"]) {
    await page.goto(`/jlpt-kanji/${path}`);
    await expect(page.locator(".kanji-card").first()).toBeVisible();
    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
    ).toBe(true);
  }
  await page.goto("/jlpt-kanji/n3/learn");
  await expect(page.locator(".kanji-study")).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(
    true,
  );
  expect((await request.get("/jlpt-kanji/n2")).status()).toBe(404);
  expect((await request.get("/jlpt-kanji/n2/learn")).status()).toBe(404);
});

test("the exam kinds offer near-miss readings, and the Hán Việt rules are counted", async ({
  page,
}) => {
  await page.goto("/jlpt-kanji/n5/practice?group=time");
  await page.getByLabel("Nhận mặt chữ: chọn chữ Hán đúng").uncheck();
  await page.getByRole("button", { name: "Bắt đầu luyện" }).click();
  await expect(page.locator(".choice-option")).toHaveCount(4);
  const options = await page.locator(".choice-option").allTextContents();
  expect(options.every((option) => /^[ぁ-ゖ]+$/u.test(option.trim()))).toBe(true);

  await page.goto("/jlpt-kanji/n5");
  const rulesLink = page.getByRole("link", { name: "Đoán âm On từ âm Hán Việt" });
  await expect(rulesLink).toHaveAttribute("href", "/jlpt-kanji/han-viet");
  await page.goto("/jlpt-kanji/han-viet");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Đoán âm On từ âm Hán Việt");
  const ending = page.getByRole("row", { name: /^-c, -ch/ });
  await expect(ending).toContainText("く hoặc き");
  await expect(ending.locator(".han-viet-rate")).toHaveText(/^\d+\/\d+$/);
});

test("learners switch to the radical view, open one radical, see N5 kanji it shares and practise it", async ({
  page,
}) => {
  await page.goto("/jlpt-kanji/n4");
  await page.getByRole("link", { name: "Theo bộ", exact: true }).click();
  await page.waitForURL("**/jlpt-kanji/n4/radicals");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Kanji N4 theo bộ thủ");
  // The person radical leads at N4, with the N5 kanji that share it already learnt.
  const person = page.locator("#bo-9");
  await expect(person.getByRole("heading", { level: 2 })).toHaveText("Bộ Nhân 人・亻");
  await expect(person.locator(".kanji-card")).toHaveCount(11);
  await expect(person.locator(".kanji-radical-learnt")).toContainText("休");
  // Under its radical's heading a card does not repeat the radical; a kanji of a sound family
  // names the others. Cards of "Bộ khác" each name their own radical.
  const lend = page.locator("#kanji-代");
  await expect(lend).not.toContainText("Nhân (người)");
  await expect(lend).toContainText("貸 cùng đọc タイ");

  await expect(person.getByRole("link", { name: "Luyện bộ này" })).toHaveAttribute(
    "href",
    "/jlpt-kanji/n4/practice?radical=9",
  );

  await page.getByRole("link", { name: /^雨 Vũ/ }).click();
  await expect(page).toHaveURL("/jlpt-kanji/n4/radicals/bo-173");
  await expect(page.locator("#bo-173")).toBeVisible();
  await expect(person).toBeHidden();
  await page.getByRole("link", { name: /^Bộ khác/ }).click();
  await expect(page).toHaveURL("/jlpt-kanji/n4/radicals/bo-khac");
  await expect(
    page.locator("#bo-khac .kanji-card").first().locator(".kanji-radical-label", { hasText: "Bộ" }),
  ).toHaveCount(1);

  await page.goto("/jlpt-kanji/n4/practice?radical=9");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Luyện kanji N4: bộ Nhân 人・亻",
  );

  // A structural radical says its kanji share no meaning (reached by a link of the old one-page
  // list); the sound families have their section.
  await page.goto("/jlpt-kanji/n5/radicals#bo-1");
  await expect(page).toHaveURL("/jlpt-kanji/n5/radicals/bo-1");
  await expect(page.locator("#bo-1")).toContainText("không cùng nghĩa");
  await page.goto("/jlpt-kanji/han-viet#cung-phan-am");
  await expect(page.locator(".phonetic-families > li")).toHaveCount(10);
});

test("on a phone the flashcard buttons stay on screen and never cover the turned card", async ({
  page,
}) => {
  // What an iPhone shows between the browser's own bars.
  await page.setViewportSize({ width: 390, height: 664 });
  await page.goto("/jlpt-kanji/n5/cards");
  const flip = page.getByRole("button", { name: "Lật thẻ" });
  await expect(flip).toBeInViewport({ ratio: 1 });
  await flip.click();
  const card = page.locator(".flashcard");
  await expect(card).toContainText("NHẤT");
  await expect(page.getByRole("button", { name: "Thẻ sau" })).toBeInViewport({ ratio: 1 });
  await expect
    .poll(async () => {
      const face = await card.boundingBox();
      const actions = await page.locator(".flashcard-actions").boundingBox();
      return face && actions ? face.y >= 0 && face.y + face.height <= actions.y + 1 : false;
    })
    .toBe(true);
});

test("a guest turns the N4 kanji flashcards of one group from the kanji page", async ({ page }) => {
  await page.goto("/jlpt-kanji/n4");
  await page
    .getByRole("navigation", { name: "Nhóm chữ" })
    .getByRole("link", { name: /^Thời gian và bốn mùa \(/ })
    .click();
  await page.locator("#time-seasons").getByRole("link", { name: "Flashcard" }).click();
  await expect(page).toHaveURL(/\/jlpt-kanji\/n4\/cards\?group=time-seasons$/);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(
    "Flashcard kanji N4: Thời gian và bốn mùa",
  );
  await expect(page.locator(".question-meta").first()).toContainText("Thẻ 1 /");
  await page.getByRole("button", { name: "Lật thẻ" }).click();
  // 朝: readings, Sino-Vietnamese reading with meaning, and its words once turned.
  const card = page.locator(".flashcard");
  await expect(card).toContainText("チョウ・あさ");
  await expect(card).toContainText("TRIỀU – buổi sáng");
  await expect(card.locator(".flashcard-examples li")).toHaveCount(3);
  // A guest is asked to sign in before any rating is saved.
  await expect(page.getByRole("link", { name: "Đăng nhập tài khoản học viên" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Nhớ" })).toHaveCount(0);

  await page.goto("/jlpt-kanji/n9/cards");
  await expect(page.getByRole("heading", { level: 1 })).not.toHaveText(/Flashcard kanji/);
});

test("a guest builds N4 kanji from their parts: a wrong tile is marked, a right build is drawn", async ({
  page,
}) => {
  await page.goto("/jlpt-kanji/n4");
  await page.getByRole("link", { name: "Ghép chữ từ các bộ" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Ghép chữ N4: cả cấp");
  const tiles = page.locator(".kanji-build-tile");
  for (let round = 0; round < 10; round++) {
    await expect(page.locator(".question-meta").first()).toContainText(`Câu ${round + 1}/10`);
    const prompt = await page.locator(".kanji-build-prompt strong").innerText();
    const item = n4Items.find(
      (entry) => `${entry.hanViet.toLocaleUpperCase("vi")} – ${entry.meaning}` === prompt,
    );
    const answer = (item && partsFile.parts[item.kanji]?.map((part) => part.part)) ?? [];
    expect(answer.length).toBeGreaterThan(1);
    const shown = await page.locator(".kanji-build-tile-part").allInnerTexts();
    if (round === 0) {
      // A tile that is not in the character is marked and taken back.
      const decoy = shown.findIndex((part) => !answer.includes(part));
      // A click made while the game hydrates is dropped in development, so it repeats until the
      // tile shows as picked.
      await expect(async () => {
        await tiles.nth(decoy).click();
        await expect(tiles.nth(decoy)).toHaveAttribute("aria-pressed", "true", { timeout: 2000 });
      }).toPass({ timeout: 15_000 });
      await page.getByRole("button", { name: "Ghép", exact: true }).click();
      await expect(page.getByRole("status")).toHaveText(
        `Chưa đúng: ${shown[decoy]} không có trong chữ này.`,
      );
      await expect(tiles.nth(decoy)).toHaveAttribute("aria-pressed", "false");
    }
    const used: number[] = [];
    for (const part of answer) {
      const tile = shown.findIndex((value, index) => value === part && !used.includes(index));
      used.push(tile);
      await tiles.nth(tile).click();
    }
    await page.keyboard.press("Enter");
    await expect(page.getByRole("status")).toContainText(`Đúng rồi! ${item?.kanji} =`);
    await expect(page.getByRole("img", { name: `Chữ ${item?.kanji}` })).toBeVisible();
    await page.getByRole("button", { name: round === 9 ? "Xem kết quả" : "Câu tiếp" }).click();
  }
  await expect(page.getByRole("heading", { name: "Ghép xong 10 chữ" })).toBeFocused();
  await expect(page.getByText("Đúng ngay từ lần đầu 9/10 chữ.")).toBeVisible();
  await expect(page.getByRole("img", { name: "2 trên 3 sao" })).toBeVisible();
  await page.getByRole("button", { name: "Chơi ván mới" }).click();
  await expect(page.locator(".question-meta").first()).toContainText("Câu 1/10");
});

test("a guest plays the N5 sixty-second challenge: time is won and lost, the best score stays", async ({
  page,
}) => {
  // The right option of the question on screen, from what it shows.
  async function rightOption() {
    const title = await page.locator(".practice-title").innerText();
    if (title === "Chữ này nghĩa là gì?") {
      const kanji = await page.locator(".flashcard-front").innerText();
      const item = n5.items.find((entry) => entry.kanji === kanji);
      return item ? `${item.hanViet.toLocaleUpperCase("vi")} – ${item.meaning}` : "";
    }
    if (title === "Từ này đọc thế nào?") {
      const written = await page.locator(".flashcard-front").innerText();
      const words = n5.items.flatMap((entry) => entry.words);
      return words.find((word) => word.written === written)?.reading ?? "";
    }
    const name = await page.locator(".kanji-quiz-name").innerText();
    const hint = await page.locator(".flashcard p").innerText();
    return (
      n5.items.find(
        (entry) => entry.hanViet.toLocaleUpperCase("vi") === name && hint === entry.meaning,
      )?.kanji ?? ""
    );
  }
  const options = page.locator(".kanji-quiz-option");

  await page.clock.install();
  await page.goto("/jlpt-kanji/n5");
  await page.getByRole("link", { name: "Thử thách 60 giây" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Thử thách 60 giây N5: cả cấp");
  // A click made while the game hydrates is dropped, so it repeats until the clock shows.
  await expect(async () => {
    await page.getByRole("button", { name: "Bắt đầu" }).click({ timeout: 2000 });
    await expect(page.locator(".kanji-challenge-clock")).toHaveText("60 giây", { timeout: 2000 });
  }).toPass({ timeout: 15_000 });

  const answer = await rightOption();
  await options.filter({ has: page.getByText(answer, { exact: true }) }).click();
  await expect(page.locator(".kanji-challenge-score")).toHaveText("1 điểm");
  await expect(page.locator(".kanji-challenge-clock")).toHaveText("62 giây");
  await page.clock.runFor(400);

  const next = await rightOption();
  await options
    .filter({ hasNot: page.getByText(next, { exact: true }) })
    .first()
    .click();
  await expect(page.locator(".kanji-challenge-combo")).toHaveText("Chuỗi 0");
  await expect(page.locator(".kanji-challenge-clock")).toHaveText(/^5\d giây$/);

  await page.clock.fastForward(70_000);
  await expect(page.getByRole("heading", { name: "Hết giờ!" })).toBeFocused();
  await expect(page.locator(".kanji-challenge-points")).toHaveText("1 điểm");
  await expect(page.locator(".kanji-challenge-missed li")).toHaveCount(1);
  await page.getByRole("button", { name: "Chơi lại" }).click();
  await expect(page.getByText("Kỷ lục của bạn: 1 điểm")).toBeVisible();
});

test("a guest opens the N5 mastery map: every kanji is a cell, and signing in shows the stages", async ({
  page,
}) => {
  await page.goto("/jlpt-kanji/n5");
  await page.getByRole("link", { name: "Hạng thuộc chữ" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Hạng thuộc chữ N5");
  await expect(page.getByRole("link", { name: "Đăng nhập", exact: true }).last()).toHaveAttribute(
    "href",
    "/sign-in?next=%2Fjlpt-kanji%2Fn5%2Fprogress",
  );
  await expect(page.locator(".kanji-progress-cells a")).toHaveCount(n5.items.length);
  await expect(page.locator(".kanji-progress-cells a[data-stage='unseen']")).toHaveCount(
    n5.items.length,
  );
  await page.getByRole("link", { name: "口 miệng; cửa: Chưa học" }).click();
  // The list opens the page of the character's group and scrolls to its card.
  await expect(page).toHaveURL(`/jlpt-kanji/n5/groups/body#kanji-${encodeURIComponent("口")}`);
  await expect(page.locator("#kanji-口")).toBeInViewport();
});

test("learning a radical batch preserves its scope and shows the character's components", async ({
  page,
  request,
}) => {
  await page.goto("/jlpt-kanji/n4/radicals#bo-9");
  await page.locator("#bo-9").getByRole("link", { name: "Học bộ này" }).click();
  await expect(page).toHaveURL(/learn\?radical=9$/);
  await expect(page.getByRole("heading", { level: 1 })).toContainText("bộ Nhân");
  await expect(page.locator(".kanji-study-parts figcaption")).toContainText("亻");
  await page.goto("/jlpt-kanji/n4/learn?radical=9&from=5");
  await expect(page.locator(".kanji-learn-progress")).toContainText("Chữ 6–10 trong 11 chữ");
  expect((await request.get("/jlpt-kanji/n4/learn?radical=999")).status()).toBe(404);
});
