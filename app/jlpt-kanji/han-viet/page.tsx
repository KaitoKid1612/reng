import Link from "next/link";

import { SubjectStudyNav } from "@/components/self-study/subject-study-nav";
import { buttonVariants } from "@/components/ui/button";
import { PageTabPanel, PageTabs } from "@/components/ui/page-tabs";
import { summarizeHanVietRules } from "@/lib/han-viet-rules";
import { kanjiCardPath } from "@/lib/jlpt-list-pages";
import { KANJI_LEVEL_DATA, PHONETIC_FAMILIES } from "@/lib/kanji-data";

import type { HanVietRuleSummary } from "@/lib/han-viet-rules";
import type { JlptKanji } from "@/lib/jlpt-kanji";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Đoán âm On của kanji từ âm Hán Việt",
  description:
    "Quy luật giữa âm Hán Việt và âm On cho người Việt học kanji N5, N4: âm cuối -c, -t, -p, -ng, -n và phụ âm đầu, kèm tỉ lệ đúng và ngoại lệ.",
  alternates: { canonical: "/jlpt-kanji/han-viet" },
};

const EXAMPLE_COUNT = 4;

const byKanji = new Map(
  [...KANJI_LEVEL_DATA.n5.items, ...KANJI_LEVEL_DATA.n4.items].map((item) => [item.kanji, item]),
);

function KanjiReading({ item }: { item: JlptKanji }) {
  return (
    <span className="han-viet-example">
      <Link
        href={kanjiCardPath(KANJI_LEVEL_DATA.n5.items.includes(item) ? "n5" : "n4", item)}
        lang="ja"
      >
        {item.kanji}
      </Link>{" "}
      <span className="han-viet-syllable">{item.hanViet}</span> →{" "}
      <span lang="ja">{item.on.join("・")}</span>
    </span>
  );
}

