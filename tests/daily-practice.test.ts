import assert from "node:assert/strict";
import { test } from "node:test";

import {
  dailyPracticeSizeOptions,
  dailySourceState,
  daysBefore,
  endOfVietnamDay,
  followClassProgress,
  isDailyQuestionType,
  openN3UnitTags,
  orderDailySourceLessons,
  questionsForOpenN3Units,
  repeatsEveryDay,
  selectBalancedDailyQuestions,
  selectDailyQuestions,
  selectDailyQuestionsWithListeningQuota,
  toVietnamDate,
} from "../lib/daily-practice";

test("the daily size menu offers a full test only with its own JLPT layout", () => {
  const usual = [5, 7, 10, 15, 20, 30, 40, 60, 70];
  assert.deepEqual(dailyPracticeSizeOptions("balanced", null), usual);
  assert.deepEqual(dailyPracticeSizeOptions("jlpt-n5", null), [...usual.slice(0, 7), 53, 60, 70]);
  assert.deepEqual(dailyPracticeSizeOptions("jlpt-n4", 20), [...usual.slice(0, 8), 67, 70]);
  assert.deepEqual(dailyPracticeSizeOptions("jlpt-n3", null), [...usual, 84]);
  // A size in use stays listed whatever the layout, so saving it unchanged keeps it.
  assert.deepEqual(dailyPracticeSizeOptions("balanced", 84, 67), [
    ...usual.slice(0, 8),
    67,
    70,
    84,
  ]);
});

test("a shared N3 bank accumulates only the units open in each class", () => {
  const now = new Date("2027-01-11T00:00:00Z");
  const unitOne = { courseId: "n3-unit", lessonOrder: 1, availableAt: "2027-01-04T00:00:00Z" };
  const unitTwo = { courseId: "n3-unit", lessonOrder: 2, availableAt: now.toISOString() };
  const bank = [
    { id: "first", tags: ["n3-unit-01", "grammar-form"] },
    { id: "second", tags: ["n3-unit-02", "listening-point"] },
    { id: "both", tags: ["n3-unit-01", "n3-unit-02"] },
    { id: "untagged", tags: ["usage"] },
  ];
  const teaching = openN3UnitTags([unitOne, unitTwo], now);
  const selfStudy = openN3UnitTags(
    [unitOne, { ...unitTwo, availableAt: "2027-01-12T00:00:00Z" }],
    now,
  );
  assert.deepEqual(questionsForOpenN3Units(bank, teaching), bank.slice(0, 3));
  assert.deepEqual(questionsForOpenN3Units(bank, selfStudy), [bank[0]]);
  assert.deepEqual(questionsForOpenN3Units(bank, openN3UnitTags([], now)), []);
});

test("a shared N3 bank keeps to the units the class has reached when all are open", () => {
  const now = new Date("2027-01-04T00:00:00Z");
  const units = [1, 2, 3].map((unit) => ({
    lessonId: `unit-${unit}`,
    courseId: "n3-unit",
    lessonOrder: unit,
    orderNo: unit,
    isCourseLesson: true,
    availableAt: "2026-12-16T00:00:00Z",
  }));
  const bank = ["01", "02", "03"].map((unit) => ({ id: unit, tags: [`n3-unit-${unit}`] }));
  const eligible = (reached: string[]) => {
    const inProgress = followClassProgress(
      units.map((unit) => unit.lessonId),
      units,
      new Set(reached),
    );
    const open = units.filter((unit) => inProgress.includes(unit.lessonId));
    return questionsForOpenN3Units(bank, openN3UnitTags(open, now)).map((question) => question.id);
  };
  assert.deepEqual(eligible([]), ["01"]);
  assert.deepEqual(eligible(["unit-2"]), ["01", "02"]);
});

test("practice days follow Vietnam time and end at 23:59:59 there", () => {
  assert.equal(toVietnamDate(new Date("2026-10-29T16:59:59Z")), "2026-10-29");
  assert.equal(toVietnamDate(new Date("2026-10-29T17:00:00Z")), "2026-10-30");
  assert.equal(endOfVietnamDay("2026-10-30"), "2026-10-30T16:59:59.000Z");
  assert.equal(daysBefore("2026-11-02", 14), "2026-10-19");
});

