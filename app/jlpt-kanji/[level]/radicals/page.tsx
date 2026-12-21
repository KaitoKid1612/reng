import { notFound } from "next/navigation";

import {
  jlptKanjiRadicalsMetadata,
  JlptKanjiRadicalsPage,
} from "@/components/kanji/jlpt-kanji-radicals-page";
import { kanjiRadicalPages } from "@/lib/jlpt-list-pages";
import { isKanjiLevel, KANJI_LEVELS } from "@/lib/jlpt-kanji";

import type { Metadata } from "next";

interface RadicalsPageProps {
  params: Promise<{ level: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return KANJI_LEVELS.map((level) => ({ level }));
}

export async function generateMetadata({ params }: RadicalsPageProps): Promise<Metadata> {
  const { level } = await params;
  return isKanjiLevel(level)
    ? jlptKanjiRadicalsMetadata(level, kanjiRadicalPages(level)[0].id)
    : {};
}

// The level's radical list opens at its first radical; the others have their own pages.
export default async function JlptKanjiRadicalsLevelPage({ params }: RadicalsPageProps) {
  const { level } = await params;
  if (!isKanjiLevel(level)) {
    notFound();
  }
  return <JlptKanjiRadicalsPage level={level} radicalId={kanjiRadicalPages(level)[0].id} />;
}
