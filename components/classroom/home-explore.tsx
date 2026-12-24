"use client";

import {
  AudioLines,
  BookOpen,
  FileCheck,
  Keyboard,
  Languages,
  Lightbulb,
  NotebookPen,
  Puzzle,
  Timer,
} from "lucide-react";
import Link from "next/link";

import { useChallengeBest } from "@/components/kanji/use-challenge-best";
import { useStudyLevel } from "@/components/kanji/use-study-level";
import { IconChip } from "@/components/ui/icon-chip";
import { bestScoreKey, KANJI_LEVEL_LABELS } from "@/lib/kanji-levels";
import { SELF_STUDY_SUBJECTS } from "@/lib/self-study";

import type { Tint } from "@/components/ui/icon-chip";
import type { KanjiLevel } from "@/lib/kanji-levels";
import type { LucideIcon } from "lucide-react";

interface ExploreTile {
  href: string;
  label: string;
  note: string;
  icon: LucideIcon;
  tint: Tint;
}

const MISTAKES_TILE: ExploreTile = {
  href: "/mistakes",
  label: "Sổ lỗi",
  note: "Xem lại câu đã sai",
  icon: NotebookPen,
  tint: "indigo",
};

const CHINESE_TILES: readonly ExploreTile[] = [
  {
    href: "/pinyin/practice",
    label: "Luyện gõ pinyin",
    note: "Nhìn chữ Hán, gõ pinyin",
    icon: Keyboard,
    tint: "bell",
  },
  {
    href: "/pinyin",
    label: "Bảng pinyin",
    note: "Thanh điệu, thanh mẫu, vận mẫu",
    icon: AudioLines,
    tint: "plum",
  },
  {
    href: "/lessons",
    label: "Bài học công khai",
    note: "Đọc bài, lật flashcard",
    icon: BookOpen,
    tint: "leaf",
  },
  MISTAKES_TILE,
];

// Reng's vocabulary lists start at N4, so an N5 learner drills the kana instead.
function wordTile(level: KanjiLevel): ExploreTile {
  return level === "n5"
    ? {
        href: "/kana/practice",
        label: "Luyện kana",
        note: "Nhìn chữ, gõ cách đọc",
        icon: Languages,
        tint: "indigo",
      }
    : {
        href: `/jlpt-vocab/${level}/practice`,
        label: `Từ vựng ${KANJI_LEVEL_LABELS[level]}`,
        note: "Luyện như trong đề",
        icon: Languages,
        tint: "indigo",
      };
}

function japaneseTiles(level: KanjiLevel, best: number): ExploreTile[] {
  const label = KANJI_LEVEL_LABELS[level];
  return [
    {
      href: `/jlpt-kanji/${level}/challenge`,
      label: "Thử thách 60 giây",
      note: best > 0 ? `Kỷ lục của bạn: ${best} điểm` : `Đoán nhanh kanji ${label}`,
      icon: Timer,
      tint: "bell",
    },
    {
      href: `/jlpt-kanji/${level}/build`,
      label: "Ghép chữ",
      note: `Xếp các bộ thành kanji ${label}`,
      icon: Puzzle,
      tint: "bell",
    },
    {
      href: "/jlpt-kanji/han-viet",
      label: "Đoán âm On",
      note: "Từ âm Hán Việt bạn đã biết",
      icon: Lightbulb,
      tint: "plum",
    },
    wordTile(level),
    {
      href: "/exams",
      label: "Luyện đề",
      note: "Thi thử JLPT có bấm giờ",
      icon: FileCheck,
      tint: "leaf",
    },
    MISTAKES_TILE,
  ];
}

interface HomeExploreProps {
  // The level of the learner's Japanese classes, which one picked before replaces; null for a
  // learner of Chinese only.
  kanjiLevel: KanjiLevel | null;
}

/** Games and drills that suit the learner's class, for when today's work is done. */
export function HomeExplore({ kanjiLevel }: HomeExploreProps) {
  const level = useStudyLevel(kanjiLevel ?? "n5");
  const best = useChallengeBest(bestScoreKey(level));
  const tiles = kanjiLevel ? japaneseTiles(level, best) : CHINESE_TILES;
  return (
    <section className="member-explore" aria-labelledby="explore-title">
      <div className="member-explore-head">
        <h2 id="explore-title">Khám phá thêm</h2>
        <Link href="/self-study">Xem tất cả ở Tự học</Link>
      </div>
      <ul className="tool-tiles">
        {tiles.map((tile) => (
          <li key={tile.href}>
            <Link href={tile.href} className="tool-tile">
              <IconChip icon={tile.icon} tint={tile.tint} />
              <span>
                {tile.label}
                <span className="tool-tile-note">{tile.note}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** What a new learner can start right away, by subject: no class says yet which one they study. */
export function HomeTryNow() {
  return (
    <section className="member-explore" aria-labelledby="try-now-title">
      <div className="member-explore-head">
        <h2 id="try-now-title">Học thử ngay, chưa cần vào lớp</h2>
      </div>
      {SELF_STUDY_SUBJECTS.map((subject) => (
        <div key={subject.id}>
          <h3>{subject.name}</h3>
          <ul className="tool-tiles">
            {subject.tools.map((tool) => (
              <li key={tool.href}>
                <Link href={tool.href} className="tool-tile">
                  <span className="icon-chip" lang={tool.glyph.lang} aria-hidden="true">
                    {tool.glyph.text}
                  </span>
                  {tool.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}
