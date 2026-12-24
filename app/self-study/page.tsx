import "@fontsource/klee-one/400.css";

import { BookOpen } from "lucide-react";
import Link from "next/link";

import { KanjiCorner } from "@/components/self-study/kanji-corner";
import { buttonVariants } from "@/components/ui/button";
import { IconChip } from "@/components/ui/icon-chip";
import { SELF_STUDY_SUBJECTS } from "@/lib/self-study";

import type { SelfStudySubjectId } from "@/lib/self-study";
import type { Metadata } from "next";
import type { ComponentType } from "react";

const DESCRIPTION =
  "Bài học công khai và công cụ luyện tập theo từng môn trên Reng, dùng miễn phí và chưa cần tài khoản.";

export const metadata: Metadata = {
  title: "Tự học miễn phí",
  description: DESCRIPTION,
  alternates: { canonical: "/self-study" },
  openGraph: { title: "Tự học miễn phí trên Reng", description: DESCRIPTION, url: "/self-study" },
};

// What a subject offers beyond its tools; a subject without any simply has no entry.
const SUBJECT_CORNERS: Partial<Record<SelfStudySubjectId, ComponentType>> = {
  japanese: KanjiCorner,
};

export default function SelfStudyPage() {
  return (
    <>
      <div className="page-heading">
        <div>
          <h1>Tự học miễn phí</h1>
          <p>
            Chọn một công cụ rồi học luôn, chưa cần tài khoản. Bài của lớp bạn nằm ở{" "}
            <Link href="/classes">Lớp của tôi</Link>.
          </p>
        </div>
        <Link href="/join-class" className={buttonVariants({ variant: "outline" })}>
          Vào lớp bằng mã
        </Link>
      </div>
      {SELF_STUDY_SUBJECTS.map((subject) => {
        const Corner = SUBJECT_CORNERS[subject.id];
        return (
          <section
            key={subject.id}
            className="study-subject"
            aria-labelledby={`subject-${subject.id}`}
          >
            <h2 id={`subject-${subject.id}`}>{subject.name}</h2>
            <p>{subject.summary}</p>
            <ul className="link-cards tool-cards">
              {subject.tools.map((tool, index) => {
                const descriptionId = `${subject.id}-tool-${index}`;
                return (
                  <li key={tool.href}>
                    {/* The link is the tool's name; its click area covers the whole card. */}
                    <div className="link-card">
                      <span
                        className="tool-glyph writing-square"
                        lang={tool.glyph.lang}
                        aria-hidden="true"
                      >
                        {tool.glyph.text}
                      </span>
                      <Link
                        href={tool.href}
                        className="link-card-title"
                        aria-describedby={descriptionId}
                      >
                        {tool.label}
                      </Link>
                      <span id={descriptionId} className="small muted">
                        {tool.description}
                      </span>
                      {index === 0 && <span className="tool-start">Bắt đầu ở đây</span>}
                    </div>
                  </li>
                );
              })}
            </ul>
            {Corner && <Corner />}
          </section>
        );
      })}
      <section className="study-subject study-lessons" aria-labelledby="public-lessons-title">
        <IconChip icon={BookOpen} tint="leaf" />
        <div>
          <h2 id="public-lessons-title">Bài học công khai</h2>
          <p>
            Đọc bài, xem slide, lật flashcard từ vựng và luyện nghe ở các bài giáo viên đã công khai
            trên Reng.
          </p>
        </div>
        <Link href="/lessons" className={buttonVariants({ variant: "outline" })}>
          Xem bài học công khai
        </Link>
      </section>
    </>
  );
}
