import assert from "node:assert/strict";
import { test } from "node:test";

import readingFile from "@/content/kanji/readings.json";
import { gradeQuestion } from "@/lib/grading/grade";
import { createReadingMatcher } from "@/lib/grading/kana-reading";
import { buildReadingTable } from "@/lib/grading/kanji-reading-table";
import { questionSchema } from "@/lib/lesson-schema";

function kanjiFill(answer: string[], extra: Record<string, unknown> = {}) {
  return questionSchema.parse({
    id: "k1",
    type: "fill",
    prompt: "Điền",
    answer,
    explain: "Giải thích.",
    inputMode: "japanese",
    kanjiStrict: true,
    points: 1,
    ...extra,
  });
}

test("content/kanji/readings.json is what npm run kanji:readings builds from content/", async () => {
  assert.deepEqual(readingFile, await buildReadingTable());
});

test("a kanji answer takes its reading typed in kana, the kana in it still exact", () => {
  const cases: [string, string, boolean][] = [
    ["行きます", "いきます", true],
    ["学校へ行きます", "がっこうへいきます", true],
    ["学校", "学こう", true],
    ["会社", "かいしゃ", true],
    ["今日", "きょう", true],
    ["大人", "おとな", true],
    ["日本語", "にほんご", true],
    ["人々", "ひとびと", true],
    ["一緒に", "いっしょに", true],
    ["散歩します", "さんぽします", true],
    ["十分", "じゅっぷん", true],
    ["手伝って", "てつだって", true],
    ["お兄さん", "おにいさん", true],
    ["勉強しました", "べんきょうしました", true],
    // Okurigana, particles and the reading itself are still checked.
    ["行きます", "いきました", false],
    ["学校へ行きます", "がっこうえいきます", false],
    ["会社", "かいしや", false],
    ["会社", "がいしゃ", false],
    ["会社", "しゃかい", false],
    ["行きます", "イキマス", false],
    // Katakana words are not kanji: they keep their own spelling.
    ["テレビ", "てれび", false],
  ];
  for (const [answer, typed, expected] of cases) {
    assert.equal(
      gradeQuestion(kanjiFill([answer]), typed).isCorrect,
      expected,
      `${answer} ${typed}`,
    );
  }
});

test("a reading counts for typed listening answers and plain kanji questions alike", () => {
  const listen = questionSchema.parse({
    id: "l1",
    type: "listen",
    responseType: "fill",
    prompt: "Nghe và viết",
    transcript: "毎朝、新聞を読みます。",
    audio: "0123456789abcdef0123456789abcdef",
    answer: ["新聞"],
    explain: "Giải thích.",
    points: 1,
  });
  assert.equal(gradeQuestion(listen, "しんぶん").isCorrect, true);
  assert.equal(gradeQuestion(kanjiFill(["駅"], { kanjiStrict: false }), "えき").isCorrect, true);
});

test("Chinese and Vietnamese answers are not read as Japanese", () => {
  const chinese = kanjiFill(["学校"], {
    inputMode: "chinese",
    kanjiStrict: false,
    gradingProfile: "zh-exact-v1",
  });
  assert.equal(gradeQuestion(chinese, "がっこう").isCorrect, false);
  assert.equal(gradeQuestion(chinese, "学校").isCorrect, true);
});

test("a kanji the table does not know still needs the kanji", () => {
  const matches = createReadingMatcher({ kanji: { 学: ["がく"] }, words: {} });
  assert.equal(matches("学校", "がっこう"), false);
  assert.equal(matches("学校", "がっ校"), true);
  assert.equal(matches("がっこう", "がっこう"), false, "only answers with kanji are read");
});
