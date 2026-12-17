"use client";

import { useId, useRef, useState } from "react";
import { Search } from "lucide-react";

import { ListPager } from "@/components/ui/list-pager";
import { useHash, useHashHolder } from "@/components/ui/url-hash";
import { matchesSearch } from "@/lib/search-text";

import type { ReactNode } from "react";

export interface PagedListItem {
  key: string;
  // What the search box looks in; a list without a search box needs none.
  text?: string;
  content: ReactNode;
  // For the <li>: an id so links open the page holding the item, and the list's own classes.
  id?: string;
  className?: string;
  // data-status, for lists whose items look different by state.
  status?: string;
}

interface PagedListProps {
  items: readonly PagedListItem[];
  pageSize: number;
  // The counted word, e.g. "bài".
  unit: string;
  // Shows a search box with this label once the list is longer than a page.
  searchLabel?: string;
  // The item whose page shows first, e.g. the lesson to study next.
  startKey?: string;
  ordered?: boolean;
  // Leaves the items off the page out of the document: for a private list that can reach hundreds
  // of cards, where neither a search engine nor a link to an item needs them.
  rendersShownOnly?: boolean;
  className?: string;
}

/**
 * A long list as short pages with a search box, so finding one lesson among fifty takes a word, not
 * a scroll. The server renders every item and the script only hides the ones off the page: search
 * engines and links to an item (#vocab-…) still reach them.
 */
export function PagedList({
  items,
  pageSize,
  unit,
  searchLabel,
  startKey,
  ordered = false,
  rendersShownOnly = false,
  className = "item-list",
}: PagedListProps) {
  const List = ordered ? "ol" : "ul";
  const searchId = useId();
  const topRef = useRef<HTMLDivElement>(null);
  const hash = useHash();
  // Two lists on a page may hold the same keys, so an item names its list as well.
  const listId = useId();
  const linked = useHashHolder("data-paged-item");
  const [query, setQuery] = useState("");
  // The page last chosen by hand, and the address then: a newer address wins over it.
  const [picked, setPicked] = useState(() => ({
    page: Math.max(0, Math.floor(items.findIndex((item) => item.key === startKey) / pageSize)),
    hash: "",
  }));

  const isFiltered = query.trim() !== "";
  const matches = isFiltered
    ? items.filter((item) => matchesSearch(item.text ?? "", query))
    : items;
  const pageCount = Math.max(1, Math.ceil(matches.length / pageSize));
  const linkedIndex =
    linked && hash !== picked.hash
      ? matches.findIndex((item) => `${listId}|${item.key}` === linked)
      : -1;
  const page =
    linkedIndex >= 0 ? Math.floor(linkedIndex / pageSize) : Math.min(picked.page, pageCount - 1);
  const shown = new Set(
    matches.slice(page * pageSize, (page + 1) * pageSize).map((item) => item.key),
  );

  return (
    <div className="paged-list" ref={topRef}>
      {searchLabel && items.length > pageSize && (
        <div className="paged-list-search">
          <label htmlFor={searchId} className="visually-hidden">
            {searchLabel}
          </label>
          <Search size={18} aria-hidden="true" />
          <input
            id={searchId}
            type="search"
            value={query}
            placeholder={searchLabel}
            onChange={(event) => {
              setQuery(event.target.value);
              setPicked({ page: 0, hash });
            }}
          />
        </div>
      )}
      {isFiltered && (
        <p role="status" className="small muted">
          {matches.length ? `${matches.length} ${unit} khớp` : `Không có ${unit} nào khớp.`}
        </p>
      )}
      <List className={className}>
        {(rendersShownOnly ? items.filter((item) => shown.has(item.key)) : items).map((item) => (
          <li
            key={item.key}
            id={item.id}
            className={item.className}
            data-status={item.status}
            data-paged-item={`${listId}|${item.key}`}
            hidden={!shown.has(item.key)}
          >
            {item.content}
          </li>
        ))}
      </List>
      <ListPager
        page={page}
        pageCount={pageCount}
        onPageChange={(next) => setPicked({ page: next, hash })}
        topRef={topRef}
        unit={unit}
      />
    </div>
  );
}
