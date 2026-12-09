import { Trophy } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";

import { SubjectStudyNav } from "@/components/self-study/subject-study-nav";
import { buttonVariants } from "@/components/ui/button";
import { signInPath } from "@/lib/auth-paths";
import { isKanjiLevel, KANJI_LEVEL_LABELS } from "@/lib/jlpt-kanji";
import { KANJI_LEVEL_DATA } from "@/lib/kanji-data";
import {
  isMastered,
  MASTERY_HINTS,
  MASTERY_LABELS,
  MASTERY_STAGES,
  summarizeMastery,
} from "@/lib/kanji-mastery";
import { getCurrentAccount } from "@/lib/server/account";
import { getKanjiMastery } from "@/lib/server/reviews";

import type { MasteryStage } from "@/lib/kanji-mastery";
import type { Metadata } from "next";

interface KanjiProgressPageProps {
  params: Promise<{ level: string }>;
}

// A signed-in learner's stages come from their review cards on each visit.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: KanjiProgressPageProps): Promise<Metadata> {
  const { level } = await params;
  const label = isKanjiLevel(level) ? KANJI_LEVEL_LABELS[level] : "";
  return {
    title: `Hạng thuộc chữ kanji ${label}`,
    description: `Mọi chữ kanji ${label} tô màu theo mức bạn đã thuộc: mới học, đang nhớ, đã thuộc, thuộc lâu. Chữ lên hạng khi ôn đúng, tụt hạng khi quên.`,
    alternates: { canonical: `/jlpt-kanji/${level}/progress` },
  };
}

/**
 * Every kanji of a level as a cell coloured by how well the learner knows it, group by group,
 * with the count at each stage and a badge on each group the learner has mastered.
 */
export default async function KanjiProgressPage({ params }: KanjiProgressPageProps) {
  const { level } = await params;
  if (!isKanjiLevel(level)) {
    notFound();
  }
  const data = KANJI_LEVEL_DATA[level];
  const label = KANJI_LEVEL_LABELS[level];
  const account = await getCurrentAccount();
  const stages: Record<string, MasteryStage> = account
    ? await getKanjiMastery(account.id, level)
    : {};
  const summary = summarizeMastery(data.items, stages);
  const isAllMastered = summary.mastered === summary.total;
  const path = `/jlpt-kanji/${level}/progress`;
  return (
    <>
      <SubjectStudyNav subjectId="japanese" currentHref="/jlpt-kanji/n5" />
      <div className="narrow-page kanji-progress-page">
        <h1>Hạng thuộc chữ {label}</h1>
        <p className="muted">
          Mỗi chữ lên hạng khi bạn ôn đúng và giữ được lâu, tụt hạng khi quên. Hạng tính theo lịch
          ôn của Reng: học chữ mới hoặc chấm flashcard là chữ vào lịch ôn.
        </p>
        {account ? (
          <section className="form-card kanji-progress-summary" aria-labelledby="mastery-title">
            <h2 id="mastery-title">
              Đã thuộc {summary.mastered}/{summary.total} chữ
            </h2>
            {isAllMastered && (
              <p className="kanji-progress-cheer">
                <Trophy size={22} aria-hidden="true" /> Bạn đã thuộc cả {summary.total} chữ {label}!
              </p>
            )}
            <div
              className="kanji-progress-bar"
              role="img"
              aria-label={MASTERY_STAGES.map(
                (stage) => `${MASTERY_LABELS[stage]} ${summary.counts[stage]}`,
              ).join(", ")}
            >
              {/* Best known first, so the bar fills from the left as the learner progresses. */}
              {[...MASTERY_STAGES]
                .reverse()
                .map((stage) =>
                  summary.counts[stage] > 0 ? (
                    <span
                      key={stage}
                      data-stage={stage}
                      style={{ flexGrow: summary.counts[stage] }}
                    />
                  ) : null,
                )}
            </div>
            <ul className="kanji-progress-legend">
              {MASTERY_STAGES.map((stage) => (
                <li key={stage}>
                  <span className="kanji-progress-swatch" data-stage={stage} aria-hidden="true" />
                  <strong>{MASTERY_LABELS[stage]}</strong> {summary.counts[stage]}
                  <span className="muted small"> · {MASTERY_HINTS[stage]}</span>
                </li>
              ))}
            </ul>
          </section>
        ) : (
          <p className="form-card">
            <Link href={signInPath(path)}>Đăng nhập</Link> để xem chữ nào bạn đã thuộc. Reng tính
            hạng từ lịch ôn của tài khoản học viên.
          </p>
        )}
        <div className="button-row">
          <Link href={`/jlpt-kanji/${level}/learn`} className={buttonVariants()}>
            Học chữ mới
          </Link>
          {account && (
            <Link href="/review" className={buttonVariants({ variant: "outline" })}>
              Ôn tập
            </Link>
          )}
        </div>
        {data.groups.map((group) => {
          const items = data.items.filter((item) => item.group === group.id);
          const groupSummary = summarizeMastery(items, stages);
          const isDone = account !== null && groupSummary.mastered === groupSummary.total;
          return (
            <section
              key={group.id}
              className="kanji-progress-group"
              aria-labelledby={`progress-${group.id}`}
            >
              <div className="kanji-progress-group-head">
                <h2 id={`progress-${group.id}`}>{group.title}</h2>
                {account && (
                  <span className="muted small">
                    {groupSummary.mastered}/{groupSummary.total} đã thuộc
                  </span>
                )}
                {isDone && (
                  <span className="kanji-progress-badge">
                    <Trophy size={16} aria-hidden="true" /> Thuộc cả nhóm
                  </span>
                )}
              </div>
              <ul className="kanji-progress-cells">
                {items.map((item) => {
                  const stage = stages[item.kanji] ?? "unseen";
                  return (
                    <li key={item.kanji}>
                      <Link
                        href={`/jlpt-kanji/${level}#kanji-${item.kanji}`}
                        data-stage={stage}
                        data-mastered={isMastered(stage)}
                        aria-label={`${item.kanji} ${item.meaning}: ${MASTERY_LABELS[stage]}`}
                        title={`${item.hanViet} – ${item.meaning}: ${MASTERY_LABELS[stage]}`}
                        lang="ja"
                      >
                        {item.kanji}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          );
        })}
        <p className="kanji-progress-back">
          <Link href={`/jlpt-kanji/${level}`}>Về danh sách kanji {label}</Link>
        </p>
      </div>
    </>
  );
}