function RuleTable({ rows, caption }: { rows: HanVietRuleSummary[]; caption: string }) {
  return (
    <div className="han-viet-table-wrap">
      <table className="han-viet-table">
        <caption>{caption}</caption>
        <thead>
          <tr>
            <th scope="col">Hán Việt</th>
            <th scope="col">Âm On</th>
            <th scope="col">Ví dụ</th>
            <th scope="col">Đúng</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ rule, followers, exceptions }) => (
            <tr key={`${rule.part}-${rule.id}`}>
              <th scope="row">{rule.hanViet}</th>
              <td>
                <span lang="ja">{rule.on}</span>
              </td>
              <td>
                <ul className="han-viet-examples">
                  {followers.slice(0, EXAMPLE_COUNT).map((item) => (
                    <li key={item.kanji}>
                      <KanjiReading item={item} />
                    </li>
                  ))}
                </ul>
                {exceptions.length > 0 && (
                  <p className="han-viet-exceptions">
                    Ngoại lệ:{" "}
                    {exceptions.map((item, index) => (
                      <span key={item.kanji}>
                        {index > 0 && ", "}
                        <KanjiReading item={item} />
                      </span>
                    ))}
                  </p>
                )}
              </td>
              <td className="han-viet-rate">
                {followers.length}/{followers.length + exceptions.length}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

// A Vietnamese learner's shortcut: the Hán Việt reading predicts the start and the end of the
// on reading. The rates are counted on Reng's N5 and N4 kanji at build time.
export default function HanVietRulesPage() {
  const items = [...KANJI_LEVEL_DATA.n5.items, ...KANJI_LEVEL_DATA.n4.items];
  const summaries = summarizeHanVietRules(items).filter(
    (summary) => summary.followers.length + summary.exceptions.length > 0,
  );
  const endings = summaries.filter((summary) => summary.rule.part === "ending");
  const starts = summaries.filter((summary) => summary.rule.part === "start");
  return (
    <>
      <SubjectStudyNav subjectId="japanese" currentHref="/jlpt-kanji/n5" />
      <div className="page-heading">
        <div>
          <h1>Đoán âm On từ âm Hán Việt</h1>
          <p>Biết âm Hán Việt là đoán được đầu và đuôi của âm On.</p>
          <p className="small muted">Cột Đúng đếm trên {items.length} chữ N5 và N4.</p>
        </div>
        <Link href="/jlpt-kanji/n5" className={buttonVariants({ variant: "outline" })}>
          Về danh sách kanji
        </Link>
      </div>

      <PageTabs
        label="Quy luật Hán Việt"
        tabs={[
          { id: "am-cuoi", label: "1. Âm cuối" },
          { id: "phu-am-dau", label: "2. Phụ âm đầu" },
          { id: "ghep-chu", label: "3. Khi ghép hai chữ" },
          { id: "phan-am", label: "4. Chữ cùng phần âm" },
        ]}
      >
        <PageTabPanel id="am-cuoi">
          <section className="han-viet-section" aria-labelledby="endings">
            <h2 id="endings">1. Âm cuối: chắc nhất, học trước</h2>
            <ul className="text-points">
              <li>Nhìn chữ cái cuối của âm Hán Việt, bỏ dấu thanh.</li>
              <li>
                Quy luật này còn cho biết âm On có trường âm hay không, chỗ{" "}
                <span lang="ja">もんだい1</span> hay gài bẫy: <span lang="ja">せんしゅう</span> hay{" "}
                <span lang="ja">せんしゅ</span>.
              </li>
              <li>
                Vẫn có chữ phải nhớ riêng: 週 CHU có âm cuối là nguyên âm nhưng đọc{" "}
                <span lang="ja">しゅう</span>.
              </li>
            </ul>
            <RuleTable rows={endings} caption="Âm cuối Hán Việt → đuôi âm On" />
          </section>
        </PageTabPanel>

        <PageTabPanel id="phu-am-dau">
          <section className="han-viet-section" aria-labelledby="starts">
            <h2 id="starts">2. Phụ âm đầu: đoán hàng kana</h2>
            <ul className="text-points">
              <li>Phụ âm đầu cho biết âm On bắt đầu bằng hàng kana nào.</li>
              <li>
                Không đoán được âm đục hay trong: 学 HỌC là <span lang="ja">がく</span>, 高 CAO là{" "}
                <span lang="ja">こう</span>.
              </li>
              <li>Các phụ âm d, v, g, n, r không theo một hàng ổn định nên không có trong bảng.</li>
            </ul>
            <RuleTable rows={starts} caption="Phụ âm đầu Hán Việt → hàng kana đầu âm On" />
          </section>
        </PageTabPanel>

        <PageTabPanel id="ghep-chu">
          <section className="han-viet-section" aria-labelledby="joining">
            <h2 id="joining">3. Khi ghép hai chữ</h2>
            <ul className="han-viet-joining">
              <li>
                Đuôi <span lang="ja">つ</span>/<span lang="ja">ち</span> (âm cuối -t, -p) trước âm
                k, s, t, h thường thành <span lang="ja">っ</span>, và h thành p:{" "}
                <span lang="ja">一回 いっかい</span>, <span lang="ja">一歩 いっぽ</span>,{" "}
                <span lang="ja">出発 しゅっぱつ</span>, <span lang="ja">八百 はっぴゃく</span>.
              </li>
              <li>
                Đuôi <span lang="ja">く</span> (âm cuối -c) chỉ hay thành <span lang="ja">っ</span>{" "}
                trước âm k: <span lang="ja">学校 がっこう</span>,{" "}
                <span lang="ja">六百 ろっぴゃく</span>; còn <span lang="ja">学生</span> vẫn là{" "}
                <span lang="ja">がくせい</span>.
              </li>
              <li>
                Sau <span lang="ja">ん</span> (âm cuối -n, -m), âm h hay thành b hoặc p, âm s có khi
                thành z: <span lang="ja">三百 さんびゃく</span>,{" "}
                <span lang="ja">三千 さんぜん</span>.
              </li>
            </ul>
            <p>
              Quy luật có ngoại lệ. Gặp từ mới, đoán trước rồi đối chiếu cách đọc thật; chữ nào lệch
              thì nhớ kỹ chữ đó.
            </p>
          </section>
        </PageTabPanel>

        <PageTabPanel id="phan-am">
          <section className="han-viet-section" aria-labelledby="cung-phan-am">
            <h2 id="cung-phan-am">4. Chữ cùng phần âm</h2>
            <ul className="text-points">
              <li>
                Chữ có chung phần chỉ âm thường đọc giống nhau: thuộc một chữ là đoán được chữ kia.
              </li>
              <li>Mỗi nhóm dưới đây gồm các chữ N5, N4 có chung âm On.</li>
              <li>
                Bộ chỉ nghĩa xem ở trang <Link href="/jlpt-kanji/n5/radicals">Kanji theo bộ</Link>.
              </li>
            </ul>
            <ul className="phonetic-families">
              {PHONETIC_FAMILIES.map((family) => (
                <li key={family.component}>
                  <p className="phonetic-family-head">
                    <span lang="ja" className="phonetic-family-component">
                      {family.component}
                    </span>{" "}
                    cùng đọc <strong lang="ja">{family.reading}</strong>
                  </p>
                  <p className="phonetic-family-members">
                    {family.members.map((member, index) => {
                      const item = byKanji.get(member);
                      return (
                        <span key={member}>
                          {index > 0 && " · "}
                          {item ? <KanjiReading item={item} /> : member}
                        </span>
                      );
                    })}
                  </p>
                  <p className="small muted">
                    <span lang="ja">{family.note}</span>
                  </p>
                </li>
              ))}
            </ul>
          </section>
        </PageTabPanel>
      </PageTabs>
    </>
  );
}
