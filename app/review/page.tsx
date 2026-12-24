import Link from "next/link";

import { ReviewSession } from "@/components/review/review-session";
import { requireStudent } from "@/lib/server/account";
import { getStudyActivity } from "@/lib/server/learner";
import { listDueCards, MAX_SESSION_CARDS } from "@/lib/server/reviews";
import { describeStudyCard } from "@/lib/study-streak";

import type { Metadata } from "next";

export const metadata: Metadata = { title: "Ôn tập hôm nay" };

export default async function ReviewPage() {
  const account = await requireStudent("/review");
  const now = new Date();
  const [dueCards, activity] = await Promise.all([
    listDueCards(account.id, now, MAX_SESSION_CARDS + 1),
    getStudyActivity(account.id, now),
  ]);
  const cards = dueCards.slice(0, MAX_SESSION_CARDS);
  const hasMore = dueCards.length > MAX_SESSION_CARDS;
  return (
    <div className="narrow-page">
      <h1>Ôn tập hôm nay</h1>
      {/* The session counts its own cards; only a second session to come needs saying. */}
      {hasMore && (
        <p className="muted">Phiên này {cards.length} thẻ, còn thẻ khác cho phiên sau.</p>
      )}
      {cards.length === 0 && <p className="muted">Hết thẻ cần ôn hôm nay.</p>}
      {cards.length ? (
        <ReviewSession
          cards={cards}
          studyCard={describeStudyCard(activity, now)}
          hasMore={hasMore}
        />
      ) : (
        <p>
          Thêm thẻ mới bằng flashcard trong <Link href="/classes">bài học của lớp</Link>, hoặc xem{" "}
          <Link href="/mistakes">sổ lỗi</Link>.
        </p>
      )}
    </div>
  );
}
