import Link from "next/link";
import { notFound } from "next/navigation";

import { KanjiBuildGame } from "@/components/kanji/kanji-build-game";
import { SubjectStudyNav } from "@/components/self-study/subject-study-nav";
import { isKanjiLevel, KANJI_LEVEL_LABELS } from "@/lib/jlpt-kanji";
import { kanjiGroupPage } from "@/lib/jlpt-list-pages";
import { KANJI_LEVEL_DATA } from "@/lib/kanji-data";
import { buildRoundsFor } from "@/lib/server/kanji-parts";
import { strokesOf } from "@/lib/server/kanji-strokes";

import type { Metadata } from "next";

interface KanjiBuildPageProps {
  params: Promise<{ level: string }>;
  searchParams: Promise<{ group?: string | string[] }>;
}

// Each visit (and "Chơi ván mới") deals new characters and tiles.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: KanjiBuildPageProps): Promise<Metadata> {
  const { level } = await params;
  const label = isKanjiLevel(level) ? KANJI_LEVEL_LABELS[level] : "";
  return {
    title: `Ghép chữ kanji ${label} từ các bộ`,
    description: `Trò chơi ghép kanji ${label}: xem nghĩa và âm Hán Việt, chọn đúng các bộ ghép thành chữ. Ghép đúng, chữ hiện ra với từng bộ một màu.`,
    alternates: { canonical: `/jlpt-kanji/${level}/build` },
  };
}

// The "ghép chữ" game for a level, or one of its groups: ten characters built from their parts.
export default async function KanjiBuildPage({ params, searchParams }: KanjiBuildPageProps) {
  const { level } = await params;
  if (!isKanjiLevel(level)) {
    notFound();
  }
  const { group: groupParam } = await searchParams;
  const data = KANJI_LEVEL_DATA[level];
  const group = data.groups.find((item) => item.id === groupParam);
  const rounds = buildRoundsFor(level, group?.id);
  const label = KANJI_LEVEL_LABELS[level];
  return (
    <>
      <SubjectStudyNav subjectId="japanese" currentHref="/jlpt-kanji/n5" />
      <div className="narrow-page">
        <h1>
          Ghép chữ {label}: {group?.title ?? "cả cấp"}
        </h1>
        <p className="muted">Mỗi ván {rounds.length} chữ.</p>
        <KanjiBuildGame
          key={rounds
            .map((round) => round.kanji + round.tiles.map((tile) => tile.part).join(""))
            .join("|")}
          rounds={rounds}
          strokes={strokesOf(rounds.map((round) => round.kanji))}
          learnHref={`/jlpt-kanji/${level}/learn${group ? `?group=${group.id}` : ""}`}
        />
        <p className="kanji-build-back">
          <Link href={kanjiGroupPage(level, group?.id ?? "")?.href ?? `/jlpt-kanji/${level}`}>
            Về danh sách kanji {label}
          </Link>
        </p>
      </div>
    </>
  );
}
