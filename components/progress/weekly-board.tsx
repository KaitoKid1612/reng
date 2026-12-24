import { Trophy } from "lucide-react";
import Link from "next/link";

import { Avatar } from "@/components/ui/avatar";
import { formatStudyDay, shiftStudyDay } from "@/lib/study-days";

import type { WeeklyBoard } from "@/lib/server/weekly-board";

const MEDALS = ["🥇", "🥈", "🥉"];

type Entries = WeeklyBoard["entries"];

interface BoardRankProps {
  entry: Entries[number];
}

// Only the viewer can be on the board without points; they get no rank until they score.
function BoardRank({ entry }: BoardRankProps) {
  if (entry.points === 0) {
    return <span aria-label="Chưa có hạng">—</span>;
  }
  const medal = MEDALS[entry.rank - 1];
  return medal ? <span aria-label={`Hạng ${entry.rank}`}>{medal}</span> : entry.rank;
}

function describeViewerPlace(entries: Entries, viewer: Entries[number]) {
  if (viewer.points === 0) {
    return "Tuần này bạn chưa có điểm. Làm bài hôm nay để vào bảng.";
  }
  if (viewer.rank === 1) {
    return "Bạn đang dẫn đầu tuần này. Giữ vững nhé!";
  }
  // The row above the viewer's rank group: more points, or as many over more study days.
  const gap = (entries[viewer.rank - 2]?.points ?? viewer.points) - viewer.points;
  if (gap === 0) {
    return `Bạn đang hạng ${viewer.rank}, bằng số câu đúng với hạng trên. Thêm 1 câu đúng nữa là vượt lên.`;
  }
  return `Bạn đang hạng ${viewer.rank}. Thêm ${gap} câu đúng nữa là bắt kịp hạng trên.`;
}

function describeTeaser(entries: Entries, viewer: Entries[number] | undefined) {
  const leader = entries[0];
  if (viewer && viewer.points > 0) {
    return `Bảng tuần: bạn đang hạng ${viewer.rank}/${entries.length} với ${viewer.points} câu đúng.`;
  }
  if (leader && leader.points > 0) {
    return `Bảng tuần: ${leader.name} đang dẫn đầu với ${leader.points} câu đúng.`;
  }
  return "Bảng tuần mới bắt đầu: ai làm bài trước sẽ dẫn đầu.";
}

function shortDay(day: string) {
  return formatStudyDay(day).slice(0, 5);
}

/** One teacher's weekly board: rank, name, study days and correct answers this week. */
export function WeeklyBoardCard({ board }: { board: WeeklyBoard }) {
  const viewer = board.entries.find((entry) => entry.isViewer);
  const leader = board.entries[0];
  const topPoints = Math.max(1, leader?.points ?? 0);
  return (
    <section className="section-block weekly-board" aria-labelledby={`board-${board.teacherId}`}>
      <h2 id={`board-${board.teacherId}`}>Bảng xếp hạng tuần</h2>
      <div className="weekly-board-panel">
        <p className="small muted">
          Các lớp của {board.teacherName} · tuần {shortDay(board.week.start)}–
          {shortDay(shiftStudyDay(board.week.end, -1))} · còn {board.daysLeft} ngày
        </p>
        {viewer && leader && (
          <p className="weekly-board-callout">
            <Trophy size={20} aria-hidden="true" />
            {describeViewerPlace(board.entries, viewer)}
          </p>
        )}
        <table className="weekly-board-table">
          <caption className="visually-hidden">Xếp hạng tuần theo số câu đúng</caption>
          <thead>
            <tr>
              <th scope="col">Hạng</th>
              <th scope="col">Học viên</th>
              <th scope="col">Câu đúng</th>
            </tr>
          </thead>
          <tbody>
            {board.entries.map((entry) => (
              <tr key={`${entry.rank}-${entry.name}`} data-viewer={entry.isViewer || undefined}>
                <td>
                  <BoardRank entry={entry} />
                </td>
                <th scope="row">
                  <span className="weekly-board-person">
                    <Avatar name={entry.name} />
                    <span>
                      {entry.name}
                      {entry.isViewer && " (bạn)"}
                      <span className="weekly-board-days">
                        nộp bài {entry.activeDays}/7 ngày
                        {entry.isHidden && " · chỉ bạn thấy"}
                      </span>
                    </span>
                  </span>
                </th>
                <td>
                  <span className="score-meter" aria-hidden="true">
                    <span style={{ width: `${(entry.points / topPoints) * 100}%` }} />
                  </span>
                  <strong>{entry.points}</strong>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <p className="small muted">
          {board.lastWeekLeader
            ? `Tuần trước: ${board.lastWeekLeader.name} dẫn đầu với ${board.lastWeekLeader.points} câu đúng. `
            : ""}
          Điểm là số câu đúng trong tuần.{" "}
          <Link href="/settings/account#board-visibility-title">Ẩn tôi khỏi bảng</Link>
        </p>
      </div>
    </section>
  );
}

/** One line on Lớp của tôi: the viewer's place this week, linking to the full board. */
export function WeeklyBoardTeaser({ board }: { board: WeeklyBoard }) {
  const viewer = board.entries.find((entry) => entry.isViewer);
  const leader = board.entries[0];
  if (!leader) {
    return null;
  }
  return (
    <p className="weekly-board-teaser">
      <span aria-hidden="true">🏆</span> {describeTeaser(board.entries, viewer)}{" "}
      <Link href={`/progress#board-${board.teacherId}`}>Xem bảng</Link>
    </p>
  );
}
