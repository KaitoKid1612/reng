import { notFound } from "next/navigation";

import { jlptKanjiMetadata, JlptKanjiPage } from "@/components/kanji/jlpt-kanji-page";
import { kanjiGroupPages } from "@/lib/jlpt-list-pages";
import { isKanjiLevel, KANJI_LEVELS } from "@/lib/jlpt-kanji";

import type { Metadata } from "next";

interface JlptKanjiLevelPageProps {
  params: Promise<{ level: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return KANJI_LEVELS.map((level) => ({ level }));
}

export async function generateMetadata({ params }: JlptKanjiLevelPageProps): Promise<Metadata> {
  const { level } = await params;
  return isKanjiLevel(level) ? jlptKanjiMetadata(level, kanjiGroupPages(level)[0].id) : {};
}

// The level's list opens at its first group; the other groups have their own pages.
export default async function JlptKanjiLevelPage({ params }: JlptKanjiLevelPageProps) {
  const { level } = await params;
  if (!isKanjiLevel(level)) {
    notFound();
  }
  return <JlptKanjiPage level={level} groupId={kanjiGroupPages(level)[0].id} />;
}
