import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { gunzipSync } from "node:zlib";

import { format, resolveConfig } from "prettier";

import { KANJI_LEVELS } from "../lib/jlpt-kanji";
import { extractKanjiVgStrokes, parseKanjiStrokes } from "../lib/kanji-strokes";

// Writes content/kanji/strokes.json, the stroke order of every kanji in content/kanji/<level>.json,
// from a KanjiVG XML release (kanjivg-<date>.xml.gz from github.com/KanjiVG/kanjivg/releases).
// It reads the release file given and writes only that JSON file; it downloads nothing.
//   npm run kanji:strokes -- --source ~/Downloads/kanjivg-20260714.xml.gz
const OUTPUT = "content/kanji/strokes.json";

async function main() {
  const { values } = parseArgs({ options: { source: { type: "string" } } });
  if (!values.source) {
    throw new Error("Pass --source <path to kanjivg-YYYYMMDD.xml.gz>");
  }
  const release = /kanjivg-(\d{8})\.xml(?:\.gz)?$/u.exec(values.source)?.[1];
  if (!release) {
    throw new Error("The source file must keep its release name, kanjivg-YYYYMMDD.xml.gz");
  }
  const raw = await readFile(values.source);
  const xml = (values.source.endsWith(".gz") ? gunzipSync(raw) : raw).toString("utf8");
  const characters: string[] = [];
  for (const level of KANJI_LEVELS) {
    const data: { items: { kanji: string }[] } = JSON.parse(
      await readFile(`content/kanji/${level}.json`, "utf8"),
    );
    characters.push(...data.items.map((item) => item.kanji));
  }
  const file = parseKanjiStrokes({
    source: {
      name: "KanjiVG",
      release: `r${release}`,
      url: "https://kanjivg.tagaini.net",
      license: "CC BY-SA 3.0",
    },
    strokes: extractKanjiVgStrokes(xml, characters),
  });
  const outputPath = resolve(OUTPUT);
  const formatted = await format(JSON.stringify(file, null, 2), {
    ...(await resolveConfig(outputPath)),
    filepath: outputPath,
  });
  await writeFile(outputPath, formatted);
  console.log(`${OUTPUT}: ${characters.length} kanji from KanjiVG r${release}`);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
