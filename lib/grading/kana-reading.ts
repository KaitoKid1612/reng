// Japanese typed answers declared in kanji also accept their reading in kana, so a learner whose
// keyboard has no Japanese IME can still answer: 行きます takes いきます, 学校へ takes がっこうへ.
// Kana written in the answer (okurigana, particles) must still be typed exactly; only each kanji
// may be replaced by one of its readings. Kanji the table does not know keep requiring the kanji.

export interface ReadingTable {
  // Each kanji's readings in hiragana: on'yomi and kun'yomi stems.
  kanji: Record<string, readonly string[]>;
  // Whole words read otherwise than kanji by kanji (今日 きょう, 大人 おとな, 一日 ついたち).
  words: Record<string, readonly string[]>;
}

const HAN = /^[\p{Script=Han}々]$/u;
const PLAIN = "かきくけこさしすせそたちつてとはひふへほ";
const VOICED = "がぎぐげござじずぜぞだぢづでどばびぶべぼ";
const HALF_VOICED: Readonly<Record<string, string>> = {
  は: "ぱ",
  ひ: "ぴ",
  ふ: "ぷ",
  へ: "ぺ",
  ほ: "ぽ",
};
// A reading ending in one of these may shorten to っ before the next kanji: 学校 がっこう.
const GEMINATING = "つちくき";

function isHan(character: string | undefined) {
  return character !== undefined && HAN.test(character);
}

// The forms a kanji's reading takes inside a word: voiced after another kanji (人々 ひとびと,
// 散歩 さんぽ) and cut short before one (一緒 いっしょ).
function readingForms(reading: string, isAfterKanji: boolean, isBeforeKanji: boolean) {
  const starts = [reading];
  if (isAfterKanji) {
    const first = reading[0] ?? "";
    const rest = reading.slice(1);
    const index = PLAIN.indexOf(first);
    if (index >= 0) {
      starts.push(`${VOICED[index]}${rest}`);
    }
    if (HALF_VOICED[first]) {
      starts.push(`${HALF_VOICED[first]}${rest}`);
    }
  }
  if (!isBeforeKanji) {
    return starts;
  }
  const forms = [...starts];
  for (const form of starts) {
    if (form.length > 1 && GEMINATING.includes(form.at(-1) ?? "")) {
      forms.push(`${form.slice(0, -1)}っ`);
    }
  }
  // 十 also shortens in speech: 十分 じゅっぷん, 十回 じゅっかい.
  if (reading === "じゅう") {
    forms.push("じゅっ");
  }
  return forms;
}

export function createReadingMatcher(table: ReadingTable) {
  // Words by their first character, so each position looks only at words that can start there.
  const wordsByFirst = new Map<string, { written: string[]; readings: readonly string[] }[]>();
  for (const [written, readings] of Object.entries(table.words)) {
    const characters = Array.from(written);
    const first = characters[0];
    if (first) {
      wordsByFirst.set(first, [
        ...(wordsByFirst.get(first) ?? []),
        { written: characters, readings },
      ]);
    }
  }

  /** Whether `typed` reads `accepted` aloud, kanji by kanji or word by word. Both are normalized. */
  return function matchesReading(accepted: string, typed: string) {
    const expected = Array.from(accepted);
    const given = Array.from(typed);
    if (!expected.some((character) => isHan(character))) {
      return false;
    }
    const memo = new Map<string, boolean>();
    const startsAt = (position: number, text: string) =>
      given.slice(position, position + text.length).join("") === text;

    function align(at: number, from: number): boolean {
      if (at === expected.length) {
        return from === given.length;
      }
      const key = `${at}:${from}`;
      const known = memo.get(key);
      if (known !== undefined) {
        return known;
      }
      memo.set(key, false);
      const result = step(at, from);
      memo.set(key, result);
      return result;
    }

    function step(at: number, from: number) {
      const character = expected[at] as string;
      if (given[from] === character && align(at + 1, from + 1)) {
        return true;
      }
      if (!isHan(character)) {
        return false;
      }
      for (const word of wordsByFirst.get(character) ?? []) {
        const isHere = word.written.every((part, offset) => expected[at + offset] === part);
        if (
          isHere &&
          word.readings.some(
            (reading) =>
              startsAt(from, reading) &&
              align(at + word.written.length, from + Array.from(reading).length),
          )
        ) {
          return true;
        }
      }
      const isAfterKanji = isHan(expected[at - 1]);
      // 々 repeats the kanji before it: 人々 ひとびと, 時々 ときどき.
      const source = character === "々" && isAfterKanji ? (expected[at - 1] as string) : character;
      const readings = table.kanji[source] ?? [];
      return readings.some((reading) =>
        readingForms(reading, isAfterKanji, isHan(expected[at + 1])).some(
          (form) => startsAt(from, form) && align(at + 1, from + Array.from(form).length),
        ),
      );
    }

    return align(0, 0);
  };
}
