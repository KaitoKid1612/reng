import { notFound } from "next/navigation";

import { jlptVocabMetadata, JlptVocabPage } from "@/components/vocab/jlpt-vocab-page";
import { vocabTopicPage, vocabTopicPages } from "@/lib/jlpt-list-pages";
import { isVocabLevel, VOCAB_LEVELS } from "@/lib/jlpt-vocab";

import type { Metadata } from "next";

interface JlptVocabTopicPageProps {
  params: Promise<{ level: string; topic: string }>;
}

export const dynamicParams = false;

// Every topic but the first, which is the level's own page.
export function generateStaticParams() {
  return VOCAB_LEVELS.flatMap((level) =>
    vocabTopicPages(level)
      .slice(1)
      .map((page) => ({ level, topic: page.id })),
  );
}

export async function generateMetadata({ params }: JlptVocabTopicPageProps): Promise<Metadata> {
  const { level, topic } = await params;
  return isVocabLevel(level) ? jlptVocabMetadata(level, topic) : {};
}

export default async function JlptVocabTopicPage({ params }: JlptVocabTopicPageProps) {
  const { level, topic } = await params;
  if (!isVocabLevel(level) || !vocabTopicPage(level, topic)) {
    notFound();
  }
  return <JlptVocabPage level={level} topicId={topic} />;
}
