import { copy } from '@/copy';

/** Colours and type for the My Family Planning branch, taken from the Figma export. */
export const fp = {
  green: '#00672D',
  greenBorder: '#0C5E2D',
  cardFill: '#D4F3E3',
  blue: '#0294E1',
  /** Importance levels, from the Figma export: high, medium, low. */
  levelHigh: '#006627',
  levelMedium: '#52CC81',
  levelLow: '#D4F3E3',
  /** Dots on a selected (dark green) importance card. */
  mint: '#CAFFE0',
  barGrey: '#F5F5F5',
  disabled: '#828282',
  waveIdle: '#9A9A9A',
  text: '#000000',
  textMuted: '#4A4A4A',
  white: '#FFFFFF',
  font: {
    regular: 'Poppins_400Regular',
    italic: 'Poppins_400Regular_Italic',
    medium: 'Poppins_500Medium',
    semibold: 'Poppins_600SemiBold',
    bold: 'Poppins_700Bold',
  },
} as const;

/** Stable answer ids for "When do you think you might want to get pregnant?". */
export const FAMILY_PLANNING_ANSWERS = ['yearOrMore', 'yearOrLess', 'never', 'notSure'] as const;
export type FamilyPlanningAnswer = (typeof FAMILY_PLANNING_ANSWERS)[number];

export const familyPlanningAnswerLabel = (id: FamilyPlanningAnswer) => copy.familyPlanning.answers[id];

/** Importance answers, most to least, with how many of the three dots each fills. */
export const IMPORTANCE_LEVELS = [
  { id: 'veryImportant', dots: 3 },
  { id: 'somewhatImportant', dots: 2 },
  { id: 'notImportant', dots: 1 },
] as const;
export type Importance = (typeof IMPORTANCE_LEVELS)[number]['id'];

export const effectivenessAnswerLabel = (id: Importance) => copy.familyPlanning.effectiveness.answers[id];

/** Overall questionnaire progress shown at the bottom of each question screen. */
export const FAMILY_PLANNING_PROGRESS = { pregnancyTiming: 5, effectiveness: 8 } as const;
