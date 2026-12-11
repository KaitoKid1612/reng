import { readdir, rm } from "node:fs/promises";

// Vercel build step: when production plays lesson audio from Supabase Storage
// (NEXT_PUBLIC_LESSON_AUDIO_BASE_URL is an https URL), the MP3s in public/audio/lessons are left
// out of the deployment, so each deployment stays small. Without that variable, or outside Vercel,
// nothing is removed and the web keeps serving the files itself.
//
// Before removing them, every local MP3 must already be in the bucket: a push made before
// `npm run audio:upload -- --commit` would otherwise deploy lessons whose audio answers 404.
const FOLDER = "public/audio/lessons";
const CONCURRENCY = 24;
const TIMEOUT_MS = 10_000;
// A network error, a timeout, 429 or 5xx is tried again before the build gives up on the bucket;
// only a 400 or 404 means the file is not there.
const ATTEMPTS = 4;

const base = (process.env.NEXT_PUBLIC_LESSON_AUDIO_BASE_URL ?? "").replace(/\/$/, "");

const sleep = (milliseconds) => new Promise((resolve) => setTimeout(resolve, milliseconds));

async function isHosted(name) {
  let lastError;
  for (let attempt = 1; attempt <= ATTEMPTS; attempt += 1) {
    try {
      const response = await fetch(`${base}/${name}`, {
        method: "HEAD",
        signal: AbortSignal.timeout(TIMEOUT_MS),
      });
      if (response.ok) {
        return true;
      }
      if (response.status === 400 || response.status === 404) {
        return false;
      }
      lastError = new Error(`${name}: the bucket answered ${response.status}`);
    } catch (error) {
      lastError = error;
    }
    if (attempt < ATTEMPTS) {
      await sleep(500 * 2 ** (attempt - 1));
    }
  }
  throw lastError;
}

async function findMissing(names) {
  const missing = [];
  let next = 0;
  async function worker() {
    while (next < names.length) {
      const name = names[next];
      next += 1;
      if (!(await isHosted(name))) {
        missing.push(name);
      }
    }
  }
  await Promise.all(Array.from({ length: CONCURRENCY }, worker));
  return missing.sort();
}

if (process.env.VERCEL && base.startsWith("https://")) {
  const names = (await readdir(FOLDER)).filter((name) => /^[a-f0-9]{32}\.mp3$/.test(name));
  const missing = await findMissing(names);
  if (missing.length) {
    console.error(
      `${missing.length} of ${names.length} lesson MP3s are not in the bucket yet ` +
        `(${missing.slice(0, 5).join(", ")}${missing.length > 5 ? ", …" : ""}). ` +
        "Run `npm run audio:upload -- --commit` with the production keys, then redeploy.",
    );
    process.exit(1);
  }
  await rm(FOLDER, { recursive: true, force: true });
  console.log(
    `All ${names.length} lesson MP3s are served from ${base}; ${FOLDER} left out of the build.`,
  );
} else {
  console.log("Lesson audio ships in public/audio/lessons.");
}
