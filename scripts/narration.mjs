#!/usr/bin/env node
// Keeps narration audio in sync with the English copy in src/copy/en.json.
//
// Each clip is named   assets/narration/<lang>/<copy key>.<fingerprint>.<ext>
// e.g.                 assets/narration/es/poem.stanza1.3fa2c19b.m4a
//
// The fingerprint is the first 8 hex digits of the SHA-256 of the key's
// English text, so editing a string marks every language's clip for it stale.
//
// Usage:
//   node scripts/narration.mjs status [--strict]   report in-sync / stale / missing / unknown clips
//   node scripts/narration.mjs generate            write src/narration/clips.generated.ts
//   node scripts/narration.mjs sheet <lang>        write a recording sheet (CSV) for <lang>
//   node scripts/narration.mjs prune               delete clips, transcript lines and placeholder
//                                                  entries for keys that are no longer narrated

import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readdirSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const COPY_FILE = join(root, 'src/copy/en.json');
const LANGUAGES_FILE = join(root, 'src/narration/languages.json');
const NOT_NARRATED_FILE = join(root, 'src/narration/not-narrated.json');
const TRANSLATIONS_DIR = join(root, 'narration/translations');
const PLACEHOLDERS_FILE = join(root, 'narration/placeholders.json');

/**
 * Keys whose clip is a robotic text-to-speech placeholder, per language, so the
 * ElevenLabs script knows to replace them. Written by placeholder-clips.mjs and
 * elevenlabs-clips.mjs.
 */
function loadPlaceholders() {
  return existsSync(PLACEHOLDERS_FILE) ? readJson(PLACEHOLDERS_FILE) : {};
}
function savePlaceholders(table) {
  const sorted = Object.fromEntries(
    Object.keys(table)
      .sort()
      .filter((lang) => table[lang].length)
      .map((lang) => [lang, [...new Set(table[lang])].sort()]),
  );
  writeFileSync(PLACEHOLDERS_FILE, JSON.stringify(sorted, null, 2) + '\n');
}
const AUDIO_DIR = join(root, 'assets/narration');
const GENERATED_FILE = join(root, 'src/narration/clips.generated.ts');
const SHEETS_DIR = join(root, 'narration-sheets');
const AUDIO_EXTS = ['m4a', 'mp3', 'aac', 'wav'];

const readJson = (file) => JSON.parse(readFileSync(file, 'utf8'));

/** Flatten nested copy into { 'poem.stanza1': '…' }. */
function flatten(node, prefix = '', out = {}) {
  for (const [key, value] of Object.entries(node)) {
    const path = prefix ? `${prefix}.${key}` : key;
    if (typeof value === 'string') out[path] = value;
    else flatten(value, path, out);
  }
  return out;
}

export const fingerprint = (text) =>
  createHash('sha256').update(text.normalize('NFC'), 'utf8').digest('hex').slice(0, 8);

/** Copy keys that are narrated: everything except keys or prefixes listed in not-narrated.json. */
function loadCopy() {
  const skip = readJson(NOT_NARRATED_FILE).keys;
  const narrated = (key) => !skip.some((s) => (s.endsWith('.') ? key.startsWith(s) : key === s));
  const entries = flatten(readJson(COPY_FILE));
  return Object.entries(entries)
    .filter(([key]) => narrated(key))
    .map(([key, text]) => ({ key, text, hash: fingerprint(text) }));
}

/** A language's entry in src/narration/languages.json (undefined if it is not listed). */
function languageInfo(code) {
  return readJson(LANGUAGES_FILE).find((l) => l.code === code);
}

/**
 * Whether a language has a written form. Languages marked "written": false in
 * languages.json have no transcripts: their clips are recorded from the meaning
 * of the English text.
 */
function isWritten(code) {
  return code === 'en' || languageInfo(code)?.written !== false;
}

/**
 * The transcript a narrator reads for each key in a language: the English copy
 * for 'en', otherwise narration/translations/<lang>.json. Each translation
 * records the English fingerprint it was made from ("source"), so a changed
 * English string marks its translation stale as well as its clip. An entry
 * with "draft": true has not been checked by a native speaker yet. A language
 * with no written form returns the English text with the state 'unwritten'.
 */
