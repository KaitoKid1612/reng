// When the header reads the signed-in account again (components/use-account-summary.ts). Each
// read costs the server an Auth round trip and three queries, so moving between pages reuses the
// last answer unless it is old or the person may have just changed it: signed in or out, changed
// their name, joined a class or started teaching.

export const ACCOUNT_MAX_AGE_MS = 5 * 60 * 1000;

// Pages, with the pages below them, where the account or what the header shows for it can change.
const ACCOUNT_CHANGING_PATHS = [
  "/sign-in",
  "/sign-up",
  "/auth",
  "/verify-email",
  "/forgot-password",
  "/reset-password",
  "/account-deleted",
  "/join-class",
  "/teach/start",
  "/settings",
];

function changesAccount(pathname: string | null) {
  return (
    pathname !== null &&
    ACCOUNT_CHANGING_PATHS.some((path) => pathname === path || pathname.startsWith(`${path}/`))
  );
}

interface AccountReadState {
  hasAnswer: boolean;
  // Milliseconds since the last answer arrived.
  age: number;
  previousPathname: string | null;
  pathname: string;
}

export function shouldReadAccount({
  hasAnswer,
  age,
  previousPathname,
  pathname,
}: AccountReadState) {
  return (
    !hasAnswer ||
    age > ACCOUNT_MAX_AGE_MS ||
    changesAccount(previousPathname) ||
    changesAccount(pathname)
  );
}

/**
 * Who is taken to be here after a failed read. A dropped connection says nothing about the person,
 * so the one known so far stays; without one, a browser nobody signed in before has a visitor
 * (null), and in any other the question stays open (undefined).
 */
export function accountAfterFailure<Account>(
  known: Account | null | undefined,
  wasSignedInBefore: boolean,
) {
  if (known !== undefined) {
    return known;
  }
  return wasSignedInBefore ? undefined : null;
}