test("daily sets prefer unseen, then least recently used questions and stay stable per day", () => {
  const ids = ["q1", "q2", "q3", "q4", "q5", "q6"];
  const uses = [
    { questionId: "q1", practiceDate: "2026-10-28" },
    { questionId: "q2", practiceDate: "2026-10-27" },
    { questionId: "q2", practiceDate: "2026-10-28" },
    { questionId: "q3", practiceDate: "2026-10-26" },
  ];
  const today = selectDailyQuestions(ids, uses, 4, "class:2026-10-29");
  assert.equal(today.length, 4);
  assert.deepEqual(new Set(today.slice(0, 3)), new Set(["q4", "q5", "q6"]));
  assert.equal(today[3], "q3", "the oldest seen question comes next");
  assert.deepEqual(selectDailyQuestions(ids, uses, 4, "class:2026-10-29"), today);
  assert.deepEqual(selectDailyQuestions(["q1", "q1"], [], 5, "seed"), ["q1"]);
  const orders = new Set(
    ["a", "b", "c", "d"].map((seed) => selectDailyQuestions(ids, [], 6, seed).join()),
  );
  assert.ok(orders.size > 1, "unseen questions are ordered differently on different days");
});

function bank(kind: string, count: number) {
  return Array.from({ length: count }, (_, index) => ({
    id: `${kind}-${index + 1}`,
    type: "fill",
    tags: [kind],
  }));
}

function countByPrefix(ids: readonly string[]) {
  const counts: Record<string, number> = {};
  for (const id of ids) {
    const prefix = id.split("-")[0] ?? "";
    counts[prefix] = (counts[prefix] ?? 0) + 1;
  }
  return counts;
}

test("daily sets keep each kind's share of the bank and skip the questions used yesterday", () => {
  // Shaped like the teacher's sheet bank: grammar, vocabulary, kanji, mixed.
  const candidates = [
    ...bank("grammar", 85),
    ...bank("vocab", 45),
    ...bank("kanji", 30),
    ...bank("mixed", 40),
  ];
  const yesterday = [
    ...bank("grammar", 25),
    ...bank("vocab", 15),
    ...bank("kanji", 10),
    ...bank("mixed", 10),
  ].map((item) => ({ questionId: item.id, practiceDate: "2026-10-30" }));
  const today = selectBalancedDailyQuestions(candidates, yesterday, 60, "class:2026-10-31");
  assert.equal(today.length, 60);
  assert.equal(new Set(today).size, 60);
  // 85/45/30/40 of 200 → 25.5/13.5/9/12. Yesterday mixed had 10 against its share of 12, so it
  // is furthest behind and takes the extra question.
  assert.deepEqual(countByPrefix(today), { grammar: 25, vocab: 13, kanji: 9, mixed: 13 });
  const usedYesterday = new Set(yesterday.map((use) => use.questionId));
  assert.ok(
    today.every((id) => !usedYesterday.has(id)),
    "yesterday's set rotates to the back",
  );
  assert.deepEqual(
    selectBalancedDailyQuestions(candidates, yesterday, 60, "class:2026-10-31"),
    today,
    "the same day gives the same set",
  );
});

test("kinds too small for a whole seat still take turns, so no question is left out", () => {
  // Sixteen lessons of 28 questions and two matching questions each, 60 questions a day: a
  // matching kind is worth 0.27 of a seat and must win the leftover seats on some days.
  const candidates = Array.from({ length: 16 }, (_, lesson) => [
    ...Array.from({ length: 28 }, (_, index) => ({
      id: `choice-${lesson}-${index}`,
      type: "choice",
      tags: [`minna-${lesson + 1}`],
    })),
    ...Array.from({ length: 2 }, (_, index) => ({
      id: `match-${lesson}-${index}`,
      type: "match",
      tags: [`minna-${lesson + 1}`],
    })),
  ]).flat();
  const uses: { questionId: string; practiceDate: string }[] = [];
  for (let day = 1; day <= 8; day += 1) {
    const practiceDate = `2026-11-${String(day).padStart(2, "0")}`;
    const ids = selectBalancedDailyQuestions(candidates, uses, 60, `class:${practiceDate}`);
    assert.equal(ids.length, 60);
    assert.ok(
      ids.every((id) => !uses.some((use) => use.questionId === id)),
      `${practiceDate} repeats a question before the bank is used up`,
    );
    uses.push(...ids.map((questionId) => ({ questionId, practiceDate })));
  }
  assert.equal(new Set(uses.map((use) => use.questionId)).size, candidates.length);
});