function loadTranslations(lang, copy) {
  if (lang === 'en') return new Map(copy.map((c) => [c.key, { text: c.text, state: 'ok' }]));
  if (!isWritten(lang)) return new Map(copy.map((c) => [c.key, { text: c.text, state: 'unwritten' }]));
  const file = join(TRANSLATIONS_DIR, `${lang}.json`);
  const table = existsSync(file) ? readJson(file) : {};
  return new Map(
    copy.map((c) => {
      const t = table[c.key];
      if (!t) return [c.key, { text: '', state: 'missing' }];
      return [c.key, { text: t.text, state: t.source === c.hash ? 'ok' : 'stale', draft: t.draft === true }];
    }),
  );
}

const clipName = (key, hash, ext = 'm4a') => `${key}.${hash}.${ext}`;

/** Where each line is heard, for the recording sheet. The first matching key prefix wins. */
const CONTEXT = [
  ['start.title', 'Start screen: heading'],
  ['start.selectLanguage', 'Start screen: label above the language picker'],
  ['start.begin', 'Start screen: button that starts the questionnaire'],
  ['familyPlanning.effectiveness.answers.', 'My Family Planning, question 2: an answer (also replayed when tapped)'],
  ['familyPlanning.effectiveness.', 'My Family Planning, question 2'],
  ['familyPlanning.answers.', 'My Family Planning, question 1: an answer (also replayed when tapped)'],
  ['familyPlanning.tapHint', 'My Family Planning question screens: instruction below the answers'],
  ['familyPlanning.help.', 'My Family Planning Help sheet'],
  ['familyPlanning.intro.', 'My Family Planning, intro screen before question 1'],
  ['familyPlanning.questions.q22Subtitle', 'My Family Planning, question 22: text under the question'],
  ['familyPlanning.questions.', 'My Family Planning: a question (heading of its screen; also read on the summary)'],
  ['familyPlanning.scale.', 'My Family Planning: an answer used by several questions (also replayed when tapped, and read on the summary after "You said")'],
  ['familyPlanning.methods.', 'My Family Planning, question 22: a birth control method under its picture (also read on the summary)'],
  ['familyPlanning.conditions.', 'My Family Planning, question 30: a health condition (check all that apply)'],
  ['familyPlanning.migraineSigns.', 'My Family Planning, question 31: a migraine warning sign (check all that apply)'],
  ['familyPlanning.summary.youSaid', 'Summary screen: said between a question and the answer given, e.g. question, "You said", answer'],
  ['familyPlanning.summary.groups.', 'Summary screen: heading of a group of answers'],
  ['familyPlanning.summary.', 'Summary screen'],
  ['familyPlanning.', 'My Family Planning, question 1'],
];
const whereHeard = (key) => CONTEXT.find(([prefix]) => key === prefix || key.startsWith(prefix))?.[1] ?? '';
const CLIP_RE = new RegExp(`^(.+)\\.([0-9a-f]{8})\\.(${AUDIO_EXTS.join('|')})$`);

/** Classify every copy key and every audio file for one language. */
function scan(lang, copy) {
  const dir = join(AUDIO_DIR, lang);
  const files = existsSync(dir) ? readdirSync(dir).filter((f) => !f.startsWith('.')) : [];
  const byKey = new Map();
  const unknown = [];
  for (const file of files) {
    const m = CLIP_RE.exec(file);
    if (!m) {
      unknown.push({ file, reason: 'name is not <key>.<fingerprint>.<ext>' });
      continue;
    }
    const [, key, hash, ext] = m;
    if (!byKey.has(key)) byKey.set(key, []);
    byKey.get(key).push({ file, hash, ext });
  }
  const known = new Set(copy.map((c) => c.key));
  for (const [key, clips] of byKey) {
    if (!known.has(key)) clips.forEach((c) => unknown.push({ file: c.file, reason: `no copy key "${key}"` }));
  }
  const ok = [];
  const stale = [];
  const missing = [];
  for (const entry of copy) {
    const clips = byKey.get(entry.key) ?? [];
    const current = clips.find((c) => c.hash === entry.hash);
    if (current) ok.push({ ...entry, file: current.file });
    else if (clips.length) stale.push({ ...entry, files: clips.map((c) => c.file) });
    else missing.push(entry);
  }
  return { ok, stale, missing, unknown };
}

