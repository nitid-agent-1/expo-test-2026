#!/usr/bin/env node
// Draft transcripts and synthetic narration for Ghanaian languages with Khaya AI
// (https://docs.khaya.ai). Translation and text-to-speech each cost 1 credit per
// character; the free Developer plan allows 10 requests a minute.
//
// Usage:
//   node scripts/khaya.mjs translate <lang> [lang...]
//       Fill in transcript lines that are missing (or stale) in
//       narration/translations/<lang>.json by translating the English. Saved as
//       drafts ("draft": true, "by": "khaya"). Existing current lines are kept.
//   Both commands take --keys <prefix,...> to limit them to some lines, e.g.
//   --keys familyPlanning.,home.familyPlanning (a prefix ending in "." matches
//   every key under it).
//
//   node scripts/khaya.mjs tts [--voice female|male_low|male_high] [--all] <lang> [lang...]
//       Voice transcript lines whose clip is missing, stale or a placeholder, as
//       assets/narration/<lang>/<key>.<fingerprint>.mp3. The clips are listed in
//       narration/placeholders.json, since they are synthetic stand-ins for
//       recordings. --all re-voices every line.
//
// Needs a Khaya API key in KHAYA_API_KEY (or injected by a proxy).

import { readFileSync, renameSync, unlinkSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import {
  AUDIO_DIR,
  clipName,
  generate,
  isWritten,
  loadCopy,
  loadPlaceholders,
  loadTranslations,
  savePlaceholders,
  scan,
} from './narration.mjs';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const TRANSLATIONS_DIR = join(root, 'narration/translations');
const API = process.env.KHAYA_API_URL ?? 'https://api.khaya.ai';
const KEY = process.env.KHAYA_API_KEY ?? 'proxy-injected';
// The free plan allows 10 requests a minute; leave a little headroom.
const MIN_GAP_MS = Number(process.env.KHAYA_MIN_GAP_MS ?? 6500);

let lastCall = 0;
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function call(path, body, accept) {
  for (let attempt = 1; ; attempt++) {
    const wait = lastCall + MIN_GAP_MS - Date.now();
    if (wait > 0) await sleep(wait);
    lastCall = Date.now();
    const res = await fetch(`${API}${path}`, {
      method: 'POST',
      headers: { Authorization: `Bearer ${KEY}`, 'Content-Type': 'application/json', Accept: accept },
      body: JSON.stringify(body),
    });
    if (res.ok) return { res, credits: Number(res.headers.get('x-estimated-credit-cost') ?? 0) };
    const text = await res.text();
    if (res.status === 429 && attempt < 12) {
      // Khaya also limits requests per hour (not in its docs); the wait it asks for is in
      // retry_after_seconds, at the top level or under "detail".
      let retry = 30;
      try {
        const body = JSON.parse(text);
        retry = body.retry_after_seconds ?? body.detail?.retry_after_seconds ?? retry;
      } catch {}
      console.warn(`rate limited; waiting ${retry}s`);
      await sleep(retry * 1000);
      continue;
    }
    if (res.status >= 500 && attempt < 4) {
      await sleep(3000 * attempt);
      continue;
    }
    throw new Error(`Khaya ${path} ${res.status}: ${text.slice(0, 300)}`);
  }
}

function parseArgs(argv) {
  const flags = { all: false, voice: 'female', keys: null };
  const langs = [];
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === '--all') flags.all = true;
    else if (argv[i] === '--voice') flags.voice = argv[++i];
    else if (argv[i] === '--keys') flags.keys = argv[++i].split(',').filter(Boolean);
    else langs.push(argv[i]);
  }
  return { flags, langs };
}

/** Narrated copy, optionally limited to keys matching --keys prefixes. */
function selectedCopy(keys) {
  const copy = loadCopy();
  if (!keys) return copy;
  return copy.filter((c) => keys.some((k) => (k.endsWith('.') ? c.key.startsWith(k) : c.key === k)));
}

