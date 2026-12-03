# Audio App Prototype

The app's display name is **Audio App Prototype**. The project's technical
identifiers keep the original name: the repository and npm package
(`expo-test-2026`), the EAS project slug (`@nitid/expo-test-2026`) and the
iOS bundle ID / Android package (`com.nitid.expotest2026`). Changing the slug
would unlink the EAS project, and changing the bundle ID would make it a new
app with new signing credentials.

A minimal "Hello, world" Expo app (SDK 58, React Native 0.88, React 19.3, Expo Router, TypeScript).

## Run

```bash
npm install
npx expo start
```

Screens live in `src/app/`. Home (`index.tsx`) links to the poem quiz
(`poem.tsx` → `questions.tsx` → `summary.tsx`), to **My Family Planning**
(`family-planning.tsx` → `family-planning-done.tsx`, with a Help sheet in
`family-planning-help.tsx`) and to `about.tsx`. The My Family Planning branch
follows its Figma design: it hides the app header and draws its own (Home,
Sound On/Off, Back, stop/play with a narration waveform, Help) in Poppins; its
colours are in `src/constants/familyPlanning.ts`.

## Checks

```bash
npm run typecheck
```

## Copy and narration

All on-screen text lives in `src/copy/en.json` and is read through `copy` in
`src/copy/index.ts`. The screens are always in English. Each string's key is its
dotted path, for example `poem.stanza1` or `questions.feelings.happy`.

Narration audio is recorded per language and saved under
`assets/narration/<lang>/<key>.<fingerprint>.m4a`. The fingerprint is the first
8 hex digits of the SHA-256 of the English text, so changing a string marks
its clips in every language as stale. Narration languages are listed in
`src/narration/languages.json`.

Each screen narrates itself when it opens (`src/narration/scripts.ts` lists the
sections and clips, in order), and the section being read glows. Tapping an
answer plays its own confirmation clip ("You selected “Happy”."), then the
screen carries on from the clip it interrupted. The header shows the narration
language (globe button), a progress bar for the current screen, Restart (start
the screen from the top) and Play/Pause. Pause holds the exact spot; it applies
across screens, and a new screen opened while paused starts from its top when
played. Narration starts automatically at launch; only the language is
remembered between launches. The narration logic
lives in `src/narration/engine.ts`. Narration pauses while VoiceOver or
TalkBack is on. Keys listed in `src/narration/not-narrated.json` (header
titles, About, the narration controls) are never narrated.

The clips in `assets/narration/` are robotic text-to-speech placeholders for
testing. Replace them with real recordings using the same
file names.

Narration languages: English, Spanish (`es`) and Korean (`ko`). Each non-English
language has a transcript in `narration/translations/<code>.json`: the text the
narrator reads for every key, plus the English fingerprint it was translated
from (`source`). When an English string changes, `narration:status` flags both
the translation and the clip as stale. The Spanish and Korean translations,
including the poem (an original translation of Carroll's invented words), are
drafts that should be reviewed by native speakers, and their clips are robotic
placeholders like the English ones.

To add a language:

1. Add it to `src/narration/languages.json`. The `code` is also its audio
   folder name; use the three-letter ISO 639-3 code for languages without a
   two-letter one. For a language with **no written form**, add
   `"written": false`: it then needs no transcript, the recording sheet asks the
   speaker to say the English meaning in that language, and `narration:status`
   checks only its audio.
2. For a written language, add its transcript in
   `narration/translations/<code>.json`. Entries marked `"draft": true` have
   not been checked by a native speaker; `narration:status` counts them and the
   recording sheet asks the voice actor to check and correct them before
   recording. The Spanish, Korean, Twi, Fante and Ewe transcripts are all
   drafts written by Claude; Dagbani, Ga and Dangme have none yet.
3. Run `npm run narration:sheet -- <code>` and give
   `narration-sheets/<code>.csv` to the voice actor. It lists each line's key,
   status (to record / re-record / recorded), the exact file name, the English
   text (and the text to read, for written languages) and where it is heard.
4. Save the delivered clips in `assets/narration/<code>/` with those names
   (MP3 preferred; `.m4a`, `.aac` or `.wav` with the same name also work).
5. Run `npm run narration:status` to catch misnamed, missing or out-of-date
   clips, then **`npm run narration:generate`**. The app only plays clips listed
   in the generated `src/narration/clips.generated.ts`, so skipping this step
   leaves new clips silent.
6. Commit the audio and `clips.generated.ts`, then build.

```bash
npm run narration:status        # in sync / stale / missing / unknown clips per language
npm run narration:sheet -- es   # recording sheet with exact file names: narration-sheets/es.csv
npm run narration:generate      # regenerate src/narration/clips.generated.ts after adding clips
npm run narration:placeholders -- es  # robotic test clips for missing/stale keys (needs espeak-ng and ffmpeg)
```

To voice clips with ElevenLabs (needs an API key with Text to Speech access
in `ELEVENLABS_API_KEY`). By default it voices clips that are missing, stale,
or robotic placeholders (tracked in `narration/placeholders.json`) and keeps
everything already voiced; `--all` re-voices every clip:

```bash
npm run narration:elevenlabs -- XrExE9yKIg1WjnnlVkGX en es ko   # Matilda, eleven_multilingual_v2
```
