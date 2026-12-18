"use client";

import { useId, useRef, useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";

import { ListPager } from "@/components/ui/list-pager";
import { matchesSearch } from "@/lib/search-text";

export interface StudentTableRow {
  key: string;
  name: string;
  // Name and email, for the search box.
  searchText: string;
  href: string;
  submitted: string;
  average: string;
  listens: string;
  lastStudyDay: string;
  label: string;
  tone: string;
}

// Twenty learners fit a desktop screen; a phone shows each learner as a card, so pages keep a big
// class from running several screens past the class figures.
const STUDENTS_PER_PAGE = 10;

/** The learners of a class as a table, in pages with a search box once there are more than ten. */
export function PagedStudentTable({ rows }: { rows: readonly StudentTableRow[] }) {
  const searchId = useId();
  const topRef = useRef<HTMLDivElement>(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const matches = query.trim() ? rows.filter((row) => matchesSearch(row.searchText, query)) : rows;
  const pageCount = Math.max(1, Math.ceil(matches.length / STUDENTS_PER_PAGE));
  const shownPage = Math.min(page, pageCount - 1);
  const shown = matches.slice(shownPage * STUDENTS_PER_PAGE, (shownPage + 1) * STUDENTS_PER_PAGE);
  return (
    <div className="paged-list" ref={topRef}>
      {rows.length > STUDENTS_PER_PAGE && (
        <div className="paged-list-search">
          <label htmlFor={searchId} className="visually-hidden">
            Tìm học viên
          </label>
          <Search size={18} aria-hidden="true" />
          <input
            id={searchId}
            type="search"
            value={query}
            placeholder="Tìm học viên"
            onChange={(event) => {
              setQuery(event.target.value);
              setPage(0);
            }}
          />
        </div>
      )}
      {query.trim() !== "" && (
        <p role="status" className="small muted">
          {matches.length ? `${matches.length} học viên khớp` : "Không có học viên nào khớp."}
        </p>
      )}
      {shown.length > 0 && (
        <table className="data-table student-table">
          <thead>
            <tr>
              <th scope="col">Học viên</th>
              <th scope="col" className="numeric">
                Đã nộp
              </th>
              <th scope="col" className="numeric">
                Điểm TB
              </th>
              <th scope="col" className="numeric">
                Lần nghe TB
              </th>
              <th scope="col">Học gần nhất</th>
              <th scope="col">Tình trạng</th>
            </tr>
          </thead>
          <tbody>
            {shown.map((row) => (
              <tr key={row.key}>
                <td>
                  <Link href={row.href}>{row.name}</Link>
                </td>
                <td className="numeric" data-label="Đã nộp">
                  {row.submitted}
                </td>
                <td className="numeric" data-label="Điểm TB">
                  {row.average}
                </td>
                <td className="numeric" data-label="Lần nghe TB">
                  {row.listens}
                </td>
                <td data-label="Học gần nhất">{row.lastStudyDay}</td>
                <td>
                  <span className={`status-badge ${row.tone}`}>{row.label}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      <ListPager
        page={shownPage}
        pageCount={pageCount}
        onPageChange={setPage}
        topRef={topRef}
        unit="học viên"
      />
    </div>
  );
}
