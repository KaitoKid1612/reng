import assert from "node:assert/strict";
import { test } from "node:test";

import { hasPhraseSpaces } from "../lib/japanese-text";

test("only sentences written with spaces between phrases keep their phrases whole", () => {
  assert.equal(hasPhraseSpaces("わたしは {学生|がくせい}です。"), true);
  assert.equal(hasPhraseSpaces("{田中|たなか}さんは {医者|いしゃ}では ありません。"), true);
  assert.equal(hasPhraseSpaces("千円にしては、なかなか品質のいいシャツですね。"), false);
  assert.equal(hasPhraseSpaces("この店では、毎朝焼き（　　）のパンを売っている。"), false);
  assert.equal(hasPhraseSpaces("Tôi là sinh viên."), false);
  assert.equal(hasPhraseSpaces("「わたし」 nghĩa là gì?"), false);
});
