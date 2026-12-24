import { Trophy } from "lucide-react";

import { Button } from "@/components/ui/button";
import {
  CHALLENGE_SECONDS,
  COMBO_FOR_DOUBLE,
  TIME_BONUS_SECONDS,
  TIME_PENALTY_SECONDS,
  UNTIMED_QUESTIONS,
} from "@/lib/kanji-challenge";

import type { ChallengeMode } from "@/lib/kanji-challenge";

interface KanjiChallengeStartProps {
  best: number;
  onStart: (mode: ChallengeMode) => void;
}

/** The challenge before it starts: what is asked, the three rules at a glance and the record. */
export function KanjiChallengeStart({ best, onStart }: KanjiChallengeStartProps) {
  return (
    <section className="feature-panel challenge-panel" aria-labelledby="challenge-rules">
      <p className="challenge-dial">
        <strong>{CHALLENGE_SECONDS}</strong> giây
      </p>
      <h2 id="challenge-rules">Bạn nhớ được bao nhiêu chữ?</h2>
      <p>Bấm thật nhanh: nghĩa của chữ, cách đọc của từ, chữ đúng với âm Hán Việt.</p>
      {best > 0 && (
        <p className="kanji-challenge-best">
          <Trophy size={18} aria-hidden="true" /> Kỷ lục của bạn: {best} điểm
        </p>
      )}
      <div className="button-row">
        <Button onClick={() => onStart("timed")}>Bắt đầu</Button>
        <Button variant="outline" onClick={() => onStart("untimed")}>
          Không tính giờ, {UNTIMED_QUESTIONS} câu
        </Button>
      </div>
      <ul className="challenge-rules">
        <li>
          <strong>+{TIME_BONUS_SECONDS} giây</strong> mỗi câu đúng
        </li>
        <li>
          <strong>×2 điểm</strong> từ {COMBO_FOR_DOUBLE} câu đúng liền
        </li>
        <li>
          <strong>−{TIME_PENALTY_SECONDS} giây</strong> mỗi câu sai
        </li>
      </ul>
    </section>
  );
}
