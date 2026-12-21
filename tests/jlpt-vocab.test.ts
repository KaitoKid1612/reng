import assert from "node:assert/strict";
import { test } from "node:test";

import { blankOf, N4_PAPER_WORDS, paperWording, withBlank, withWord } from "@/lib/jlpt-vocab";
import { parseVocabLevel } from "@/lib/jlpt-vocab-schema";
import { STARTER_LESSONS } from "@/lib/starter-lessons";
import { VOCAB_LEVEL_DATA } from "@/lib/vocab-data";
import { createVocabSession } from "@/lib/vocab-practice";

import type { JlptVocab } from "@/lib/jlpt-vocab";

function seeded(seed: number) {
  let state = seed;
  return () => {
    state = (state * 16807) % 2147483647;
    return state / 2147483647;
  };
}

const word = (reading: string, pos: JlptVocab["pos"], similar?: string): JlptVocab => ({
  word: reading,
  reading,
  group: "g",
  pos,
  meaning: `nghĩa ${reading}`,
  example: { ja: `きょうは [[${reading}]] です。`, vi: "Hôm nay.", choices: ["あ", "い", "う"] },
  ...(similar ? { similar } : {}),
});

test("the N4 list has every word the official papers asked about, and marks only those", () => {
  const data = VOCAB_LEVEL_DATA.n4;
  for (const [reading, years] of Object.entries(N4_PAPER_WORDS)) {
    const item = data.items.find((entry) => entry.reading === reading);
    assert.ok(item, `${reading} is missing`);
    assert.deepEqual(item.paper, years, reading);
  }
  const marked = data.items.filter((entry) => entry.paper).map((entry) => entry.reading);
  assert.deepEqual(marked.toSorted(), Object.keys(N4_PAPER_WORDS).toSorted());
});

test("an example has one blank, wrong choices apart from the answer and only N5/N4 kanji", () => {
  const level = (item: unknown) => ({
    level: "n4",
    groups: [{ id: "g", title: "G" }],
    items: [item],
  });
  const ok = word("ゆめ", "noun");
  assert.equal(parseVocabLevel(level(ok), new Set()).items.length, 1);
  assert.throws(
    () =>
      parseVocabLevel(level({ ...ok, example: { ...ok.example, ja: "ゆめ です。" } }), new Set()),
    /exactly one/,
  );
  assert.throws(
    () =>
      parseVocabLevel(
        level({ ...ok, example: { ...ok.example, choices: ["ゆめ", "い", "う"] } }),
        new Set(),
      ),
    /repeats the answer/,
  );
  assert.throws(
    () =>
      parseVocabLevel(
        level({ ...ok, example: { ...ok.example, ja: "夢の [[ゆめ]] です。" } }),
        new Set(),
      ),
    /not a kanji of this level or below/,
  );
  assert.deepEqual(blankOf("けさ [[ねぼうして]]、"), ["ねぼうして"]);
  assert.equal(withBlank("けさ [[ねぼうして]]、"), "けさ （　　）、");
  assert.equal(withWord("けさ [[ねぼうして]]、"), "けさ ねぼうして、");
});

test("a session asks each word once, in the exam's shapes, falling back when there is no synonym", () => {
  const items = [
    word("しんぱい", "suru-noun", "きに なる"),
    word("そうだん", "suru-noun", "はなしあう"),
    word("ゆめ", "noun"),
    word("きょうみ", "noun", "かんしん"),
    word("せつめい", "suru-noun"),
  ];
  const fill = createVocabSession(items, ["fill"], 10, items, seeded(3));
  assert.equal(fill.length, items.length);
  for (const question of fill) {
    assert.equal(question.options.length, 4);
    assert.match(question.prompt, /（　　）/u);
    assert.equal(question.options[question.answerIndex], question.item.reading);
  }
  const similar = createVocabSession(items, ["similar"], 10, items, seeded(5));
  // Words without a synonym have nothing to ask in this kind alone.
  assert.equal(similar.length, 3);
  for (const question of similar) {
    assert.equal(question.options[question.answerIndex], question.item.similar);
    assert.equal(new Set(question.options).size, 4);
  }
  const mixed = createVocabSession(items, ["similar", "meaning"], 10, items, seeded(7));
  assert.equal(mixed.length, items.length);
  assert.ok(mixed.every((question) => question.kind !== "similar" || question.item.similar));
  assert.equal(createVocabSession(items, ["meaning"], 2, items, seeded(9)).length, 2);
});

