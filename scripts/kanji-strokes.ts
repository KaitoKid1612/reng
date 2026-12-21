import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { gunzipSync } from "node:zlib";

import { format, resolveConfig } from "prettier";

import { KANJI_LEVELS } from "../lib/jlpt-kanji";
import { extractKanjiVgParts } from "../lib/kanji-parts";
import { extractKanjiVgStrokes } from "../lib/kanji-strokes";
import { parseKanjiParts, parseKanjiStrokes } from "../lib/kanji-vg-schema";

// Writes content/kanji/strokes.json, the stroke order of every kanji in content/kanji/<level>.json,
// and content/kanji/parts.json, the parts of those that split cleanly, from a KanjiVG XML release
// (kanjivg-<date>.xml.gz from github.com/KanjiVG/kanjivg/releases). It reads the release file
// given and writes only those two JSON files; it downloads nothing.
//   npm run kanji:strokes -- --source ~/Downloads/kanjivg-20260714.xml.gz
const OUTPUT = "content/kanji/strokes.json";
const PARTS_OUTPUT = "content/kanji/parts.json";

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
  const source = {
    name: "KanjiVG",
    release: `r${release}`,
    url: "https://kanjivg.tagaini.net",
    license: "CC BY-SA 3.0",
  } as const;
  const file = parseKanjiStrokes({ source, strokes: extractKanjiVgStrokes(xml, characters) });
  await writeJson(OUTPUT, file);
  console.log(`${OUTPUT}: ${characters.length} kanji from KanjiVG r${release}`);
  const parts = parseKanjiParts({ source, parts: extractKanjiVgParts(xml, characters) });
  await writeJson(PARTS_OUTPUT, parts);
  console.log(`${PARTS_OUTPUT}: ${Object.keys(parts.parts).length} kanji split into parts`);
}

async function writeJson(path: string, value: unknown) {
  const outputPath = resolve(path);
  const formatted = await format(JSON.stringify(value, null, 2), {
    ...(await resolveConfig(outputPath)),
    filepath: outputPath,
  });
  await writeFile(outputPath, formatted);
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
