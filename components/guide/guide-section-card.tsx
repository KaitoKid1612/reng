import { ChevronDown, Info } from "lucide-react";

import type { LucideIcon } from "lucide-react";

/** One thing to do or to know: a few words to scan, then short lines. `**…**` marks a button name. */
export interface GuideTopic {
  title: string;
  text?: string;
  points?: readonly string[];
}

export interface GuideSection {
  id: string;
  title: string;
  Icon: LucideIcon;
  // Numbered only when the topics are done one after another.
  isSequence?: boolean;
  topics: readonly GuideTopic[];
  note?: string;
}

interface GuideTextProps {
  text: string;
}

/** Text with `**button names**` in bold, so the eye finds what to press. */
export function GuideText({ text }: GuideTextProps) {
  return text
    .split("**")
    .map((part, index) => (index % 2 === 1 ? <strong key={index}>{part}</strong> : part));
}

interface GuidePointsProps {
  points: readonly string[];
}

export function GuidePoints({ points }: GuidePointsProps) {
  return (
    <ul className="guide-points">
      {points.map((point) => (
        <li key={point}>
          <GuideText text={point} />
        </li>
      ))}
    </ul>
  );
}

interface GuideSectionCardProps {
  section: GuideSection;
}

export function GuideSectionCard({ section }: GuideSectionCardProps) {
  const { Icon, topics } = section;
  const List = section.isSequence ? "ol" : "ul";
  return (
    <details id={section.id} className="guide-section">
      <summary className="guide-section-head">
        <span className="guide-section-icon" aria-hidden="true">
          <Icon size={20} />
        </span>
        <h3>{section.title}</h3>
        <ChevronDown size={20} aria-hidden="true" className="guide-section-chevron" />
      </summary>
      <List className={section.isSequence ? "guide-topics guide-steps" : "guide-topics"}>
        {topics.map((topic) => (
          <li key={topic.title}>
            <h4>{topic.title}</h4>
            {topic.text && (
              <p>
                <GuideText text={topic.text} />
              </p>
            )}
            {topic.points && <GuidePoints points={topic.points} />}
          </li>
        ))}
      </List>
      {section.note && (
        <p className="guide-note">
          <Info size={16} aria-hidden="true" />
          <span>
            <GuideText text={section.note} />
          </span>
        </p>
      )}
    </details>
  );
}