test("reading questions change only the kanji part, and the exam mode follows the paper's mix", () => {
  const items = VOCAB_LEVEL_DATA.n4.items;
  const reading = createVocabSession(items, ["reading"], items.length, items, seeded(11));
  // Most words written in kanji get a reading question (330 of 356 when written).
  assert.ok(reading.length > 300);
  for (const question of reading) {
    const { options, item } = question;
    assert.equal(question.prompt, item.word);
    assert.match(item.word, /\p{Script=Han}/u);
    assert.equal(options[question.answerIndex], item.reading);
    assert.equal(new Set(options).size, 4);
    // The okurigana (眠る → る) is visible, so every option keeps it.
    const suffix = item.word.match(/[\p{Script=Hiragana}]+$/u)?.[0] ?? "";
    assert.ok(
      options.every((option) => option.endsWith(suffix)),
      `${item.word}: ${options.join(" / ")}`,
    );
  }

  const meaningOf = new Map(items.map((item) => [item.word, item.meaning]));
  for (const question of createVocabSession(items, ["word"], 60, items, seeded(13))) {
    assert.equal(question.prompt, question.item.meaning);
    assert.equal(question.options[question.answerIndex], question.item.word);
    // 準備 and 用意 are both "chuẩn bị": a wrong option never shares a sense with the answer.
    for (const option of question.options) {
      if (option !== question.item.word) {
        assert.notEqual(meaningOf.get(option), question.item.meaning);
      }
    }
  }

  const exam = createVocabSession(items, "exam", 24, items, seeded(17));
  const kinds = exam.map((question) => question.kind);
  assert.deepEqual(
    [
      kinds.filter((kind) => kind === "reading").length,
      kinds.filter((kind) => kind === "fill").length,
      kinds.filter((kind) => kind === "similar").length,
    ],
    [9, 10, 5],
  );
  // Grouped like the paper: readings, then blanks, then synonyms.
  assert.deepEqual(
    kinds,
    [...kinds].sort(
      (a, b) =>
        ["reading", "fill", "similar"].indexOf(a) - ["reading", "fill", "similar"].indexOf(b),
    ),
  );
  assert.equal(new Set(exam.map((question) => question.item)).size, exam.length);
  const topic = items.filter((item) => item.group === "katakana");
  // A topic without kanji still gives one question per word.
  assert.equal(createVocabSession(topic, "exam", 99, items, seeded(19)).length, topic.length);
});

test("the N3 list only adds words the lessons and the N4 list do not teach, written like N3 papers", () => {
  const data = VOCAB_LEVEL_DATA.n3;
  assert.ok(data.items.length >= 500, `${data.items.length} words`);
  const taught = new Set(
    STARTER_LESSONS.flatMap((starter) =>
      starter.draft.content.vocab.map((entry) => `${entry.kanji ?? entry.jp}|${entry.jp}`),
    ),
  );
  const n4Words = new Set(VOCAB_LEVEL_DATA.n4.items.map((entry) => entry.word));
  for (const item of data.items) {
    assert.ok(!taught.has(`${item.word}|${item.reading}`), `${item.word} is taught in a lesson`);
    assert.ok(
      !taught.has(`お${item.word}|お${item.reading}`),
      `${item.word} is taught in a lesson`,
    );
    assert.ok(!n4Words.has(item.word), `${item.word} is in the N4 list`);
    assert.ok(!/[ 　]/u.test(item.example.ja), `${item.word}: N3 sentences have no spaces`);
    assert.equal(item.paper, undefined);
  }
  assert.equal(new Set(data.items.map((entry) => entry.word)).size, data.items.length);
  assert.equal(paperWording("n3", "もんだい3"), "問題3");
  assert.equal(paperWording("n4", "もんだい3"), "もんだい3");
});

test("a synonym question never offers a synonym that holds the answer or sits inside it", () => {
  const items = [
    word("まんぷく", "na-adjective", "おなかがいっぱい"),
    word("ぎっしり", "adverb", "いっぱい"),
    word("じしゅう", "suru-noun", "自分で勉強する"),
    word("まなぶ", "verb", "勉強する"),
    word("ゆめ", "noun", "ねがい"),
    word("きょうみ", "noun", "かんしん"),
    word("るす", "noun", "いない"),
  ];
  for (let seed = 1; seed <= 40; seed++) {
    for (const question of createVocabSession(items, ["similar"], 99, items, seeded(seed))) {
      if (question.item.reading === "まんぷく") {
        assert.ok(!question.options.includes("いっぱい"));
      }
      if (question.item.reading === "まなぶ") {
        assert.ok(!question.options.includes("自分で勉強する"));
      }
    }
  }
});
