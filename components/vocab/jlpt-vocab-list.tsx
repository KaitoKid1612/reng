import Link from "next/link";

import { JapaneseText } from "@/components/lessons/japanese-text";
import { VocabPicture } from "@/components/lessons/vocab-picture";
import { GroupSwitcher } from "@/components/self-study/group-switcher";
import { PagedList } from "@/components/ui/paged-list";
import { VocabViewSwitch } from "@/components/vocab/vocab-view-switch";
import { legacyAnchorsOf, vocabTopicPages } from "@/lib/jlpt-list-pages";
import { VOCAB_POS_LABELS } from "@/lib/jlpt-vocab";
import { vocabIconPath } from "@/lib/vocab-icons";

import type { JlptVocab, VocabLevel } from "@/lib/jlpt-vocab";

const WORDS_PER_PAGE = 8;

interface JlptVocabListProps {
  level: VocabLevel;
  topicId: string;
  practiceHref: string;
}

interface ExampleProps {
  sentence: string;
}

interface VocabRowProps {
  item: JlptVocab;
}

// The example with the word marked, as a learner would underline it in a textbook.
function Example({ sentence }: ExampleProps) {
  const parts = sentence.split(/\[\[(.+?)\]\]/u);
  return (
    <p className="vocab-example-ja" lang="ja">
      {parts.map((part, index) =>
        index % 2 ? (
          <strong className="vocab-target" key={index}>
            {part}
          </strong>
        ) : (
          part
        ),
      )}
    </p>
  );
}

// One word in three layers: what it is (word, reading, meaning, tags), how the exam uses it (the
// example in its own box), then the notes, labelled and quieter, for a second read.
function VocabRow({ item }: VocabRowProps) {
  return (
    <>
      <div className="vocab-head">
        {item.icon && <VocabPicture src={vocabIconPath(item.icon)} size={40} />}
        <span className="vocab-word" lang="ja">
          {item.word}
        </span>
        {item.word !== item.reading && (
          <span className="vocab-reading" lang="ja">
            {item.reading}
          </span>
        )}
        {item.paper && <span className="kanji-paper-badge">Đã ra đề {item.paper.join(", ")}</span>}
      </div>
      <p className="vocab-meaning">{item.meaning}</p>
      <p className="vocab-tags">
        <span className="vocab-tag">{VOCAB_POS_LABELS[item.pos]}</span>
        {item.hanViet && <span className="vocab-tag">Hán Việt: {item.hanViet}</span>}
      </p>
      <div className="vocab-example">
        <Example sentence={item.example.ja} />
        <p className="vocab-example-vi">{item.example.vi}</p>
      </div>
      {(item.similar || item.tip) && (
        <dl className="vocab-notes">
          {item.similar && (
            <div>
              <dt>Gần nghĩa</dt>
              <dd lang="ja">{item.similar}</dd>
            </div>
          )}
          {item.tip && (
            <div>
              <dt>Mẹo</dt>
              <dd>
                <JapaneseText text={item.tip} />
              </dd>
            </div>
          )}
        </dl>
      )}
    </>
  );
}

// One topic of a level's words, with the chips to the other topics and a link to practise it.
export function JlptVocabList({ level, topicId, practiceHref }: JlptVocabListProps) {
  const pages = vocabTopicPages(level);
  const group = pages.find((page) => page.id === topicId) ?? pages[0];
  return (
    <VocabViewSwitch>
      <GroupSwitcher
        label="Chủ đề"
        unit="từ"
        groupWord="Chủ đề"
        groups={pages.map((page) => ({
          id: page.id,
          title: page.title,
          count: page.items.length,
          href: page.href,
        }))}
        activeId={group.id}
        legacyTargets={
          group === pages[0] ? legacyAnchorsOf(pages, (item) => `vocab-${item.reading}`) : undefined
        }
      >
        <section className="kanji-group" id={group.id} aria-labelledby={`${group.id}-title`}>
          <div className="kanji-group-head">
            <h2 id={`${group.id}-title`}>{group.title}</h2>
            <span className="kanji-count">{group.items.length} từ</span>
            <Link href={`${practiceHref}?group=${group.id}`} className="kanji-group-practice">
              Luyện chủ đề này
            </Link>
          </div>
          <PagedList
            className="vocab-list"
            pageSize={WORDS_PER_PAGE}
            unit="từ"
            searchLabel="Tìm từ trong chủ đề"
            items={group.items.map((item) => ({
              key: `${item.word}|${item.reading}`,
              text: `${item.word} ${item.reading} ${item.meaning} ${item.hanViet ?? ""}`,
              id: `vocab-${item.reading}`,
              className: "vocab-entry",
              content: <VocabRow item={item} />,
            }))}
          />
        </section>
      </GroupSwitcher>
    </VocabViewSwitch>
  );
}
