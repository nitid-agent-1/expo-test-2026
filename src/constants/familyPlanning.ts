import { copy } from '@/copy';

/** Colours and type for the My Family Planning branch, taken from the Figma export. */
export const fp = {
  green: '#00672D',
  greenBorder: '#0C5E2D',
  cardFill: '#D4F3E3',
  blue: '#0294E1',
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

/** Overall questionnaire progress shown at the bottom of the screen (question 1 of the flow). */
export const FAMILY_PLANNING_PROGRESS = 5;
