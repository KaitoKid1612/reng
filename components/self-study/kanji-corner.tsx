"use client";

import { ArrowRight, Lightbulb, PenLine, Puzzle, Timer } from "lucide-react";
import Link from "next/link";

import { DailyKanjiCard } from "@/components/kanji/daily-kanji-card";
import { StudyLevelSwitch } from "@/components/kanji/study-level-switch";
import { useChallengeBest } from "@/components/kanji/use-challenge-best";
import { useStudyLevel } from "@/components/kanji/use-study-level";
import { IconChip } from "@/components/ui/icon-chip";
import { bestScoreKey, KANJI_LEVEL_LABELS } from "@/lib/kanji-levels";

import type { Tint } from "@/components/ui/icon-chip";
import type { KanjiLevel } from "@/lib/kanji-levels";
import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";

interface KanjiGame {
  // The last part of its address, after /jlpt-kanji/<level>/.
  path: string;
  name: string;
  note: string;
  icon: LucideIcon;
  tint: Tint;
}

const GAMES: readonly KanjiGame[] = [
  {
    path: "learn",
    name: "Học chữ mới",
    note: "Mỗi lượt 5 chữ: nét viết, mẹo nhớ, rồi đố nhanh.",
    icon: PenLine,
    tint: "indigo",
  },
  {
    path: "challenge",
    name: "Thử thách 60 giây",
    note: "Đúng thì được cộng giờ, đúng liền 5 câu thì điểm nhân đôi.",
    icon: Timer,
    tint: "bell",
  },
  {
    path: "build",
    name: "Ghép chữ",
    note: "Xem nghĩa, chọn đúng các bộ để ghép thành chữ.",
    icon: Puzzle,
    tint: "plum",
  },
];

interface ChallengeRecordProps {
  level: KanjiLevel;
}

/** The browser's best timed score at a level, once there is one to beat. */
function ChallengeRecord({ level }: ChallengeRecordProps) {
  const best = useChallengeBest(bestScoreKey(level));
  return best > 0 && <p className="play-record">Kỷ lục của bạn: {best} điểm</p>;
}

interface PlayRowProps {
  href: string;
  icon: LucideIcon;
  tint: Tint;
  note: string;
  record?: ReactNode;
  // The name of the game, which is the link; its click area covers the whole row.
  children: ReactNode;
}

function PlayRow({ href, icon, tint, note, record, children }: PlayRowProps) {
  return (
    <li>
      <IconChip icon={icon} tint={tint} />
      <div>
        <Link href={href}>{children}</Link>
        <p>{note}</p>
        {record}
      </div>
      <ArrowRight size={20} aria-hidden="true" />
    </li>
  );
}

/** The livelier half of the Japanese tools: a kanji a day and games, all at one picked level. */
export function KanjiCorner() {
  const level = useStudyLevel("n5");
  return (
    <>
      <div className="kanji-corner-head">
        <h3>Kanji mỗi ngày một ít</h3>
        <StudyLevelSwitch level={level} label="Cấp độ kanji" />
      </div>
      <div className="kanji-corner">
        <DailyKanjiCard headingLevel="h4" hasLevelSwitch={false} />
        <ul className="play-list">
          {GAMES.map((game) => (
            <PlayRow
              key={game.path}
              href={`/jlpt-kanji/${level}/${game.path}`}
              icon={game.icon}
              tint={game.tint}
              note={game.note}
              record={game.path === "challenge" && <ChallengeRecord level={level} />}
            >
              {game.name} <span className="play-level">{KANJI_LEVEL_LABELS[level]}</span>
            </PlayRow>
          ))}
          <PlayRow
            href="/jlpt-kanji/han-viet"
            icon={Lightbulb}
            tint="leaf"
            note="Biết âm Hán Việt là đoán được cách đọc của nhiều chữ."
          >
            Mẹo đoán âm On
          </PlayRow>
        </ul>
      </div>
    </>
  );
}
