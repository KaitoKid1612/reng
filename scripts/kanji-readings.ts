import { writeFile } from "node:fs/promises";

import { format, resolveConfig } from "prettier";

import { buildReadingTable } from "../lib/grading/kanji-reading-table";

// Writes content/kanji/readings.json, the readings a kana answer to a kanji answer is checked
// against, from the kanji lists and the vocabulary in content/. Rerun after changing either:
//   npm run kanji:readings
const OUTPUT = "content/kanji/readings.json";

async function main() {
  const table = await buildReadingTable();
  const options = (await resolveConfig(OUTPUT)) ?? {};
  await writeFile(
    OUTPUT,
    await format(JSON.stringify(table), { ...options, filepath: OUTPUT }),
    "utf8",
  );
  console.log(
    `Wrote ${OUTPUT}: ${Object.keys(table.kanji).length} kanji, ${Object.keys(table.words).length} words.`,
  );
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : error);
  process.exitCode = 1;
});
