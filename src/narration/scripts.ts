import type { CopyKey } from '@/copy';
import { FAMILY_PLANNING_ANSWERS, IMPORTANCE_LEVELS } from '@/constants/familyPlanning';

/**
 * A narration segment: one highlighted section of the screen and the clips
 * read while it glows. `section` must match a <NarrationSection id> on screen.
 */
export type NarrationSegment = { section: string; keys: CopyKey[] };
export type NarrationScript = NarrationSegment[];

/** The start (Home) screen: "Before we get started..." */
export const startScript: NarrationScript = [
  { section: 'start.title', keys: ['start.title'] },
  { section: 'start.selectLanguage', keys: ['start.selectLanguage'] },
  { section: 'start.begin', keys: ['start.begin'] },
];

// My Family Planning branch.
export const familyPlanningScript: NarrationScript = [
  { section: 'familyPlanning.question', keys: ['familyPlanning.question'] },
  ...FAMILY_PLANNING_ANSWERS.map(
    (id): NarrationSegment => ({ section: `familyPlanning.answers.${id}`, keys: [`familyPlanning.answers.${id}`] }),
  ),
  { section: 'familyPlanning.tapHint', keys: ['familyPlanning.tapHint'] },
];

export const effectivenessScript: NarrationScript = [
  { section: 'familyPlanning.effectiveness.question', keys: ['familyPlanning.effectiveness.question'] },
  ...IMPORTANCE_LEVELS.map(
    ({ id }): NarrationSegment => ({
      section: `familyPlanning.effectiveness.answers.${id}`,
      keys: [`familyPlanning.effectiveness.answers.${id}`],
    }),
  ),
  // The same hint clip as question 1, in this screen's own section.
  { section: 'familyPlanning.effectiveness.tapHint', keys: ['familyPlanning.tapHint'] },
];

export const familyPlanningHelpScript: NarrationScript = [
  { section: 'familyPlanning.help.body', keys: ['familyPlanning.help.body'] },
];

export const familyPlanningDoneScript: NarrationScript = [
  { section: 'familyPlanning.done.message', keys: ['familyPlanning.done.title', 'familyPlanning.done.body'] },
  { section: 'familyPlanning.done.backHome', keys: ['familyPlanning.done.backHome'] },
];
