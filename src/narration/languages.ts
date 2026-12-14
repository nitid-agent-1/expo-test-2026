import { CLIPS } from './clips.generated';
import languages from './languages.json';

/**
 * Narration languages offered in the in-app picker. The on-screen text is
 * always English; the language only chooses which narration audio plays.
 *
 * `code` is the folder name under assets/narration/ and should be a BCP 47
 * language tag. ISO 639-3 codes (for example "quc") work for languages that
 * have no two-letter code. Edit languages.json, not this file.
 */
export type NarrationLanguageInfo = {
  code: string;
  name: string;
  /** espeak-ng voice used only by scripts/placeholder-clips.mjs for test clips. */
  placeholderVoice?: string;
  /**
   * false for a language with no written form: it has no transcript in
   * narration/translations/, and its clips are recorded from the meaning of the
   * English text. Defaults to true.
   */
  written?: boolean;
};

export const NARRATION_LANGUAGES: readonly NarrationLanguageInfo[] = languages;

/**
 * Languages offered on the start screen: those with recorded narration for the
 * questionnaire (a clip for its first question). Others appear once recorded.
 */
export const LANGUAGES_WITH_AUDIO: readonly NarrationLanguageInfo[] = NARRATION_LANGUAGES.filter(
  (l) => CLIPS[l.code]?.['familyPlanning.question'] !== undefined,
);
