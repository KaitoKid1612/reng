import { StudyStamp } from "@/components/ui/study-stamp";

// Three small pictures of one lesson on the guest home page: read before, watch during, practise
// after. Bars stand for text, so no subject shows; every colour is a token and follows the theme.

/** Before the lesson: a slide to read and a flashcard to turn. */
export function ReadingScene() {
  return (
    <svg viewBox="0 0 320 180" aria-hidden="true" focusable="false">
      <rect width="320" height="180" fill="var(--primary-soft)" />
      <rect x="34" y="28" width="188" height="122" rx="10" fill="var(--surface)" />
      <rect x="50" y="46" width="86" height="11" rx="5.5" fill="var(--primary)" />
      <rect x="50" y="72" width="74" height="7" rx="3.5" fill="var(--grid)" />
      <rect x="50" y="88" width="62" height="7" rx="3.5" fill="var(--grid)" />
      <rect x="50" y="104" width="70" height="7" rx="3.5" fill="var(--grid)" />
      <rect x="140" y="68" width="66" height="50" rx="8" fill="var(--tint-bell)" />
      <circle cx="188" cy="83" r="7" fill="var(--brand-bell)" />
      <path
        d="M140 108l19-20 14 14 9-8 24 18a8 8 0 0 1-8 6h-50a8 8 0 0 1-8-8z"
        fill="var(--correct)"
      />
      <circle cx="116" cy="135" r="3" fill="var(--primary)" />
      <circle cx="128" cy="135" r="3" fill="var(--grid)" />
      <circle cx="140" cy="135" r="3" fill="var(--grid)" />
      <g transform="rotate(7 246 116)">
        <rect
          x="204"
          y="72"
          width="84"
          height="88"
          rx="12"
          fill="var(--surface)"
          stroke="var(--primary-soft)"
          strokeWidth="4"
        />
        <text
          x="246"
          y="131"
          textAnchor="middle"
          fontSize="42"
          fontWeight="700"
          fill="var(--primary)"
        >
          ?
        </text>
      </g>
    </svg>
  );
}

const PARTICIPANTS = [
  { y: 32, tile: "var(--tint-plum)", person: "var(--tint-plum-ink)" },
  { y: 72, tile: "var(--tint-leaf)", person: "var(--tint-leaf-ink)" },
  { y: 112, tile: "var(--tint-bell)", person: "var(--tint-bell-ink)" },
] as const;

/** During the lesson: the teacher's slide on a shared screen, the class beside it. */
export function MeetingScene() {
  return (
    <svg viewBox="0 0 320 180" aria-hidden="true" focusable="false">
      <rect width="320" height="180" fill="var(--tint-bell)" />
      <rect x="44" y="22" width="232" height="134" rx="12" fill="var(--feature)" />
      <rect x="54" y="32" width="156" height="114" rx="6" fill="var(--surface)" />
      <rect x="70" y="50" width="78" height="11" rx="5.5" fill="var(--primary)" />
      <rect x="70" y="76" width="118" height="7" rx="3.5" fill="var(--grid)" />
      <rect x="70" y="92" width="96" height="16" rx="4" fill="var(--brand-bell)" opacity="0.45" />
      <rect x="74" y="97" width="86" height="7" rx="3.5" fill="var(--foreground)" opacity="0.6" />
      <rect x="70" y="117" width="104" height="7" rx="3.5" fill="var(--grid)" />
      {PARTICIPANTS.map(({ y, tile, person }) => (
        <g key={y}>
          <rect x="218" y={y} width="48" height="34" rx="6" fill={tile} />
          <circle cx="242" cy={y + 13} r="6" fill={person} />
          <path d={`M230 ${y + 34}a12 11 0 0 1 24 0z`} fill={person} />
        </g>
      ))}
      <path
        d="M160 102l0 25 6-6 5 11 6-3-5-10 9-1z"
        fill="var(--foreground)"
        stroke="var(--surface)"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <rect x="24" y="156" width="272" height="10" rx="5" fill="var(--muted)" opacity="0.5" />
    </svg>
  );
}

const OPTION_TOPS = [74, 100, 126, 152] as const;
const RIGHT_OPTION = 1;

/** After the lesson: a phone with a marked question, the score and the teacher's stamp. */
export function PractiseScene() {
  return (
    <div className="practise-scene" aria-hidden="true">
      <svg viewBox="0 0 320 180" focusable="false">
        <rect width="320" height="180" fill="var(--tint-leaf)" />
        <rect x="104" y="18" width="112" height="190" rx="16" fill="var(--surface)" />
        <rect x="120" y="36" width="58" height="9" rx="4.5" fill="var(--primary)" />
        <rect x="120" y="54" width="80" height="6" rx="3" fill="var(--grid)" />
        {OPTION_TOPS.map((top, index) => (
          <g key={top}>
            <rect
              x="120"
              y={top}
              width="80"
              height="20"
              rx="6"
              fill={index === RIGHT_OPTION ? "var(--tint-leaf)" : "var(--surface)"}
              stroke={index === RIGHT_OPTION ? "var(--correct)" : "var(--grid)"}
              strokeWidth="1.5"
            />
            <rect
              x="128"
              y={top + 7.5}
              width={index % 2 ? 38 : 48}
              height="5"
              rx="2.5"
              fill={index === RIGHT_OPTION ? "var(--correct)" : "var(--grid)"}
            />
          </g>
        ))}
        <path
          d="M183 110l4 4 7-8"
          fill="none"
          stroke="var(--correct)"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="28" y="66" width="62" height="42" rx="12" fill="var(--surface)" />
        <text
          x="59"
          y="94"
          textAnchor="middle"
          fontSize="19"
          fontWeight="700"
          fill="var(--primary)"
        >
          9/10
        </text>
      </svg>
      <StudyStamp />
    </div>
  );
}
