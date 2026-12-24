import Link from "next/link";
import { notFound } from "next/navigation";

import { KanjiChallenge } from "@/components/kanji/kanji-challenge";
import { SubjectStudyNav } from "@/components/self-study/subject-study-nav";
import { isKanjiLevel, KANJI_LEVEL_LABELS } from "@/lib/jlpt-kanji";
import { CHALLENGE_SECONDS, createChallengeQuestions } from "@/lib/kanji-challenge";
import { kanjiCardPath, kanjiGroupPage } from "@/lib/jlpt-list-pages";
import { KANJI_LEVEL_DATA } from "@/lib/kanji-data";
import { bestScoreKey } from "@/lib/kanji-levels";
import { meaningLabel } from "@/lib/kanji-learning";

import type { Metadata } from "next";

interface KanjiChallengePageProps {
  params: Promise<{ level: string }>;
  searchParams: Promise<{ group?: string | string[] }>;
}

// Each visit (and "Chơi lại") deals new questions.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: KanjiChallengePageProps): Promise<Metadata> {
  const { level } = await params;
  const label = isKanjiLevel(level) ? KANJI_LEVEL_LABELS[level] : "";
  return {
    title: `Thử thách ${CHALLENGE_SECONDS} giây kanji ${label}`,
    description: `Trả lời thật nhanh nghĩa, cách đọc và mặt chữ kanji ${label} trong ${CHALLENGE_SECONDS} giây: đúng được cộng giờ, đúng liền 5 câu được nhân đôi điểm.`,
    alternates: { canonical: `/jlpt-kanji/${level}/challenge` },
  };
}

// The timed challenge on a level's kanji, or one group's.
export default async function KanjiChallengePage({
  params,
  searchParams,
}: KanjiChallengePageProps) {
  const { level } = await params;
  if (!isKanjiLevel(level)) {
    notFound();
  }
  const { group: groupParam } = await searchParams;
  const data = KANJI_LEVEL_DATA[level];
  const group = data.groups.find((item) => item.id === groupParam);
  const items = group ? data.items.filter((item) => item.group === group.id) : data.items;
  const questions = createChallengeQuestions(items, data.items);
  // Only the characters this deal can miss travel to the browser, not the whole level.
  const asked = new Set(questions.map((question) => question.kanji));
  const characters = Object.fromEntries(
    items
      .filter((item) => asked.has(item.kanji))
      .map((item) => [item.kanji, { label: meaningLabel(item), href: kanjiCardPath(level, item) }]),
  );
  const label = KANJI_LEVEL_LABELS[level];
  return (
    <>
      <SubjectStudyNav subjectId="japanese" currentHref="/jlpt-kanji/n5" />
      <div className="narrow-page">
        <h1>
          Thử thách {CHALLENGE_SECONDS} giây {label}
          {group ? `: ${group.title}` : ""}
        </h1>
        <KanjiChallenge
          key={questions.map((question) => question.id).join("|")}
          questions={questions}
          characters={characters}
          bestKey={bestScoreKey(level, group?.id)}
          learnHref={`/jlpt-kanji/${level}/learn${group ? `?group=${group.id}` : ""}`}
        />
        <p>
          <Link href={kanjiGroupPage(level, group?.id ?? "")?.href ?? `/jlpt-kanji/${level}`}>
            Về danh sách kanji {label}
          </Link>
        </p>
      </div>
    </>
  );
}
