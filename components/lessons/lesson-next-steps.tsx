import { Headphones, Layers, PenLine, Presentation } from "lucide-react";
import Link from "next/link";

import { buttonVariants } from "@/components/ui/button";
import { IconChip } from "@/components/ui/icon-chip";

import type { Tint } from "@/components/ui/icon-chip";
import type { LucideIcon } from "lucide-react";

interface LessonNextStepsProps {
  lessonId: string;
  versionId: string;
  hasVocab: boolean;
  /** Questions with a recording; 0 leaves the listening practice out. */
  listeningCount?: number;
  /** "Luyện kanji (4 từ)" or its Chinese counterpart; null without characters to practise. */
  characterLabel: string | null;
  back: { href: string; label: string };
}

interface NextStep {
  path: string;
  label: string;
  icon: LucideIcon;
  tint: Tint;
}

/** After reading a lesson: its slides and drills as tiles, then the way back. */
export function LessonNextSteps({
  lessonId,
  versionId,
  hasVocab,
  listeningCount = 0,
  characterLabel,
  back,
}: LessonNextStepsProps) {
  const steps: NextStep[] = [
    {
      path: `/lessons/${lessonId}/slide`,
      label: "Ôn lại bằng slide",
      icon: Presentation,
      tint: "indigo",
    },
  ];
  if (hasVocab) {
    steps.push({
      path: `/vocabulary/${lessonId}`,
      label: "Flashcard từ vựng",
      icon: Layers,
      tint: "bell",
    });
  }
  if (listeningCount > 0) {
    steps.push({
      path: `/listening/${lessonId}`,
      label: `Luyện nghe (${listeningCount} câu)`,
      icon: Headphones,
      tint: "leaf",
    });
  }
  if (characterLabel) {
    steps.push({ path: `/kanji/${lessonId}`, label: characterLabel, icon: PenLine, tint: "plum" });
  }
  return (
    <section className="lesson-next" aria-labelledby="lesson-next-title">
      <h2 id="lesson-next-title">Luyện tiếp bài này</h2>
      <ul className="tool-tiles">
        {steps.map((step) => (
          <li key={step.path}>
            <Link href={`${step.path}?version=${versionId}`} className="tool-tile">
              <IconChip icon={step.icon} tint={step.tint} />
              {step.label}
            </Link>
          </li>
        ))}
      </ul>
      <Link href={back.href} className={buttonVariants({ variant: "outline" })}>
        {back.label}
      </Link>
    </section>
  );
}
