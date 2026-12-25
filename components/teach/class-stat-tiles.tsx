import { CircleAlert, ClipboardCheck, Target, Trophy } from "lucide-react";

import { StatTile } from "@/components/ui/stat-tile";
import { formatPercent } from "@/lib/grading/grade";

import type { ClassReport } from "@/lib/server/reports";

interface ClassStatTilesProps {
  week: ClassReport["week"];
  summary: ClassReport["summary"];
}

/** This week's hand-in rate, the class average and the counts of passing and flagged learners. */
export function ClassStatTiles({ week, summary }: ClassStatTilesProps) {
  return (
    <div className="stat-tiles">
      <StatTile
        icon={ClipboardCheck}
        tint="indigo"
        value={week.percent === null ? "—" : formatPercent(week.percent)}
        label="nộp bài tuần này"
      >
        <span className="stat-tile-detail">
          {week.expectedCount
            ? `${week.submittedCount}/${week.expectedCount} bài đến hạn từ thứ Hai`
            : "Chưa có bài đến hạn tuần này"}
        </span>
        <span className="stat-tile-detail">Tổng {summary.submittedCount} bài đã nộp</span>
      </StatTile>
      <StatTile
        icon={Target}
        tint="bell"
        value={summary.averagePercent === null ? "—" : formatPercent(summary.averagePercent)}
        label="điểm trung bình"
      />
      <StatTile icon={Trophy} tint="leaf" value={summary.passingCount} label="học viên đạt" />
      <StatTile icon={CircleAlert} tint="plum" value={summary.attentionCount} label="cần chú ý" />
    </div>
  );
}