test("a Minna lesson mixes choice, fill and kanji reading; one kind keeps the old rotation", () => {
  const lesson = [
    ...Array.from({ length: 24 }, (_, index) => ({
      id: `choice-${index}`,
      type: "choice",
      tags: ["minna-12"],
    })),
    ...Array.from({ length: 14 }, (_, index) => ({
      id: `fill-${index}`,
      type: "fill",
      tags: ["minna-12"],
    })),
    ...Array.from({ length: 12 }, (_, index) => ({
      id: `kanji-${index}`,
      type: "fill",
      tags: ["minna-12", "kanji", `kanji:v12${index}`],
    })),
  ];
  assert.deepEqual(countByPrefix(selectBalancedDailyQuestions(lesson, [], 10, "seed")), {
    choice: 5,
    fill: 3,
    kanji: 2,
  });
  const ids = ["q1", "q2", "q3", "q4", "q5", "q6"];
  const single = ids.map((id) => ({ id, type: "choice", tags: ["minna-11"] }));
  assert.deepEqual(
    selectBalancedDailyQuestions(single, [], 4, "class:2026-10-29"),
    selectDailyQuestions(ids, [], 4, "class:2026-10-29"),
  );
});

test("a pinned review bank stays the daily source when the next lesson opens", () => {
  // Newest first, as the class shows them: lesson 12 just opened after the N5 bank.
  const newest = ["minna-12", "n5-bank", "minna-11"];
  assert.deepEqual(orderDailySourceLessons(newest, "n5-bank"), ["n5-bank", "minna-12", "minna-11"]);
  assert.deepEqual(orderDailySourceLessons(newest, null), newest);
  // A pinned lesson that is not open yet is not passed in, so the newest lessons are used.
  assert.deepEqual(orderDailySourceLessons(["minna-11"], "minna-11"), ["minna-11"]);
  assert.equal(dailySourceState(null, "minna-12"), "automatic");
  assert.equal(dailySourceState("n5-bank", "n5-bank"), "pinned");
  assert.equal(dailySourceState("n5-bank", "minna-12"), "fallback");
});

test("without a pin the daily set follows the furthest lesson the class has started", () => {
  const units = Array.from({ length: 16 }, (_, index) => ({
    lessonId: `n3-${index + 1}`,
    orderNo: index + 1,
    isCourseLesson: true,
  }));
  const bank = { lessonId: "n3-bank", orderNo: 17, isCourseLesson: false };
  const open = [...units, bank];
  // Opened all at once: newest first is the bank, then unit 16 down to unit 1.
  const newest = ["n3-bank", ...units.map((unit) => unit.lessonId).reverse()];
  // Nobody has started yet: the course starts at its first lesson, never its last.
  assert.deepEqual(followClassProgress(newest, open, new Set()), ["n3-bank", "n3-1"]);
  // Unit 3 started (slides opened): units 1–3 stay, unit 3 first among them.
  assert.deepEqual(followClassProgress(newest, open, new Set(["n3-1", "n3-3"])), [
    "n3-bank",
    "n3-3",
    "n3-2",
    "n3-1",
  ]);
  // A lesson the class does not hold, or one not open, never moves the progress.
  assert.deepEqual(followClassProgress(["n3-2", "n3-1"], units.slice(0, 2), new Set(["n3-9"])), [
    "n3-1",
  ]);
  // A weekly class whose learners opened this week's lesson keeps the calendar order.
  assert.deepEqual(followClassProgress(["n3-2", "n3-1"], units.slice(0, 2), new Set(["n3-2"])), [
    "n3-2",
    "n3-1",
  ]);
});

test("a source no larger than the daily size repeats every question each day", () => {
  assert.equal(repeatsEveryDay(50, 60), true);
  assert.equal(repeatsEveryDay(200, 60), false);
  // A source of exactly the daily size repeats every question every day too.
  assert.equal(repeatsEveryDay(60, 60), true);
  assert.equal(repeatsEveryDay(61, 60), false);
  assert.equal(repeatsEveryDay(5, null), false);
});

test("a reading passage's questions are taken together and shown in lesson order", () => {
  const candidates = [
    ...["r1", "r2", "r3"].map((id) => ({ id, type: "choice", tags: ["reading"], group: "A" })),
    ...["r4", "r5", "r6"].map((id) => ({ id, type: "choice", tags: ["reading"], group: "B" })),
    ...["k1", "k2", "k3"].map((id) => ({ id, type: "fill", tags: ["kanji"] })),
  ];
  for (const seed of ["class:2026-11-03", "class:2026-11-04", "class:2026-11-05"]) {
    const set = selectBalancedDailyQuestions(candidates, [], 6, seed);
    const reading = set.filter((id) => id.startsWith("r"));
    // Four reading questions a day (their share of six): one whole passage in the order the
    // lesson wrote it, then the first question of the other passage.
    assert.ok(
      ["r1,r2,r3,r4", "r4,r5,r6,r1"].includes(reading.join(",")),
      `${seed}: ${reading.join(",")}`,
    );
  }
  // A passage cut by the quota keeps its chosen questions next to each other.
  const uses = [{ questionId: "r1", practiceDate: "2026-11-02" }];
  const partial = selectDailyQuestions(
    ["r1", "r2", "r3", "r4"],
    uses,
    3,
    "class:2026-11-03",
    new Map([
      ["r1", "A"],
      ["r2", "A"],
      ["r3", "A"],
      ["r4", "B"],
    ]),
  );
  assert.equal(partial.length, 3);
  const positions = partial.filter((id) => id !== "r4").map((id) => partial.indexOf(id));
  assert.equal((positions.at(-1) ?? 0) - positions[0] + 1, positions.length, partial.join(","));
});

