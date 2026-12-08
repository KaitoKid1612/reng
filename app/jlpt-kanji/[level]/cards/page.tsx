import Link from "next/link";
import { notFound } from "next/navigation";

import { FlashcardDeck } from "@/components/review/flashcard-deck";
import { SubjectStudyNav } from "@/components/self-study/subject-study-nav";
import { isKanjiLevel, KANJI_LEVEL_LABELS } from "@/lib/jlpt-kanji";
import { KANJI_LEVEL_DATA } from "@/lib/kanji-data";
import { getCurrentAccount } from "@/lib/server/account";
import { getKanjiDeck } from "@/lib/server/reviews";

import type { Metadata } from "next";

interface KanjiCardsPageProps {
  params: Promise<{ level: string }>;
  searchParams: Promise<{ group?: string | string[] }>;
}

// A signed-in learner's ratings and schedule are read for each visit.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: KanjiCardsPageProps): Promise<Metadata> {
  const { level } = await params;
  const label = isKanjiLevel(level) ? KANJI_LEVEL_LABELS[level] : "";
  return {
    title: `Flashcard kanji ${label}`,
    description: `Lật thẻ kanji ${label}: nhìn chữ, nhớ âm Hán Việt, nghĩa và cách đọc. Đăng nhập để Reng hẹn ngày ôn lại từng chữ.`,
    alternates: { canonical: `/jlpt-kanji/${level}/cards` },
  };
}

// The kanji of a level as flashcards, all of them or one group's. A guest turns the cards; a
// signed-in learner rates each one and Reng schedules it in Ôn tập, as for a lesson's words.
export default async function KanjiCardsPage({ params, searchParams }: KanjiCardsPageProps) {
  const { level } = await params;
  if (!isKanjiLevel(level)) {
    notFound();
  }
  const { group: groupParam } = await searchParams;
  const account = await getCurrentAccount();
  const deck = await getKanjiDeck(
    account?.id ?? null,
    level,
    typeof groupParam === "string" ? groupParam : undefined,
  );
  const label = KANJI_LEVEL_LABELS[level];
  const base = `/jlpt-kanji/${level}/cards`;
  const path = deck.group ? `${base}?group=${deck.group.id}` : base;
  const scheduled = deck.cards.filter((card) => card.revision !== null).length;
  return (
    <>
      <SubjectStudyNav subjectId="japanese" currentHref="/jlpt-kanji/n5" />
      <div className="narrow-page">
        <h1>
          Flashcard kanji {label}: {deck.group?.title ?? "tất cả các nhóm"}
        </h1>
        <p className="muted">
          Nhìn chữ, nhớ âm Hán Việt, nghĩa và cách đọc rồi lật thẻ. {deck.cards.length} chữ
          {account
            ? `, ${scheduled} chữ đã có lịch ôn. Chấm mức nhớ để Reng hẹn ngày ôn lại.`
            : ". Không cần tài khoản để lật thẻ."}
        </p>
        {/* Eleven to nineteen topics would push the card below the fold, so they fold away. */}
        <details key={deck.group?.id ?? "all"} className="kanji-group-picker">
          <summary>Đổi nhóm chữ ({KANJI_LEVEL_DATA[level].groups.length} nhóm)</summary>
          <nav className="kanji-group-nav" aria-label="Chọn nhóm chữ">
            <ul>
              <li>
                <Link href={base} aria-current={deck.group ? undefined : "page"}>
                  Tất cả
                </Link>
              </li>
              {KANJI_LEVEL_DATA[level].groups.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`${base}?group=${item.id}`}
                    aria-current={item.id === deck.group?.id ? "page" : undefined}
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </details>
        <FlashcardDeck
          key={path}
          source={{ kind: "kanji", level, path }}
          cards={deck.cards}
          canSchedule={account !== null}
        />
        <p>
          <Link href={`/jlpt-kanji/${level}${deck.group ? `#${deck.group.id}` : ""}`}>
            Xem mẹo nhớ
          </Link>
        </p>
      </div>
    </>
  );
}
