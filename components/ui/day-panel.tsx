import type { ReactNode } from "react";

interface DayPanelProps {
  // The id of the title, which names the panel.
  titleId: string;
  title: string;
  headingLevel?: "h1" | "h2" | "h3";
  // The study stamp for a day that earned it, or an icon.
  picture: ReactNode;
  text: ReactNode;
  // Buttons to go on with.
  actions: ReactNode;
}

/** In place of an empty list: a picture, what the emptiness means and what to do next. */
export function DayPanel({
  titleId,
  title,
  headingLevel: Heading = "h2",
  picture,
  text,
  actions,
}: DayPanelProps) {
  return (
    <section className="day-done" aria-labelledby={titleId}>
      {picture}
      <div>
        <Heading id={titleId}>{title}</Heading>
        <p>{text}</p>
        <div className="button-row">{actions}</div>
      </div>
    </section>
  );
}
