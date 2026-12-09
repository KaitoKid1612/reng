import Link from "next/link";
import { notFound } from "next/navigation";

import { KanjiLearnSession } from "@/components/kanji/kanji-learn-session";
import { KanjiStudyStep } from "@/components/kanji/kanji-study-step";
import { SubjectStudyNav } from "@/components/self-study/subject-study-nav";
import { buttonVariants } from "@/components/ui/button";
import { isKanjiLevel, KANJI_LEVEL_LABELS, radicalForms } from "@/lib/jlpt-kanji";
import { KANJI_LEVEL_DATA, KANJI_RADICALS } from "@/lib/kanji-data";
import {
  createLearnQuiz,
  learningOrderOf,
  meaningLabel,
  pickKanjiBatch,
} from "@/lib/kanji-learning";
import { getCurrentAccount } from "@/lib/server/account";
import { strokesOf } from "@/lib/server/kanji-strokes";
import { getKanjiDeck } from "@/lib/server/reviews";

import type { Metadata } from "next";

interface KanjiLearnPageProps {
  params: Promise<{ level: string }>;
  searchParams: Promise<{
    group?: string | string[];
    radical?: string | string[];
    from?: string | string[];
  }>;
}

// A signed-in learner's next characters depend on the ones already in their review schedule.
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: KanjiLearnPageProps): Promise<Metadata> {
  const { level } = await params;
  const label = isKanjiLevel(level) ? KANJI_LEVEL_LABELS[level] : "";
  return {
    title: `Học kanji ${label} từng chữ: nét viết, mẹo nhớ, tập viết`,
    description: `Học kanji ${label} mỗi lượt 5 chữ: xem thứ tự nét, nghĩa, mẹo nhớ, nghe từ ví dụ, tập viết rồi làm bài kiểm tra nhanh. Đăng nhập để Reng hẹn ngày ôn.`,
    alternates: { canonical: `/jlpt-kanji/${level}/learn` },
  };
}

function searchValue(value: string | string[] | undefined) {
  return typeof value === "string" ? value : undefined;
}

