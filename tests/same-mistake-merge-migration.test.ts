import assert from "node:assert/strict";
import { test } from "node:test";

import { createMigratedDatabase } from "./helpers/supabase-shell";

const TEACHER = "00000000-0000-4000-8000-0000000000e1";
const LEARNER = "00000000-0000-4000-8000-0000000000e2";

const choice = (id: string, prompt: string) => ({
  id,
  type: "choice",
  prompt,
  options: ["A", "B"],
  answer: [0],
  multiple: false,
  points: 1,
  tags: [],
  explain: "A đúng.",
});

const content = {
  schemaVersion: 1,
  vocab: [],
  grammar: [],
  slides: [{ id: "s1", type: "title", jp: "第1課", vi: "Bài 1" }],
  questions: [choice("q1", "Câu q1."), choice("q2", "Câu q2.")],
};

// Migration 20261211031931: a mistake reopens an earlier card of the same lesson only when it is
// the same question, so two teacher tests that both number a question t1 keep two cards.
test("only the same question missed again reopens a mistake card", async () => {
  const db = await createMigratedDatabase();
  async function one<Row>(sql: string, params: unknown[] = []) {
    const result = await db.query<Row>(sql, params);
    assert.equal(result.rows.length, 1, sql);
    return result.rows[0];
  }
  const cards = async () =>
    (
      await db.query<{ source_id: string; item_id: string }>(
        `select source_id, item_id from public.srs_cards
         where user_id = $1 and item_type = 'mistake' order by created_at, source_id`,
        [LEARNER],
      )
    ).rows;
  try {
    for (const id of [TEACHER, LEARNER]) {
      await db.query(
        "insert into auth.users(id, email, email_confirmed_at, raw_user_meta_data) values ($1, $2, now(), $3)",
        [id, `${id.slice(-2)}@example.test`, { full_name: "Người thử" }],
      );
    }
    await db.query("update public.profiles set role = 'teacher' where id = $1", [TEACHER]);
    await db.exec("set role service_role");
    const version = await one<{ id: string }>(
      "select public.publish_lesson('bank', $1, 0, 'Ngân hàng', '', '', 1, 'n5', $2) as id",
      [TEACHER, content],
    );
    const classRow = await one<{ id: string }>(
      "insert into public.classes(teacher_id, name, join_code) values ($1, 'N5', 'ABCDEFGH') returning id",
      [TEACHER],
    );
    await db.query("select * from public.join_class($1, 'ABCDEFGH')", [LEARNER]);
    await db.query("select public.upsert_class_lesson($1, $2, 'bank', $3, 1, $4)", [
      TEACHER,
      classRow.id,
      version.id,
      new Date(Date.now() - 1000),
    ]);
    const answerWrong = async (assignmentId: string, questionId: string) => {
      const started = await one<{ submission_id: string }>(
        "select * from public.start_attempt($1, $2)",
        [LEARNER, assignmentId],
      );
      const submitted = await one<{ status: string }>(
        "select * from public.submit_attempt($1, $2, 0, '{}', $3, 0, 1, '{}', 'ts-fsrs-5.4.2')",
        [
          LEARNER,
          started.submission_id,
          JSON.stringify([
            { question_id: questionId, raw: [1], is_correct: false, points_earned: 0 },
          ]),
        ],
      );
      assert.equal(submitted.status, "submitted");
    };
    const teacherTest = async (title: string, prompt: string) =>
      (
        await one<{ id: string }>(
          "select public.publish_assignment($1, $2, 'bank', $3, 'test', null, false, 70, 1, 'after_submit', null, $4) as id",
          [TEACHER, classRow.id, title, JSON.stringify([choice("t1", prompt)])],
        )
      ).id;
    const practice = async (title: string) =>
      (
        await one<{ id: string }>(
          "select public.publish_assignment($1, $2, 'bank', $3, 'practice', null, false, 70, 2, 'after_submit', $4, null) as id",
          [TEACHER, classRow.id, title, ["q1"]],
        )
      ).id;

    const particles = await teacherTest("Kiểm tra 1", "Câu về trợ từ");
    await answerWrong(particles, "t1");
    const kanji = await teacherTest("Kiểm tra 2", "Câu về kanji hoàn toàn khác");
    await answerWrong(kanji, "t1");
    assert.deepEqual(await cards(), [
      { source_id: particles, item_id: "t1" },
      { source_id: kanji, item_id: "t1" },
    ]);

    // The same bank question in two practice sets is still one card, also after the bank's
    // question was corrected and a new version pinned.
    const monday = await practice("Luyện tập 24/11");
    await answerWrong(monday, "q1");
    await answerWrong(await practice("Luyện tập 25/11"), "q1");
    const lesson = await one<{ revision: number }>(
      "select draft_revision as revision from public.lessons where id = 'bank'",
    );
    const corrected = {
      ...content,
      questions: [choice("q1", "Câu q1 đã sửa."), choice("q2", "Câu q2.")],
    };
    const newVersion = await one<{ id: string }>(
      "select public.publish_lesson('bank', $1, $2, 'Ngân hàng', '', '', 1, 'n5', $3) as id",
      [TEACHER, lesson.revision, corrected],
    );
    await db.query("select public.upsert_class_lesson($1, $2, 'bank', $3, 1, $4)", [
      TEACHER,
      classRow.id,
      newVersion.id,
      new Date(Date.now() - 1000),
    ]);
    await answerWrong(await practice("Luyện tập 26/11"), "q1");
    assert.deepEqual(
      (await cards()).filter((card) => card.item_id === "q1"),
      [{ source_id: monday, item_id: "q1" }],
    );
  } finally {
    await db.close();
  }
});