async function translate(langs, { keys }) {
  const all = loadCopy();
  const copy = selectedCopy(keys);
  let credits = 0;
  for (const lang of langs) {
    if (!isWritten(lang)) throw new Error(`${lang} is marked "written": false, so it has no transcript to translate.`);
    const file = join(TRANSLATIONS_DIR, `${lang}.json`);
    const table = existsSync(file) ? JSON.parse(readFileSync(file, 'utf8')) : {};
    const current = loadTranslations(lang, copy);
    const todo = copy.filter((c) => current.get(c.key).state !== 'ok');
    console.log(`${lang}: translating ${todo.length} line(s)`);
    for (const c of todo) {
      // Keep poem line breaks by translating line by line.
      const parts = [];
      for (const line of c.text.split('\n')) {
        const { res, credits: cost } = await call('/translate/v1/translate', { in: line, lang: `eng-${lang}` }, 'application/json');
        const body = await res.json();
        parts.push(typeof body === 'string' ? body : body.text);
        credits += cost;
      }
      table[c.key] = { source: c.hash, text: parts.join('\n'), draft: true, by: 'khaya' };
      // Save as we go, in copy order, so an interrupted run keeps its progress.
      const ordered = Object.fromEntries(all.filter((x) => x.key in table).map((x) => [x.key, table[x.key]]));
      writeFileSync(file, JSON.stringify(ordered, null, 2) + '\n');
      console.log(`  ${c.key}`);
    }
  }
  console.log(`about ${credits} credits used`);
}

async function tts(langs, { all, voice, keys }) {
  const copy = selectedCopy(keys);
  const placeholders = loadPlaceholders();
  let credits = 0;
  try {
    for (const lang of langs) {
      if (!isWritten(lang)) throw new Error(`${lang} is marked "written": false: text-to-speech needs a transcript.`);
      const dir = join(AUDIO_DIR, lang);
      mkdirSync(dir, { recursive: true });
      const transcripts = loadTranslations(lang, copy);
      const { ok, stale, missing } = scan(lang, copy);
      const robotic = new Set(placeholders[lang] ?? []);
      const existing = new Map([...ok.map((c) => [c.key, [c.file]]), ...stale.map((c) => [c.key, c.files])]);
      const todo = all ? copy : [...stale, ...missing, ...ok.filter((c) => robotic.has(c.key))];
      console.log(`${lang}: voicing ${todo.length} line(s) with the ${voice} voice`);
      let made = 0;
      for (const entry of todo) {
        const t = transcripts.get(entry.key);
        if (t.state !== 'ok') {
          console.warn(`  skip ${entry.key}: transcript is ${t.state}`);
          continue;
        }
        const { res, credits: cost } = await call(
          '/tts/v1/synthesize',
          { text: t.text, language: lang, speaker_id: voice, format: 'mp3' },
          'audio/mpeg',
        );
        const audio = Buffer.from(await res.arrayBuffer());
        const name = clipName(entry.key, entry.hash, 'mp3');
        const tmp = join(dir, `.${name}.partial`);
        writeFileSync(tmp, audio);
        for (const old of existing.get(entry.key) ?? []) if (old !== name) unlinkSync(join(dir, old));
        renameSync(tmp, join(dir, name));
        placeholders[lang] = [...(placeholders[lang] ?? []).filter((k) => k !== entry.key), entry.key];
        credits += cost;
        made += 1;
        console.log(`  ${entry.key}`);
      }
      console.log(`${lang}: made ${made} clip(s)`);
    }
  } finally {
    savePlaceholders(placeholders);
    generate();
    console.log(`about ${credits} credits used`);
  }
}

const [command, ...rest] = process.argv.slice(2);
const { flags, langs } = parseArgs(rest);
if (!langs.length || !['translate', 'tts'].includes(command)) {
  console.error(
    'Usage: node scripts/khaya.mjs <translate | tts [--voice female|male_low|male_high] [--all]> [--keys prefix,...] <lang> [lang...]',
  );
  process.exit(1);
}
await (command === 'translate' ? translate(langs, flags) : tts(langs, flags));
