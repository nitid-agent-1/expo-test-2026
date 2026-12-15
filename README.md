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

Screens live in `src/app/`, built from the My Family Planning Figma designs:

- `index.tsx`: the start screen, "Before we get started…". The user picks a
  narration language (only languages with recorded questionnaire narration are
  listed) and taps **Begin**. **Reset App** clears the answers, the language
  choice and Sound Off after a confirmation.
- `intro.tsx`: "Now we'd like to ask you a few questions…", with a Sound On/Off
  choice.
- `question/[id].tsx`: every question, `/question/q1` to `/question/q31`. The
  questions themselves (text, answer style, progress %, summary group, and when
  to skip) are defined in `src/constants/questionnaire.ts`. Questions 23–29 are
  only asked for the methods chosen in question 22, and question 31 only if
  "Migraines" was chosen in question 30. With `?edit=1` (from the summary), Next
  returns to the summary.
- `summary.tsx`: every answer grouped by topic, with **Edit Your Response**
  links, **Start Over** (clears the answers, back to question 1) and **Back to
  Main Menu**.
- `family-planning-help.tsx`: the Help sheet.

Every screen draws the design's own header (Home, Sound On/Off; Back, stop/play
with a narration waveform, Help) in Poppins. Colours and the phone and tablet
size sets are in `src/constants/familyPlanning.ts`: screens 700pt or wider
(iPad) use the Figma tablet sizes, phones use scaled-down ones.

The earlier prototype (poem quiz, About screen) is kept in git history under the
tag `preview-2026-12-14-twi`.

## Checks

```bash
npm run typecheck
```

## Copy and narration

All on-screen text lives in `src/copy/en.json` and is read through `copy` in
`src/copy/index.ts`. The screens are always in English. Each string's key is its
dotted path, for example `start.title` or `familyPlanning.answers.never`.

Narration audio is recorded per language and saved under
`assets/narration/<lang>/<key>.<fingerprint>.m4a`. The fingerprint is the first
8 hex digits of the SHA-256 of the English text, so changing a string marks
its clips in every language as stale. Narration languages are listed in
`src/narration/languages.json`.

Each screen narrates itself when it opens (`src/narration/scripts.ts` lists the
sections and clips, in order), and the section being read gets a blue halo.
Tapping an answer reads it aloud again, then the screen carries on from the clip
it interrupted. The control bar's stop/play button stops the screen or plays it
from the top, and its waveform fills as the screen is read. Sound Off (top
right) holds narration across screens until turned back on. The narration logic
lives in `src/narration/engine.ts`. Narration pauses while VoiceOver or
TalkBack is on. Keys listed in `src/narration/not-narrated.json` (interface
labels) are never narrated. `npm run narration:prune` removes clips,
transcript lines and placeholder entries for copy that no longer exists.

Clips come from several sources: ElevenLabs (voice Matilda) for English,
Spanish and Korean, Khaya AI (female voice) for Twi, and robotic text-to-speech
placeholders for lines not voiced yet. `narration/placeholders.json` lists the
synthetic and robotic clips that recorded narration should replace, and
`narration:status` counts them.

Each non-English language has a transcript in
`narration/translations/<code>.json`: the text the narrator reads for every key,
plus the English fingerprint it was translated from (`source`). When an English
string changes, `narration:status` flags both the translation and the clip as
stale.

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