// New kanji a batch at a time: study each one, a quick quiz, then they join the learner's reviews.
export default async function KanjiLearnPage({ params, searchParams }: KanjiLearnPageProps) {
  const { level } = await params;
  if (!isKanjiLevel(level)) {
    notFound();
  }
  const query = await searchParams;
  const data = KANJI_LEVEL_DATA[level];
  const label = KANJI_LEVEL_LABELS[level];
  const radicalValue = searchValue(query.radical);
  const radical = radicalValue ? KANJI_RADICALS.get(Number(radicalValue)) : undefined;
  if (
    query.radical !== undefined &&
    (!radical || !data.items.some((item) => item.radical === radical.number))
  ) {
    notFound();
  }
  const group = radical
    ? undefined
    : data.groups.find((item) => item.id === searchValue(query.group));
  const account = await getCurrentAccount();
  const deck = await getKanjiDeck(account?.id ?? null, level);
  const learned = new Set(
    deck.cards.filter((card) => card.revision !== null).map((card) => card.vocab.id),
  );
  const learningOrder = learningOrderOf(data, group?.id);
  const order = radical
    ? learningOrder.filter((item) => item.radical === radical.number)
    : learningOrder;
  const batch = pickKanjiBatch(order, learned, Number(searchValue(query.from) ?? 0) || 0);
  const learnedCount = order.filter((item) => learned.has(item.kanji)).length;
  const base = `/jlpt-kanji/${level}/learn`;
  const scopeQuery = new URLSearchParams();
  if (radical) {
    scopeQuery.set("radical", String(radical.number));
  } else if (group) {
    scopeQuery.set("group", group.id);
  }
  const listHref = radical
    ? `/jlpt-kanji/${level}/radicals#kanji-${order[0].kanji}`
    : `/jlpt-kanji/${level}${group ? `#${group.id}` : ""}`;
  const title = radical ? `bộ ${radical.name} (${radicalForms(radical)})` : group?.title;
  const scope = title ?? `${order.length} chữ ${label}`;

  let nextHref: string | null = null;
  if (batch.nextFrom !== null) {
    scopeQuery.set("from", String(batch.nextFrom));
    nextHref = `${base}?${scopeQuery}`;
  } else if (account && learnedCount + batch.items.length < order.length) {
    nextHref = scopeQuery.size ? `${base}?${scopeQuery}` : base;
  }

  let progress = `${order.length} chữ, mỗi lượt ${batch.items.length} chữ. Đăng nhập để Reng nhớ chữ bạn đã học.`;
  if (account) {
    progress = `Đã học ${learnedCount}/${order.length} chữ.`;
  } else if (batch.items.length) {
    const first = order.indexOf(batch.items[0]) + 1;
    progress = `Chữ ${first}–${first + batch.items.length - 1} trong ${order.length} chữ. Đăng nhập để Reng nhớ chữ bạn đã học.`;
  }

  return (
    <>
      <SubjectStudyNav subjectId="japanese" currentHref="/jlpt-kanji/n5" />
      <div className="kanji-learn-page">
        <h1>
          Học kanji {label}: {title ?? "chữ mới"}
        </h1>
        <p className="muted">
          Mỗi lượt 5 chữ: xem nét viết, nghĩa và mẹo nhớ, nghe từ ví dụ, tập viết, rồi làm bài kiểm
          tra nhanh. Câu sai được hỏi lại đến khi đúng.
        </p>
        <div className="kanji-learn-progress">
          <span>{progress}</span>
          {account && (
            <progress value={learnedCount} max={order.length} aria-label={`Tiến độ ${scope}`} />
          )}
          {account && <Link href={`/jlpt-kanji/${level}/progress`}>Hạng thuộc chữ</Link>}
        </div>
        {/* Up to 19 topics would push the first character below the fold, so they fold away. */}
        <details key={title ?? "all"} className="kanji-group-picker">
          <summary>Đang học: {title ?? "theo thứ tự các nhóm"}. Đổi nhóm</summary>
          <nav className="kanji-group-nav" aria-label="Chọn nhóm để học">
            <ul>
              <li>
                <Link href={base} aria-current={title ? undefined : "page"}>
                  Theo thứ tự
                </Link>
              </li>
              <li>
                <Link href={`/jlpt-kanji/${level}/radicals`}>Chọn bộ thủ</Link>
              </li>
              {data.groups.map((item) => (
                <li key={item.id}>
                  <Link
                    href={`${base}?group=${item.id}`}
                    aria-current={item.id === group?.id ? "page" : undefined}
                  >
                    {item.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </details>
        {batch.items.length ? (
          <KanjiLearnSession
            key={batch.items.map((item) => item.kanji).join("")}
            level={level}
            batch={batch.items.map((item) => ({ kanji: item.kanji, label: meaningLabel(item) }))}
            studyViews={batch.items.map((item) => (
              <KanjiStudyStep
                key={item.kanji}
                item={item}
                level={level}
                strokes={strokesOf([item.kanji])[item.kanji]}
              />
            ))}
            questions={createLearnQuiz(batch.items, data.items)}
            canSchedule={account !== null}
            nextHref={nextHref}
            listHref={listHref}
          />
        ) : (
          <div className="practice-result">
            <h2>Bạn đã học hết {scope}</h2>
            <p>Chữ đã học sẽ quay lại ở Ôn tập khi đến hạn. Muốn ôn thêm thì lật flashcard.</p>
            <div className="button-row">
              <Link href="/review" className={buttonVariants()}>
                Ôn tập
              </Link>
              <Link
                href={`/jlpt-kanji/${level}/cards${group ? `?group=${group.id}` : ""}`}
                className={buttonVariants({ variant: "outline" })}
              >
                Flashcard
              </Link>
            </div>
          </div>
        )}
        <p className="small muted">
          Thứ tự nét: <Link href="/sources">KanjiVG</Link> (CC BY-SA 3.0).
        </p>
      </div>
    </>
  );
}
