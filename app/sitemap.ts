import { HSK1_VOCAB_PAGES } from "@/lib/hsk-vocab-data";
import { KANJI_LEVELS } from "@/lib/jlpt-kanji";
import { kanjiGroupPages, kanjiRadicalPages, vocabTopicPages } from "@/lib/jlpt-list-pages";
import { VOCAB_LEVELS } from "@/lib/jlpt-vocab";
import { listPublicLessons } from "@/lib/lesson-repository";
import { PUBLIC_PAGES } from "@/lib/seo-routes";
import { absoluteUrl } from "@/lib/site";

import type { MetadataRoute } from "next";

// Public lessons change when teachers publish; an hourly refresh is enough for crawlers.
export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  // The JLPT and HSK lists' later groups; the first group of each list is the list's own page above.
  const listGroups = [
    ...KANJI_LEVELS.flatMap((level) => [
      ...kanjiGroupPages(level).slice(1),
      ...kanjiRadicalPages(level).slice(1),
    ]),
    ...VOCAB_LEVELS.flatMap((level) => vocabTopicPages(level).slice(1)),
    ...HSK1_VOCAB_PAGES.slice(1),
  ];
  const pages: MetadataRoute.Sitemap = [
    ...PUBLIC_PAGES.map((page) => ({
      url: absoluteUrl(page.path),
      changeFrequency: page.changeFrequency,
      priority: page.priority,
    })),
    ...listGroups.map((group) => ({
      url: absoluteUrl(group.href),
      changeFrequency: "monthly" as const,
      priority: 0.5,
    })),
  ];
  try {
    const lessons = await listPublicLessons();
    return [
      ...pages,
      ...lessons.map((lesson) => ({
        url: absoluteUrl(`/lessons/${lesson.lessonId}`),
        lastModified: lesson.publishedAt,
        changeFrequency: "monthly" as const,
        priority: 0.7,
      })),
    ];
  } catch {
    // A temporary database error must not hide the static pages from crawlers.
    return pages;
  }
}
