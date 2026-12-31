import { notFound } from "next/navigation";

import { hskVocabMetadata, hskVocabPage, HskVocabPage } from "@/components/vocab/hsk-vocab-page";
import { HSK1_VOCAB_PAGES } from "@/lib/hsk-vocab-data";

import type { Metadata } from "next";

interface HskVocabLessonPageProps {
  params: Promise<{ lesson: string }>;
}

export const dynamicParams = false;

// Every lesson but the first, which is the list's own page.
export function generateStaticParams() {
  return HSK1_VOCAB_PAGES.slice(1).map((page) => ({ lesson: String(page.lesson) }));
}

export async function generateMetadata({ params }: HskVocabLessonPageProps): Promise<Metadata> {
  return hskVocabMetadata(Number((await params).lesson));
}

export default async function HskVocabLessonPage({ params }: HskVocabLessonPageProps) {
  const lesson = Number((await params).lesson);
  if (!hskVocabPage(lesson)) {
    notFound();
  }
  return <HskVocabPage lesson={lesson} />;
}
