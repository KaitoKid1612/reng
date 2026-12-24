import { NextResponse } from "next/server";

import { listDailyKanji } from "@/lib/server/daily-kanji";
import { toStudyDay } from "@/lib/study-days";

export const dynamic = "force-dynamic";

// The same for everyone, so the CDN answers most visits; a few minutes keep the change at midnight
// (Vietnam time) close to midnight.
const CACHE = "public, max-age=300, s-maxage=300, stale-while-revalidate=600";

export function GET() {
  const day = toStudyDay(new Date());
  return NextResponse.json(
    { day, characters: listDailyKanji(day) },
    { headers: { "Cache-Control": CACHE } },
  );
}
