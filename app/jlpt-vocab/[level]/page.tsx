import { notFound } from "next/navigation";

import { jlptVocabMetadata, JlptVocabPage } from "@/components/vocab/jlpt-vocab-page";
import { vocabTopicPages } from "@/lib/jlpt-list-pages";
import { isVocabLevel, VOCAB_LEVELS } from "@/lib/jlpt-vocab";

import type { Metadata } from "next";

interface JlptVocabLevelPageProps {
  params: Promise<{ level: string }>;
}

export const dynamicParams = false;

export function generateStaticParams() {
  return VOCAB_LEVELS.map((level) => ({ level }));
}

export async function generateMetadata({ params }: JlptVocabLevelPageProps): Promise<Metadata> {
  const { level } = await params;
  return isVocabLevel(level) ? jlptVocabMetadata(level, vocabTopicPages(level)[0].id) : {};
}

// The level's list opens at its first topic; the other topics have their own pages.
export default async function JlptVocabLevelPage({ params }: JlptVocabLevelPageProps) {
  const { level } = await params;
  if (!isVocabLevel(level)) {
    notFound();
  }
  return <JlptVocabPage level={level} topicId={vocabTopicPages(level)[0].id} />;
}