function status(strict) {
  const copy = loadCopy();
  const languages = readJson(LANGUAGES_FILE);
  let failed = false;
  console.log(`${copy.length} narrated copy keys in src/copy/en.json\n`);
  for (const { code, name } of languages) {
    const r = scan(code, copy);
    const placeholders = new Set(loadPlaceholders()[code] ?? []);
    const robotic = r.ok.filter((c) => placeholders.has(c.key)).length;
    console.log(
      `${name} (${code}): ${r.ok.length} in sync (${robotic} placeholder), ${r.stale.length} stale, ${r.missing.length} missing, ${r.unknown.length} unknown`,
    );
    if (!isWritten(code)) {
      console.log('  no written form: clips are recorded from the meaning of the English text');
    } else if (code !== 'en') {
      const t = [...loadTranslations(code, copy).entries()];
      const missingT = t.filter(([, v]) => v.state === 'missing').map(([k]) => k);
      const staleT = t.filter(([, v]) => v.state === 'stale').map(([k]) => k);
      const drafts = t.filter(([, v]) => v.draft).length;
      console.log(
        `  translations: ${t.length - missingT.length - staleT.length} current (${drafts} draft), ${staleT.length} stale, ${missingT.length} missing`,
      );
      for (const k of staleT) console.log(`  stale translation  ${k}  (English changed since it was translated)`);
      if (staleT.length || (strict && missingT.length)) failed = true;
    }
    for (const s of r.stale) {
      console.log(`  stale    ${s.key}  (expected ${clipName(s.key, s.hash, 'mp3')} or another audio ending, found ${s.files.join(', ')})`);
    }
    for (const u of r.unknown) console.log(`  unknown  ${u.file}  (${u.reason})`);
    if (r.stale.length || r.unknown.length || (strict && r.missing.length)) failed = true;
  }
  if (failed) {
    console.error('\nNarration audio is out of sync with the copy.');
    process.exitCode = 1;
  }
}

function generate() {
  const copy = loadCopy();
  const languages = readJson(LANGUAGES_FILE);
  const lines = [
    '// Generated by `node scripts/narration.mjs generate`. Do not edit.',
    '// Lists only clips whose fingerprint matches the current English copy.',
    "import type { ClipTable } from './engine';",
    '',
    '/** Number of copy keys that are narrated (see src/narration/not-narrated.json). */',
    `export const NARRATED_KEY_COUNT = ${copy.length};`,
    '',
    '/** In-sync clips per language. `weight` is the length of the clip\'s transcript, used by the progress bar. */',
    'export const CLIPS: Record<string, ClipTable> = {',
  ];
  for (const { code } of languages) {
    const { ok } = scan(code, copy);
    const transcripts = loadTranslations(code, copy);
    lines.push(`  ${JSON.stringify(code)}: {`);
    for (const c of ok) {
      const weight = Math.max(1, (transcripts.get(c.key)?.text || c.text).length);
      lines.push(
        `    ${JSON.stringify(c.key)}: { source: require('../../assets/narration/${code}/${c.file}'), weight: ${weight} },`,
      );
    }
    lines.push('  },');
  }
  lines.push('};', '');
  writeFileSync(GENERATED_FILE, lines.join('\n'));
  console.log(`Wrote ${GENERATED_FILE.replace(root + '/', '')}`);
}

