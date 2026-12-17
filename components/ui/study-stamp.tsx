// A flower of seven petals around a spiral: the mark teachers in Japan draw in red on good work.
const PETALS =
  "M19.9 8.0A7.6 7.6 0 1 1 34.0 10.8A7.6 7.6 0 1 1 40.5 23.6A7.6 7.6 0 1 1 34.6 36.6A7.6 7.6 0 1 1 20.7 40.2A7.6 7.6 0 1 1 9.3 31.5A7.6 7.6 0 1 1 9.0 17.2A7.6 7.6 0 1 1 19.7 7.1";
const SPIRAL =
  "M25.1 24.5Q24.7 25.7 23.9 26.0Q23.0 26.3 22.1 25.7Q21.1 25.2 20.8 23.9Q20.5 22.6 21.4 21.3Q22.3 20.0 24.2 19.7Q26.0 19.4 27.6 20.7Q29.3 21.9 29.6 24.2Q29.8 26.4 28.2 28.4Q26.6 30.3 23.8 30.6Q21.0 30.9 18.7 29.0Q16.3 27.0 16.1 23.8Q15.8 20.6 18.1 18.0Q20.4 15.3 24.2 15.1Q28.0 14.8 31.0 17.4Q34.0 20.0 34.3 24.2Q34.6 28.4 31.6 31.7Q28.6 35.0 23.8 35.3";

interface StudyStampProps {
  className?: string;
}

/** Reng's reward: one for every day studied and one on a passed result. The text beside it says so. */
export function StudyStamp({ className }: StudyStampProps) {
  return (
    <svg
      viewBox="0 0 48 48"
      className={className ? `study-stamp ${className}` : "study-stamp"}
      aria-hidden="true"
      focusable="false"
    >
      <path d={PETALS} />
      <path d={SPIRAL} />
    </svg>
  );
}
