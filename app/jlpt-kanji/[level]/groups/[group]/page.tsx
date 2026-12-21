import { notFound } from "next/navigation";

import { jlptKanjiMetadata, JlptKanjiPage } from "@/components/kanji/jlpt-kanji-page";
import { kanjiGroupPage, kanjiGroupPages } from "@/lib/jlpt-list-pages";
import { isKanjiLevel, KANJI_LEVELS } from "@/lib/jlpt-kanji";

import type { Metadata } from "next";

interface JlptKanjiGroupPageProps {
  params: Promise<{ level: string; group: string }>;
}

export const dynamicParams = false;

// Every group but the first, which is the level's own page.
export function generateStaticParams() {
  return KANJI_LEVELS.flatMap((level) =>
    kanjiGroupPages(level)
      .slice(1)
      .map((page) => ({ level, group: page.id })),
  );
}

export async function generateMetadata({ params }: JlptKanjiGroupPageProps): Promise<Metadata> {
  const { level, group } = await params;
  return isKanjiLevel(level) ? jlptKanjiMetadata(level, group) : {};
}

export default async function JlptKanjiGroupPage({ params }: JlptKanjiGroupPageProps) {
  const { level, group } = await params;
  if (!isKanjiLevel(level) || !kanjiGroupPage(level, group)) {
    notFound();
  }
  return <JlptKanjiPage level={level} groupId={group} />;
}
