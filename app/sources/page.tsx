import Link from "next/link";

import { audioManifest } from "@/lib/data";

import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Nguồn dữ liệu",
  description: "Nguồn và giấy phép của dữ liệu chữ, audio và học liệu dùng trên Reng.",
  alternates: { canonical: "/sources" },
};
export default function SourcesPage() {
  const count = Object.keys(audioManifest.assets).length;
  return (
    <article className="prose-page">
      <h1>Nguồn dữ liệu</h1>
      <h2>Bảng chữ cái</h2>
      <p>
        Hiragana và Katakana được biên soạn trong dự án, gồm âm cơ bản, âm đục, âm nửa đục và âm
        ghép. Mỗi hệ có 104 mục. Trang hiện chưa nhập dữ liệu từ JMdict hoặc KANJIDIC2.
      </p>
      <h2>Kanji N5, N4 và N3</h2>
      <p>
        Danh sách chữ, âm Hán Việt, nghĩa tiếng Việt, âm On/Kun, từ ví dụ và mẹo nhớ ở trang{" "}
        <Link href="/jlpt-kanji/n5">Kanji N5–N3</Link> do Reng biên soạn. JLPT không công bố danh
        sách kanji từ năm 2010, nên đây là các chữ thường dạy cho mỗi cấp. Thẻ &quot;Đã ra đề&quot;
        lấy từ phần chữ Hán của hai đề mẫu chính thức nêu ở mục Đề chính thức JLPT bên dưới.
      </p>
      {/* KanjiVG's CC BY-SA 3.0 asks for credit and a link to its site wherever the data is used. */}
      <p>
        Thứ tự nét, hoạt hình nét viết, chữ mẫu và cách chấm nét trong ô tập viết, cùng các bộ của
        trò Ghép chữ dùng dữ liệu{" "}
        <a href="https://kanjivg.tagaini.net" rel="noopener">
          KanjiVG
        </a>{" "}
        của Ulrich Apel và các cộng tác viên (bản r20260714), theo giấy phép{" "}
        <a href="https://creativecommons.org/licenses/by-sa/3.0/" rel="noopener">
          Creative Commons BY-SA 3.0
        </a>
        .
      </p>
      <p>
        Reng chỉ lấy đường nét, thứ tự nét và các bộ phận của các chữ N5–N3; phần dữ liệu trích ra
        (file <code>content/kanji/strokes.json</code> và <code>content/kanji/parts.json</code>) cũng
        theo giấy phép CC BY-SA 3.0.
      </p>
      <h2>Từ vựng N4 và N3</h2>
      <p>
        Danh sách từ, nghĩa, âm Hán Việt, câu ví dụ, phương án luyện và mẹo ở trang{" "}
        <Link href="/jlpt-vocab/n4">Từ vựng N4</Link> và{" "}
        <Link href="/jlpt-vocab/n3">Từ vựng N3</Link> do Reng biên soạn; câu ví dụ không chép từ
        sách hay đề. Thẻ &quot;Đã ra đề&quot; ghi những từ mà phần Từ vựng của hai đề mẫu chính thức
        N4 đã hỏi.
      </p>
      <h2>Chữ hiển thị</h2>
      <ul>
        <li>Tiếng Việt: Be Vietnam Pro.</li>
        <li>Tiếng Nhật: Noto Sans JP.</li>
        <li>Mẫu kana: Klee One.</li>
        <li>Bài tiếng Trung: font giản thể hoặc phồn thể có sẵn trên thiết bị.</li>
      </ul>
      <p>
        Giấy phép SIL Open Font License và thông tin tác giả:{" "}
        <a href="/fonts/be-vietnam-pro-LICENSE.txt">Be Vietnam Pro</a>,{" "}
        <a href="/fonts/noto-sans-jp-LICENSE.txt">Noto Sans JP</a>,{" "}
        <a href="/fonts/klee-one-LICENSE.txt">Klee One</a>.
      </p>
      <h2>Hình minh họa từ vựng</h2>
      <p>
        Icon cạnh từ vựng và hình ghép trong slide luyện tập là Fluent Emoji (kiểu Flat) của
        Microsoft, dùng theo <a href="/icons/vocab/LICENSE.txt">giấy phép MIT</a>. Hình không chứa
        chữ (hình ghép chỉ có số thứ tự); nghĩa tiếng Việt luôn hiển thị bên cạnh để không phụ thuộc
        vào hình.
      </p>
      <h2>Audio bảng chữ cái</h2>
      <p>
        {count
          ? `Bảng chữ cái có ${count} bản ghi âm; mỗi bản được nghe duyệt phát âm trước khi dùng với lớp thật.`
          : "Bảng chữ cái chưa có bản ghi âm riêng. Khi bạn bấm nghe, trang dùng giọng Nhật có sẵn trên thiết bị; một số thiết bị chưa có giọng Nhật."}
      </p>
      <p>
        Giọng trên thiết bị tùy hệ điều hành và trình duyệt. Khi không nghe được, bạn vẫn học bảng
        chữ và luyện romaji như thường.
      </p>
      <h2>Giọng đọc bài nghe</h2>
      {/* Unreal Speech's free plan asks for a link to unrealspeech.com wherever its audio is used. */}
      <p>
        Tạo bằng{" "}
        <a href="https://unrealspeech.com" rel="noopener">
          Unreal Speech
        </a>{" "}
        (giọng Sakura, Rina, Yuki, Haruto), dùng cho:
      </p>
      <ul>
        <li>
          Câu nghe Reng tự biên soạn: bộ đề nghe Minna no Nihongo 1–15, câu nghe N5 và N4 trong ngân
          hàng ôn và các đề thi thử Reng. Giáo viên nghe duyệt trước khi giao cho lớp.
        </li>
        <li>Phần nghe của đề chính thức JLPT bên dưới.</li>
      </ul>
      <h2>Đề chính thức JLPT</h2>
      <p>
        Các đề thi thử &quot;Đề chính thức JLPT N5/N4&quot; (tập 2012 và tập 2018) lấy câu hỏi, hình
        và lời nghe từ <span lang="ja">日本語能力試験 公式問題集</span> và{" "}
        <span lang="ja">公式問題集 第二集</span> đăng miễn phí trên trang chính thức của kỳ thi:{" "}
        <span lang="ja">
          出典　日本語能力試験公式ウェブサイト（
          <a href="https://www.jlpt.jp/samples/sampleindex.html" rel="noopener">
            https://www.jlpt.jp/
          </a>
          ）
        </span>
        . Reng dùng làm tài liệu dạy tiếng Nhật không thu phí theo{" "}
        <a href="https://www.jlpt.jp/policy.html" rel="noopener">
          chính sách của trang
        </a>
        .
      </p>
      <ul>
        <li>
          Bản ghi âm gốc có tác phẩm của bên thứ ba nên Reng không chép: giọng máy đọc lại nguyên
          văn lời nghe chính thức, và trang kết quả có link tới bản ghi âm gốc.
        </li>
        <li>Lời giải thích tiếng Việt do Reng biên soạn.</li>
        <li>Reng không dùng các bản &quot;đề thi tháng/năm&quot; chép lại lưu hành trên mạng.</li>
      </ul>
    </article>
  );
}