function sheet(lang) {
  if (!lang) throw new Error('Usage: node scripts/narration.mjs sheet <lang>');
  const copy = loadCopy();
  const { ok, stale, missing } = scan(lang, copy);
  const state = new Map([
    ...ok.map((c) => [c.key, 'recorded']),
    ...stale.map((c) => [c.key, 're-record (English changed)']),
    ...missing.map((c) => [c.key, 'to record']),
  ]);
  const csv = (v) => `"${String(v).replace(/"/g, '""')}"`;
  const written = isWritten(lang);
  const name = languageInfo(lang)?.name ?? lang;
  const translations = loadTranslations(lang, copy);
  const header = written
    ? ['key', 'status', 'file name', 'English text', 'text to read', 'translation check', "where it's heard"]
    : ['key', 'status', 'file name', `English meaning (say this in ${name})`, "where it's heard"];
  const rows = [header.map(csv).join(',')];
  for (const c of copy) {
    const file = clipName(c.key, c.hash, 'mp3');
    if (written) {
      const t = translations.get(c.key);
      const read = t.state === 'ok' ? t.text : t.state === 'stale' ? `[translation out of date] ${t.text}` : '[needs translation]';
      const check = t.state === 'missing' ? '' : t.draft ? 'draft: check and correct before recording' : 'reviewed';
      rows.push([c.key, state.get(c.key), file, c.text, read, check, whereHeard(c.key)].map(csv).join(','));
    } else {
      rows.push([c.key, state.get(c.key), file, c.text, whereHeard(c.key)].map(csv).join(','));
    }
  }
  mkdirSync(SHEETS_DIR, { recursive: true });
  const out = join(SHEETS_DIR, `${lang}.csv`);
  writeFileSync(out, rows.join('\n') + '\n');
  console.log(`Wrote ${out.replace(root + '/', '')}.`);
  console.log(
    `Save each clip into assets/narration/${lang}/ named as in "file name". MP3 is preferred; .m4a, .aac or .wav work too (same name, different ending).`,
  );
}

/**
 * Remove narration for keys that are no longer narrated copy: their clips in
 * every language folder, their transcript lines, and their placeholder entries.
 * Files whose names don't follow <key>.<fingerprint>.<ext> are left alone and
 * reported, since they may be misnamed recordings.
 */
function prune() {
  const copy = loadCopy();
  const known = new Set(copy.map((c) => c.key));
  const languages = readJson(LANGUAGES_FILE);
  let clips = 0;
  let lines = 0;
  for (const { code } of languages) {
    const dir = join(AUDIO_DIR, code);
    for (const u of scan(code, copy).unknown) {
      const m = CLIP_RE.exec(u.file);
      if (m && !known.has(m[1])) {
        unlinkSync(join(dir, u.file));
        clips += 1;
      } else {
        console.log(`  left alone: ${code}/${u.file} (${u.reason})`);
      }
    }
    const file = join(TRANSLATIONS_DIR, `${code}.json`);
    if (existsSync(file)) {
      const table = readJson(file);
      const kept = Object.fromEntries(Object.entries(table).filter(([k]) => known.has(k)));
      lines += Object.keys(table).length - Object.keys(kept).length;
      writeFileSync(file, JSON.stringify(kept, null, 2) + '\n');
    }
  }
  const placeholders = loadPlaceholders();
  for (const code of Object.keys(placeholders)) placeholders[code] = placeholders[code].filter((k) => known.has(k));
  savePlaceholders(placeholders);
  console.log(`Removed ${clips} clip(s) and ${lines} transcript line(s) for keys that are no longer narrated.`);
  generate();
}

export {
  AUDIO_DIR,
  clipName,
  generate,
  isWritten,
  LANGUAGES_FILE,
  loadCopy,
  loadPlaceholders,
  loadTranslations,
  readJson,
  savePlaceholders,
  scan,
};

const isMain = process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href;
if (isMain) {
  const [command, arg] = process.argv.slice(2);
  if (command === 'status') status(arg === '--strict');
  else if (command === 'generate') generate();
  else if (command === 'sheet') sheet(arg);
  else if (command === 'prune') prune();
  else {
    console.error('Usage: node scripts/narration.mjs <status [--strict] | generate | sheet <lang> | prune>');
    process.exitCode = 1;
  }
}
