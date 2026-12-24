import { Coffee } from "lucide-react";
import Link from "next/link";

import { HomeExplore } from "@/components/classroom/home-explore";
import { NewKanjiLink } from "@/components/kanji/new-kanji-link";
import { ReviewSession } from "@/components/review/review-session";
import { buttonVariants } from "@/components/ui/button";
import { DayPanel } from "@/components/ui/day-panel";
import { StudyStamp } from "@/components/ui/study-stamp";
import { kanjiLevelOfClasses } from "@/lib/daily-kanji";
import { requireStudent } from "@/lib/server/account";
import { listStudentClasses } from "@/lib/server/classes";
import { getStudyActivity } from "@/lib/server/learner";
import { listDueCards, MAX_SESSION_CARDS } from "@/lib/server/reviews";
import { describeStudyCard } from "@/lib/study-streak";

import type { Metadata } from "next";

export const metadata: Metadata = { title: "Ôn tập hôm nay" };

interface NothingDueProps {
  userId: string;
  hasStudiedToday: boolean;
}

// The page is one tap away on every phone, so an empty schedule leads on: new cards come from the
// kanji of the learner's level or, for a learner of Chinese only, from the lessons of the class.
async function NothingDue({ userId, hasStudiedToday }: NothingDueProps) {
  const classes = await listStudentClasses(userId);
  const kanjiLevel = classes.length > 0 ? kanjiLevelOfClasses(classes) : "n5";
  return (
    <>
      <DayPanel
        titleId="nothing-due-title"
        title="Hết thẻ cần ôn hôm nay"
        picture={
          hasStudiedToday ? (
            <StudyStamp />
          ) : (
            <Coffee size={56} strokeWidth={1.5} aria-hidden="true" />
          )
        }
        text={
          kanjiLevel
            ? "Học thêm chữ mới, Reng sẽ hẹn ngày ôn lại từng chữ ở đây."
            : "Lật flashcard trong bài của lớp, Reng sẽ hẹn ngày ôn lại từng thẻ ở đây."
        }
        actions={
          <>
            {kanjiLevel && <NewKanjiLink defaultLevel={kanjiLevel} />}
            {classes.length > 0 && (
              <Link
                href="/classes"
                className={buttonVariants({ variant: kanjiLevel ? "outline" : "default" })}
              >
                Flashcard của lớp
              </Link>
            )}
          </>
        }
      />
      <HomeExplore kanjiLevel={kanjiLevel} />
    </>
  );
}

export default async function ReviewPage() {
  const account = await requireStudent("/review");
  const now = new Date();
  const [dueCards, activity] = await Promise.all([
    listDueCards(account.id, now, MAX_SESSION_CARDS + 1),
    getStudyActivity(account.id, now),
  ]);
  const cards = dueCards.slice(0, MAX_SESSION_CARDS);
  const hasMore = dueCards.length > MAX_SESSION_CARDS;
  const studyCard = describeStudyCard(activity, now);
  return (
    <div className="narrow-page">
      <h1>Ôn tập hôm nay</h1>
      {/* The session counts its own cards; only a second session to come needs saying. */}
      {hasMore && (
        <p className="muted">Phiên này {cards.length} thẻ, còn thẻ khác cho phiên sau.</p>
      )}
      {cards.length ? (
        <ReviewSession cards={cards} studyCard={studyCard} hasMore={hasMore} />
      ) : (
        <NothingDue userId={account.id} hasStudiedToday={studyCard.hasStudiedToday} />
      )}
    </div>
  );
}
