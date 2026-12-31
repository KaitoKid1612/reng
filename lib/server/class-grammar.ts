import "server-only";

import { z } from "zod";

import { buildGrammarLinks } from "@/lib/grammar-links";
import { topicKeysFor } from "@/lib/grammar-topic-keys";
import {
  listClassLessons,
  listOwnedLessons,
  listStudentClasses,
  requireMembership,
} from "@/lib/server/classes";
import { loadAccessibleLessonVersion } from "@/lib/server/lesson-access";
import {
  createServiceClient,
  describeServiceFailure,
  selectRows,
  ServiceError,
} from "@/lib/server/supabase";
import { isPublicTeachingLesson, toPublicAnyLesson } from "@/lib/teaching-content";

import type { GrammarSource } from "@/lib/grammar-search";
import type { PublicLesson } from "@/lib/lesson-schema";
import type { Account } from "@/lib/server/account";

const grammarVersionSchema = z.object({
  id: z.string(),
  schema_version: z.string().nullable(),
  first_grammar: z.unknown(),
});
const lessonOriginSchema = z.object({
  id: z.string(),
  creation_fingerprint: z.string().nullable(),
});
const STARTER_PREFIX = "starter:";

// Each source with the topic key of every grammar point, for the topic view (lib/grammar-topics.ts):
// "<starter>:<grammar ID>". The starter is the one the lesson was made from (its creation
// fingerprint; starter lessons get random IDs). A lesson without that fingerprint (written into
// the database directly, or made before) still matches a starter point with the same ID and
// pattern. Anything else keeps "<lesson ID>:<grammar ID>" and shows under "Mẫu khác". A failed read
// only loses the fingerprints.
export async function withTopicKeys(sources: readonly GrammarSource[]) {
  const ids = [...new Set(sources.map((source) => source.lesson.lessonId))];
  const origins = new Map<string, string>();
  if (ids.length) {
    try {
      const rows = await selectRows(
        createServiceClient().from("lessons").select("id, creation_fingerprint").in("id", ids),
        lessonOriginSchema,
      );
      for (const row of rows) {
        if (row.creation_fingerprint?.startsWith(STARTER_PREFIX)) {
          origins.set(row.id, row.creation_fingerprint.slice(STARTER_PREFIX.length));
        }
      }
    } catch (error) {
      console.error("Grammar lesson origins failed", describeServiceFailure(error));
    }
  }
  return sources.map((source): GrammarSource => ({
    ...source,
    topicKeys: topicKeysFor(source.lesson.content.grammar, origins.get(source.lesson.lessonId)),
  }));
}

// Version ids among these that have at least one grammar point, read without the rest of the content.
// The lookup shows Japanese (schema 1) points only, so a Chinese class is not sent to an empty page.
async function versionsWithGrammar(versionIds: readonly string[]) {
  if (!versionIds.length) {
    return new Set<string>();
  }
  const rows = await selectRows(
    createServiceClient()
      .from("lesson_versions")
      .select("id, schema_version:content->>schemaVersion, first_grammar:content->grammar->0")
      .in("id", [...versionIds]),
    grammarVersionSchema,
  );
  return new Set(
    rows
      .filter(
        (row) =>
          row.schema_version !== "2" &&
          row.first_grammar !== null &&
          row.first_grammar !== undefined,
      )
      .map((row) => row.id),
  );
}

// The open lessons of a class that explain grammar, in class order, read only by their first
// grammar point so a question bank (hundreds of questions, no grammar) is never downloaded.
export async function listClassGrammarLessons(userId: string, classId: string, now: Date) {
  const { classRow } = await requireMembership(userId, classId);
  const open = (await listClassLessons(classId)).filter(
    (lesson) => Date.parse(lesson.availableAt) <= now.getTime(),
  );
  if (!open.length) {
    return { classRow, lessons: open };
  }
  const withGrammar = await versionsWithGrammar(open.map((lesson) => lesson.versionId));
  return { classRow, lessons: open.filter((lesson) => withGrammar.has(lesson.versionId)) };
}

// Those lessons in full, as the learner may read them, with a link for each grammar point.
export async function loadClassGrammar(userId: string, classId: string, now: Date) {
  const { classRow, lessons: listed } = await listClassGrammarLessons(userId, classId, now);
  const versions = await Promise.all(
    listed.map((lesson) => loadAccessibleLessonVersion(lesson.lessonId, lesson.versionId, userId)),
  );
  const lessons = versions
    .flatMap((version) => (version ? [toPublicAnyLesson(version)] : []))
    .filter((lesson): lesson is PublicLesson => !isPublicTeachingLesson(lesson));
  return { classRow, lessons, links: buildGrammarLinks(lessons, classId) };
}

interface GrammarLesson {
  lessonId: string;
  versionId: string;
  classId?: string;
}

