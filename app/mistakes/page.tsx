import Link from "next/link";

import { AnswerText } from "@/components/classroom/answer-text";
import { PassageDetails } from "@/components/classroom/passage-details";
import { replayAudioOf } from "@/components/classroom/result-row";
import { ReviewAudio } from "@/components/classroom/review-audio";
import { TranscriptText } from "@/components/classroom/transcript-text";
import { FuriganaText } from "@/components/lessons/japanese-text";
import { buttonVariants } from "@/components/ui/button";
import { PagedList } from "@/components/ui/paged-list";
import { answerLang } from "@/lib/assignment";
import { toPlainJapanese } from "@/lib/japanese-text";
import { requireStudent } from "@/lib/server/account";
import { listMistakes } from "@/lib/server/reviews";
import { formatNearbyDateTime, formatStudyDateTime } from "@/lib/study-days";

import type { Metadata } from "next";

export const metadata: Metadata = { title: "Sổ lỗi" };

const GROUPS_PER_PAGE = 8;
const MISTAKES_PER_PAGE = 4;

interface MistakesPageProps {
  searchParams: Promise<{ filter?: string | string[] }>;
}

type MistakeEntry = Awaited<ReturnType<typeof listMistakes>>["entries"][number];

// Daily sets add many questions a day, so open mistakes are grouped by assignment (newest group
// open) and can be narrowed to the ones due for review now.
function groupByAssignment(entries: readonly MistakeEntry[]) {
  const groups = new Map<string, { title: string; entries: MistakeEntry[] }>();
  for (const entry of entries) {
    const group = groups.get(entry.assignmentId) ?? { title: entry.assignmentTitle, entries: [] };
    group.entries.push(entry);
    groups.set(entry.assignmentId, group);
  }
  return [...groups].map(([assignmentId, group]) => ({ assignmentId, ...group }));
}