test("order, matching and listening questions join the daily set as their own kinds", () => {
  assert.equal(isDailyQuestionType("order"), true);
  assert.equal(isDailyQuestionType("match"), true);
  assert.equal(isDailyQuestionType("listen"), true);
  assert.equal(isDailyQuestionType("dictation"), true);
});

test("70-question daily selection keeps unique IDs and respects the requested size", () => {
  const candidates = Array.from({ length: 180 }, (_, index) => ({
    id: `q-${index + 1}`,
    type: index % 2 === 0 ? "choice" : "fill",
    tags: [],
  }));
  const selected = selectBalancedDailyQuestions(candidates, [], 70, "class:2026-11-07");
  assert.equal(selected.length, 70);
  assert.equal(new Set(selected).size, 70);
});

test("daily listening quota reserves eight N5 audio questions in sixty", () => {
  const candidates = [
    ...Array.from({ length: 100 }, (_, i) => ({ id: `regular-${i}`, type: "choice", tags: [] })),
    ...Array.from({ length: 30 }, (_, i) => ({ id: `audio-${i}`, type: "listen", tags: [] })),
  ];
  const selected = selectDailyQuestionsWithListeningQuota(candidates, [], 60, "n5:day", 8);
  assert.equal(selected.length, 60);
  assert.equal(new Set(selected).size, 60);
  assert.equal(selected.filter((id) => id.startsWith("audio-")).length, 8);
});

test("daily listening quota reserves ten N4 audio questions in seventy", () => {
  const candidates = [
    ...Array.from({ length: 150 }, (_, i) => ({ id: `regular-${i}`, type: "fill", tags: [] })),
    ...Array.from({ length: 30 }, (_, i) => ({ id: `audio-${i}`, type: "listen", tags: [] })),
  ];
  const selected = selectDailyQuestionsWithListeningQuota(candidates, [], 70, "n4:day", 10);
  assert.equal(selected.length, 70);
  assert.equal(new Set(selected).size, 70);
  assert.equal(selected.filter((id) => id.startsWith("audio-")).length, 10);
});

test("missing audio falls back to other questions without duplicates", () => {
  const candidates = [
    ...Array.from({ length: 75 }, (_, i) => ({ id: `regular-${i}`, type: "choice", tags: [] })),
    ...Array.from({ length: 3 }, (_, i) => ({ id: `audio-${i}`, type: "listen", tags: [] })),
  ];
  const selected = selectDailyQuestionsWithListeningQuota(candidates, [], 70, "fallback", 10);
  assert.equal(selected.length, 70);
  assert.equal(selected.filter((id) => id.startsWith("audio-")).length, 3);
  assert.equal(new Set(selected).size, 70);
});

test("a class without a listening count keeps listening questions in proportion", () => {
  const candidates = [
    ...Array.from({ length: 40 }, (_, i) => ({ id: `regular-${i}`, type: "choice", tags: [] })),
    ...Array.from({ length: 20 }, (_, i) => ({ id: `audio-${i}`, type: "listen", tags: [] })),
  ];
  const selected = selectDailyQuestionsWithListeningQuota(candidates, [], 30, "rule", null);
  assert.deepEqual(selected, selectBalancedDailyQuestions(candidates, [], 30, "rule"));
  assert.equal(selected.filter((id) => id.startsWith("audio-")).length, 10);
});

test("a listening count of 0 leaves listening out even when other questions run short", () => {
  const candidates = [
    ...Array.from({ length: 12 }, (_, i) => ({ id: `regular-${i}`, type: "choice", tags: [] })),
    ...Array.from({ length: 20 }, (_, i) => ({ id: `audio-${i}`, type: "dictation", tags: [] })),
  ];
  const selected = selectDailyQuestionsWithListeningQuota(candidates, [], 20, "none", 0);
  assert.equal(selected.length, 12);
  assert.equal(selected.filter((id) => id.startsWith("audio-")).length, 0);
});
