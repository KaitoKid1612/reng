import { notFound } from "next/navigation";

import {
  jlptKanjiRadicalsMetadata,
  JlptKanjiRadicalsPage,
} from "@/components/kanji/jlpt-kanji-radicals-page";
import { kanjiRadicalPage, kanjiRadicalPages } from "@/lib/jlpt-list-pages";
import { isKanjiLevel, KANJI_LEVELS } from "@/lib/jlpt-kanji";

import type { Metadata } from "next";

interface RadicalPageProps {
  params: Promise<{ level: string; radical: string }>;
}

export const dynamicParams = false;

// Every radical page but the first, which is the level's radical list itself.
export function generateStaticParams() {
  return KANJI_LEVELS.flatMap((level) =>
    kanjiRadicalPages(level)
      .slice(1)
      .map((page) => ({ level, radical: page.id })),
  );
}

export async function generateMetadata({ params }: RadicalPageProps): Promise<Metadata> {
  const { level, radical } = await params;
  return isKanjiLevel(level) ? jlptKanjiRadicalsMetadata(level, radical) : {};
}

export default async function JlptKanjiRadicalPage({ params }: RadicalPageProps) {
  const { level, radical } = await params;
  if (!isKanjiLevel(level) || !kanjiRadicalPage(level, radical)) {
    notFound();
  }
  return <JlptKanjiRadicalsPage level={level} radicalId={radical} />;
}