export default async function MistakesPage({ searchParams }: MistakesPageProps) {
  const account = await requireStudent("/mistakes");
  const now = new Date();
  const onlyDue = (await searchParams).filter === "due";
  const book = await listMistakes(account.id, now);
  const isDue = (entry: MistakeEntry) => Date.parse(entry.due) <= now.getTime();
  const open = book.entries.filter((entry) => !entry.resolvedAt);
  const dueCount = open.filter(isDue).length;
  // With nothing due, "Ôn tập" has none of these to ask, so the page says when it will.
  const nextDue =
    open.length > 0 && dueCount === 0
      ? formatNearbyDateTime(new Date(Math.min(...open.map((entry) => Date.parse(entry.due)))), now)
      : null;
  const groups = groupByAssignment(onlyDue ? open.filter(isDue) : open);
  const resolved = book.entries.filter((entry) => entry.resolvedAt);
  return (
    <div className="lesson-reader">
      <div className="page-heading">
        <div>
          <h1>Sổ lỗi</h1>
          <p>
            Đúng 3 lần liên tiếp khi ôn thì câu được tính là đã thuộc.
            {nextDue && ` Lượt ôn tới: ${nextDue}.`}
          </p>
        </div>
        {dueCount > 0 && (
          <Link href="/review" className={buttonVariants()}>
            Ôn ngay
          </Link>
        )}
      </div>
      {book.hidden.map((group) => (
        // No count: before the results are out, the number of wrong answers would give the score.
        <p key={group.assignmentTitle} className="notice-panel">
          Câu sai trong “{group.assignmentTitle}” sẽ hiện sau
          {group.feedbackAt ? ` ${formatStudyDateTime(group.feedbackAt)}` : " khi có kết quả"}.
        </p>
      ))}
      <section className="section-block" aria-labelledby="open-mistakes">
        <h2 id="open-mistakes">Đang cần ôn ({open.length})</h2>
        {open.length > 0 && (
          <nav className="filter-pills" aria-label="Lọc câu sai">
            <Link href="/mistakes" aria-current={onlyDue ? undefined : "true"} scroll={false}>
              Tất cả <span className="filter-pill-count">{open.length}</span>
            </Link>
            <Link
              href="/mistakes?filter=due"
              aria-current={onlyDue ? "true" : undefined}
              scroll={false}
            >
              Đến hạn ôn <span className="filter-pill-count">{dueCount}</span>
            </Link>
          </nav>
        )}
        {open.length === 0 && <p className="muted">Chưa có câu sai nào cần ôn. Giữ vững nhé!</p>}
        {onlyDue && open.length > 0 && dueCount === 0 && (
          <p className="muted">Chưa có câu nào đến hạn ôn.</p>
        )}
        {groups.length > 0 && (
          <PagedList
            // The filter changes the list, so it starts again from the first page.
            key={onlyDue ? "due" : "all"}
            className="mistake-groups"
            pageSize={GROUPS_PER_PAGE}
            rendersShownOnly
            unit="bài"
            searchLabel="Tìm theo tên bài, câu hỏi hoặc đáp án"
            items={groups.map((group, index) => ({
              key: group.assignmentId,
              text: [
                group.title,
                ...group.entries.flatMap((entry) => [
                  toPlainJapanese(entry.view.prompt),
                  toPlainJapanese(entry.correctText),
                ]),
              ].join(" "),
              content: (
                <details className="collapse-card mistake-group" open={index === 0}>
                  <summary>
                    <span>{group.title}</span>
                    <span className="item-meta">
                      {group.entries.length} câu
                      {!onlyDue && group.entries.some(isDue)
                        ? `, ${group.entries.filter(isDue).length} đến hạn`
                        : ""}
                    </span>
                  </summary>
                  <PagedList
                    className="mistake-cards"
                    pageSize={MISTAKES_PER_PAGE}
                    rendersShownOnly
                    unit="câu"
                    items={group.entries.map((entry) => ({
                      key: entry.view.id,
                      className: "mistake-card",
                      content: (
                        <>
                          <PassageDetails passage={entry.view.passage} lang={entry.view.lang} />
                          <p lang={entry.view.lang} className="mistake-prompt">
                            <FuriganaText text={entry.view.prompt} />
                          </p>
                          {/* The clip to hear again beside the answer and the transcript below. */}
                          {replayAudioOf(entry) && <ReviewAudio audio={replayAudioOf(entry)} />}
                          <dl className="mistake-answers">
                            <div className="mistake-answer" data-kind="wrong">
                              <dt>Bạn trả lời</dt>
                              {entry.lastAnswerText ? (
                                <dd lang={answerLang(entry.view)}>
                                  <AnswerText text={entry.lastAnswerText} />
                                </dd>
                              ) : (
                                <dd className="mistake-blank">Bỏ trống</dd>
                              )}
                            </div>
                            <div className="mistake-answer" data-kind="right">
                              <dt>Đáp án</dt>
                              <dd lang={answerLang(entry.view)}>
                                <AnswerText text={entry.correctText} />
                              </dd>
                            </div>
                          </dl>
                          {entry.lastAnswerHint && (
                            <p className="answer-hint">{entry.lastAnswerHint}</p>
                          )}
                          {(entry.explain || entry.transcript) && (
                            <details className="result-passage mistake-more">
                              <summary>
                                {entry.transcript ? "Giải thích và lời nghe" : "Giải thích"}
                              </summary>
                              {entry.explain && (
                                <p>
                                  <FuriganaText text={entry.explain} />
                                </p>
                              )}
                              {entry.transcript && (
                                <p className="transcript">
                                  <strong>Lời nghe: </strong>
                                  <span lang={entry.view.lang}>
                                    <TranscriptText text={entry.transcript} />
                                  </span>
                                </p>
                              )}
                            </details>
                          )}
                          {(entry.correctStreak > 0 || !isDue(entry)) && (
                            <p className="small muted">
                              {entry.correctStreak > 0
                                ? `Đúng ${entry.correctStreak}/3 lần ôn`
                                : ""}
                              {entry.correctStreak > 0 && !isDue(entry) ? " · " : ""}
                              {isDue(entry) ? "" : `Ôn lại ${formatNearbyDateTime(entry.due, now)}`}
                            </p>
                          )}
                        </>
                      ),
                    }))}
                  />
                </details>
              ),
            }))}
          />
        )}
      </section>
      {resolved.length > 0 && (
        <details className="section-block older-assignments">
          <summary>Đã thuộc ({resolved.length})</summary>
          <PagedList
            pageSize={GROUPS_PER_PAGE}
            rendersShownOnly
            unit="câu"
            items={resolved.map((entry) => ({
              key: `${entry.assignmentId}:${entry.view.id}`,
              content: (
                <>
                  <div>
                    <p lang={entry.view.lang}>
                      <FuriganaText text={entry.view.prompt} />
                    </p>
                    <p className="item-meta">{entry.assignmentTitle}</p>
                  </div>
                  <span className="status-badge status-correct">Đã thuộc</span>
                </>
              ),
            }))}
          />
        </details>
      )}
    </div>
  );
}
