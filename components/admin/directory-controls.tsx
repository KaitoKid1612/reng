import Link from "next/link";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";

import { Button, buttonVariants } from "@/components/ui/button";
import { ADMIN_PAGE_SIZE, directoryHref } from "@/lib/admin-directory";

import type { DirectoryQuery } from "@/lib/admin-directory";

interface DirectoryFiltersProps {
  path: string;
  query: DirectoryQuery<string>;
  states: Record<string, string>;
  searchLabel: string;
  stateLabel: string;
}

/** Search and filters of an admin list. A plain form and links, so Back returns to the last one. */
export function DirectoryFilters({
  path,
  query,
  states,
  searchLabel,
  stateLabel,
}: DirectoryFiltersProps) {
  return (
    <div className="directory-filters">
      <form action={path} role="search" className="directory-search">
        <div className="paged-list-search">
          <label htmlFor="directory-query" className="visually-hidden">
            {searchLabel}
          </label>
          <Search size={18} aria-hidden="true" />
          <input
            // A cleared search must not leave the old words in the box.
            key={query.query}
            id="directory-query"
            type="search"
            name="q"
            defaultValue={query.query}
            placeholder={searchLabel}
          />
        </div>
        <input type="hidden" name="state" value={query.state} />
        <Button type="submit" variant="outline">
          Tìm
        </Button>
      </form>
      <nav className="filter-pills" aria-label={stateLabel}>
        {Object.entries(states).map(([key, label]) => (
          <Link
            key={key}
            href={directoryHref(path, { query: query.query, state: key })}
            aria-current={key === query.state ? "true" : undefined}
            scroll={false}
          >
            {label}
          </Link>
        ))}
      </nav>
    </div>
  );
}

interface DirectoryCountProps {
  total: number;
  /** The counted word, e.g. "lớp". */
  unit: string;
}

export function DirectoryCount({ total, unit }: DirectoryCountProps) {
  return (
    <p className="small muted directory-count" role="status">
      {total === 0 ? `Không có ${unit} nào khớp.` : `${total} ${unit}`}
    </p>
  );
}

interface DirectoryPagerProps extends DirectoryCountProps {
  path: string;
  query: DirectoryQuery<string>;
}

export function DirectoryPager({ path, query, total, unit }: DirectoryPagerProps) {
  const pageCount = Math.max(1, Math.ceil(total / ADMIN_PAGE_SIZE));
  if (pageCount === 1) {
    return null;
  }
  const link = (page: number, label: string, side: "previous" | "next") =>
    page >= 1 && page <= pageCount ? (
      <Link
        href={directoryHref(path, { ...query, page })}
        className={buttonVariants({ variant: "outline" })}
      >
        {side === "previous" && <ChevronLeft size={18} aria-hidden="true" />}
        {label}
        {side === "next" && <ChevronRight size={18} aria-hidden="true" />}
      </Link>
    ) : (
      <span />
    );
  return (
    <nav className="directory-pager" aria-label={`Trang danh sách ${unit}`}>
      {link(query.page - 1, "Trước", "previous")}
      <span className="small muted">
        Trang {Math.min(query.page, pageCount)}/{pageCount}
      </span>
      {link(query.page + 1, "Sau", "next")}
    </nav>
  );
}
