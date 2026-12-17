import Link from "next/link";

import { PagedList } from "@/components/ui/paged-list";
import { PRINT_BOOKLET_LABELS, printBookletsOf } from "@/lib/exam-print";
import { JLPT_LEVELS } from "@/lib/jlpt";
import { JLPT_EXAM_SETS } from "@/lib/jlpt-exam-sets";

const SETS_PER_PAGE = 8;

// "Bản in đề JLPT" on the exam page, for a teacher or class owner: every printable exam, by level
// (each title names its own), with a link to each booklet.
export function ExamPrintList() {
  const sets = JLPT_LEVELS.flatMap((level) => JLPT_EXAM_SETS.filter((set) => set.level === level));
  return (
    <section className="exam-class" aria-labelledby="exam-print-sets">
      <h2 id="exam-print-sets">Bản in đề JLPT</h2>
      <PagedList
        className="exam-library"
        items={sets.map((set) => ({
          key: set.id,
          className: "exam-library-row",
          text: `${set.title} ${set.level}`,
          content: (
            <>
              <p className="exam-title">{set.title}</p>
              <ul className="exam-print-links">
                {printBookletsOf(set).map((booklet) => (
                  <li key={booklet}>
                    <Link href={`/exams/print/${set.id}?booklet=${booklet}`}>
                      {PRINT_BOOKLET_LABELS[booklet]}
                    </Link>
                  </li>
                ))}
              </ul>
            </>
          ),
        }))}
        pageSize={SETS_PER_PAGE}
        unit="đề"
        searchLabel="Tìm đề, ví dụ N4 2025"
      />
    </section>
  );
}
