// The filters and page numbers of the admin lists, read from the address so a filtered list can be
// bookmarked, reloaded and gone back to.

export const ADMIN_PAGE_SIZE = 10;

export const CLASS_STATES = {
  active: "Đang hoạt động",
  archived: "Đã lưu trữ",
  all: "Tất cả",
} as const;

export const ASSIGNMENT_STATES = {
  all: "Tất cả",
  published: "Đang mở",
  closed: "Đã đóng",
  deleted: "Thùng rác",
} as const;

export const ACCOUNT_KINDS = {
  all: "Tất cả",
  student: "Học viên",
  teacher: "Giáo viên",
  locked: "Đang khóa",
} as const;

export type ClassState = keyof typeof CLASS_STATES;
export type AssignmentState = keyof typeof ASSIGNMENT_STATES;
export type AccountKind = keyof typeof ACCOUNT_KINDS;

export type AdminSearchParams = Record<string, string | string[] | undefined>;

export interface DirectoryQuery<State extends string> {
  query: string;
  state: State;
  page: number;
}

/** Anything unknown in the address falls back to the first filter and page one. */
export function parseDirectoryQuery<State extends string>(
  params: AdminSearchParams,
  states: Record<State, string>,
): DirectoryQuery<State> {
  const read = (name: string) => {
    const value = params[name];
    return typeof value === "string" ? value : "";
  };
  const keys = Object.keys(states) as State[];
  const page = Number(read("page"));
  return {
    query: read("q").trim().slice(0, 100),
    state: keys.find((key) => key === read("state")) ?? keys[0],
    page: Number.isInteger(page) && page > 0 && page <= 10_000 ? page : 1,
  };
}

/** The address of a list with some of its filters changed; another filter starts at page one. */
export function directoryHref(
  path: string,
  query: { query: string; state: string; page?: number },
) {
  const params = new URLSearchParams();
  if (query.query) {
    params.set("q", query.query);
  }
  params.set("state", query.state);
  if (query.page && query.page > 1) {
    params.set("page", String(query.page));
  }
  return `${path}?${params.toString()}`;
}
