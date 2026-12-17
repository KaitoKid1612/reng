"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";

import type { RefObject } from "react";

interface ListPagerProps {
  // Counted from 0.
  page: number;
  pageCount: number;
  onPageChange: (page: number) => void;
  // Top of the list; it comes back into view when a page change is made from far below it.
  topRef: RefObject<HTMLElement | null>;
  // The counted word, e.g. "bài".
  unit: string;
}

export function ListPager({ page, pageCount, onPageChange, topRef, unit }: ListPagerProps) {
  if (pageCount < 2) {
    return null;
  }
  function goTo(next: number) {
    onPageChange(next);
    if (topRef.current && topRef.current.getBoundingClientRect().top < 0) {
      topRef.current.scrollIntoView({ block: "start" });
    }
  }
  return (
    <div className="paged-list-pager" role="group" aria-label={`Trang danh sách ${unit}`}>
      <button type="button" disabled={page === 0} onClick={() => goTo(page - 1)}>
        <ChevronLeft size={18} aria-hidden="true" />
        Trước
      </button>
      <span aria-live="polite">
        Trang {page + 1}/{pageCount}
      </span>
      <button type="button" disabled={page === pageCount - 1} onClick={() => goTo(page + 1)}>
        Sau
        <ChevronRight size={18} aria-hidden="true" />
      </button>
    </div>
  );
}
