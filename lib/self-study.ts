export interface SelfStudyTool {
  href: string;
  label: string;
  description: string;
  // A character that pictures the tool on its card, in the language it is written in.
  glyph: { text: string; lang: string };
}

export type SelfStudySubjectId = "japanese" | "chinese";

export interface SelfStudySubject {
  id: SelfStudySubjectId;
  name: string;
  summary: string;
  tools: readonly SelfStudyTool[];
}

// Free practice that needs no account, grouped by subject. Reng itself is not tied to a subject:
// a new subject adds an entry here and appears on /self-study and in its own sub-navigation.
export const SELF_STUDY_SUBJECTS: readonly SelfStudySubject[] = [
  {
    id: "japanese",
    name: "Tiếng Nhật",
    summary: "Từ chữ cái đầu tiên tới kanji và từ vựng thi JLPT.",
    tools: [
      {
        href: "/kana",
        label: "Bảng chữ cái",
        description: "Hiragana và Katakana đầy đủ; bấm từng chữ để nghe cách đọc.",
        glyph: { text: "あ", lang: "ja" },
      },
      {
        // "Luyện tập" names class practice sets, so the drill names its script instead.
        href: "/kana/practice",
        label: "Luyện kana",
        description: "Nhìn chữ, gõ cách đọc bằng romaji, luyện lại những chữ còn nhầm.",
        glyph: { text: "ア", lang: "ja" },
      },
      {
        href: "/jlpt-kanji/n5",
        label: "Kanji N5–N3",
        description: "Âm Hán Việt, mẹo nhớ và chữ đã ra đề; xếp theo chủ đề hoặc bộ thủ.",
        glyph: { text: "漢", lang: "ja" },
      },
      {
        href: "/jlpt-vocab/n4",
        label: "Từ vựng N4–N3",
        description: "Từ theo chủ đề, câu ví dụ kiểu đề; luyện như phần Từ vựng của đề.",
        glyph: { text: "語", lang: "ja" },
      },
      {
        href: "/grammar",
        label: "Tra ngữ pháp",
        description: "Tìm mẫu câu bằng tiếng Nhật hoặc nghĩa tiếng Việt, kèm ví dụ.",
        glyph: { text: "文", lang: "ja" },
      },
    ],
  },
  {
    id: "chinese",
    name: "Tiếng Trung",
    summary: "Từ pinyin, thanh điệu đầu tiên tới 300 từ HSK 1.",
    tools: [
      {
        href: "/pinyin",
        label: "Bảng pinyin",
        description: "Bốn thanh điệu và thanh nhẹ, thanh mẫu, vận mẫu, cách đặt dấu thanh.",
        glyph: { text: "ā", lang: "zh-Latn-pinyin" },
      },
      {
        href: "/pinyin/practice",
        label: "Luyện gõ pinyin",
        description: "Nhìn chữ Hán và nghĩa, gõ pinyin có dấu (gõ được số thanh: ni3 → nǐ).",
        glyph: { text: "你", lang: "zh-Hans" },
      },
      {
        href: "/hsk-vocab/1",
        label: "Từ vựng HSK 1",
        description: "Đủ 300 từ kèm pinyin, âm Hán Việt, câu ví dụ; luyện nghĩa và thanh điệu.",
        glyph: { text: "词", lang: "zh-Hans" },
      },
    ],
  },
];

export function getSelfStudySubject(subjectId: SelfStudySubjectId) {
  const subject = SELF_STUDY_SUBJECTS.find((item) => item.id === subjectId);
  if (!subject) {
    throw new Error(`Unknown self-study subject: ${subjectId}`);
  }
  return subject;
}

// Pages that belong to the self-study area, so the header can mark it on each of them.
export const SELF_STUDY_PATHS: readonly string[] = [
  "/self-study",
  "/lessons",
  ...SELF_STUDY_SUBJECTS.flatMap((subject) => subject.tools.map((tool) => tool.href)),
  // The other pages of the kanji tool, whose card links to the N5 list.
  "/jlpt-kanji/n4",
  "/jlpt-kanji/n3",
  "/jlpt-kanji/n5/radicals",
  "/jlpt-kanji/n4/radicals",
  "/jlpt-kanji/n3/radicals",
  "/jlpt-kanji/n5/practice",
  "/jlpt-kanji/n4/practice",
  "/jlpt-kanji/n3/practice",
  "/jlpt-kanji/han-viet",
  // The other pages of the vocabulary tool, whose card links to the N4 list.
  "/jlpt-vocab/n4/practice",
  "/jlpt-vocab/n3",
  "/jlpt-vocab/n3/practice",
];

// Areas whose every page is self-study, such as the JLPT lists' group pages
// (/jlpt-kanji/n4/groups/…), which are too many to name one by one.
export const SELF_STUDY_SECTIONS: readonly string[] = [
  "/jlpt-kanji/",
  "/jlpt-vocab/",
  "/hsk-vocab/",
];