// Everything a signed-in reader may look up outside one class: the open lessons of each class they
// learn in (newest class first, linked to that class) and, for a teacher, their own published
// lessons. A class whose read fails is left out rather than emptying the page.
export async function loadAccountGrammar(account: Account, now: Date): Promise<GrammarSource[]> {
  const classes = await listStudentClasses(account.id);
  const perClass = await Promise.all(
    classes.map((item) =>
      listClassGrammarLessons(account.id, item.id, now).then(
        ({ lessons }) =>
          lessons.map((lesson): GrammarLesson => ({
            lessonId: lesson.lessonId,
            versionId: lesson.versionId,
            classId: item.id,
          })),
        (error: unknown): GrammarLesson[] => {
          console.error("Class grammar lookup failed", item.id, describeServiceFailure(error));
          return [];
        },
      ),
    ),
  );
  const listed = perClass.flat();
  if (account.role === "teacher") {
    const owned = (await listOwnedLessons(account.id)).flatMap((lesson) =>
      lesson.publishedVersionId
        ? [{ lessonId: lesson.id, versionId: lesson.publishedVersionId }]
        : [],
    );
    const withGrammar = await versionsWithGrammar(owned.map((lesson) => lesson.versionId));
    listed.push(...owned.filter((lesson) => withGrammar.has(lesson.versionId)));
  }
  // A lesson in several classes (or also the teacher's own) is read once, from its first source.
  const seen = new Set<string>();
  const unique = listed.filter((lesson) => {
    if (seen.has(lesson.lessonId)) {
      return false;
    }
    seen.add(lesson.lessonId);
    return true;
  });
  const versions = await Promise.all(
    unique.map((lesson) =>
      loadAccessibleLessonVersion(lesson.lessonId, lesson.versionId, account.id),
    ),
  );
  return unique.flatMap((lesson, index) => {
    const version = versions[index];
    if (!version) {
      return [];
    }
    const publicLesson = toPublicAnyLesson(version);
    return isPublicTeachingLesson(publicLesson)
      ? []
      : [{ lesson: publicLesson, classId: lesson.classId }];
  });
}

// For pages that only add links: a reader outside the class (a teacher's view) gets none, and a
// failed read leaves the page without links rather than without its results.
const grammarPointsSchema = z.object({
  id: z.uuid(),
  lesson_id: z.string(),
  title: z.string(),
  schema_version: z.unknown(),
  grammar: z.array(z.object({ id: z.string(), pattern: z.string() }).loose()).nullable(),
});

// The grammar points of the class's open lessons in one read of just content->grammar, where
// loading each lesson in full (vocabulary, slides, questions) took a request per lesson. The
// versions are the ones the class pins for this member, so the checks of read_lesson_version for a
// member hold: an active class, an open lesson, a published lesson that is not archived.
async function readClassGrammarPoints(userId: string, classId: string, now: Date) {
  const { classRow, lessons } = await listClassGrammarLessons(userId, classId, now);
  if (!classRow.active || !lessons.length) {
    return [];
  }
  const rows = await selectRows(
    createServiceClient()
      .from("lesson_versions")
      .select(
        "id, lesson_id, title, schema_version:content->schemaVersion, grammar:content->grammar, lesson:lessons!lesson_versions_lesson_id_fkey!inner(id)",
      )
      .in(
        "id",
        lessons.map((lesson) => lesson.versionId),
      )
      .is("lesson.archived_at", null)
      .not("lesson.published_version_id", "is", null),
    grammarPointsSchema,
  );
  const byVersion = new Map(rows.map((row) => [row.id, row]));
  // Class order decides which lesson a repeated grammar id links to; Chinese lessons (schema 2)
  // have no grammar points of this kind.
  return lessons.flatMap((lesson) => {
    const row = byVersion.get(lesson.versionId);
    if (!row || row.schema_version === 2 || !row.grammar?.length) {
      return [];
    }
    return [
      { id: row.id, lessonId: row.lesson_id, title: row.title, content: { grammar: row.grammar } },
    ];
  });
}

export async function findClassGrammarLinks(userId: string, classId: string, now: Date) {
  try {
    return buildGrammarLinks(await readClassGrammarPoints(userId, classId, now), classId);
  } catch (error) {
    if (!(error instanceof ServiceError && error.code === "not_found")) {
      console.error("Class grammar links failed", classId, describeServiceFailure(error));
    }
    return {};
  }
}

// Whether to offer the class's grammar lookup; a failed read only hides the link.
export async function hasClassGrammar(userId: string, classId: string, now: Date) {
  try {
    return (await listClassGrammarLessons(userId, classId, now)).lessons.length > 0;
  } catch (error) {
    console.error("Class grammar lookup failed", classId, describeServiceFailure(error));
    return false;
  }
}
