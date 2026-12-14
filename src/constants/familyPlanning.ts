import { useWindowDimensions } from 'react-native';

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

/**
 * Sizes for phones and for tablets. Tablet values come from the Figma tablet
 * frames (800pt wide: "Header 1 Tablet" 54/64, "Header 2 Tablet" 28/40,
 * "Subheader 1 Tablet" 24/40, "Caption Tablet" 16/18); phone values are the
 * scaled-down equivalents used since the first screens.
 */
const PHONE = {
  tablet: false,
  gutter: 18,
  maxContentWidth: undefined as number | undefined,
  topRowHeight: 48,
  homeIcon: 24,
  soundIcon: 20,
  topLabel: 12,
  topLabelSide: 92,
  appTitle: 16,
  rule: 4,
  subBarHeight: 48,
  subSide: 72,
  subLabel: 12,
  backIcon: 18,
  helpIcon: 26,
  stopButton: 30,
  stopIcon: 14,
  waveWidth: 104,
  waveHeight: 24,
  waveBarScale: 1,
  knob: 10,
  heading: 28,
  headingLine: 34,
  contentTop: 32,
  sectionGap: 36,
  answerGap: 26,
  answerText: 17,
  cardMinHeight: 50,
  cardRadius: 6,
  cardBorder: 1.5,
  cardPadding: 16,
  check: 26,
  levelBlock: 38,
  levelBlockSelected: 52,
  dot: 16,
  dotGap: 9,
  hint: 13,
  buttonHeight: 48,
  buttonRadius: 6,
  buttonLabel: 18,
  buttonIcon: 18,
  buttonBorder: 1.5,
  progressHeight: 12,
  progressLabel: 11,
  label: 20,
  labelLine: 28,
  fieldHeight: 50,
  fieldText: 17,
  chevron: 28,
  bodyText: 18,
  bodyLine: 27,
  halo: 1,
};

const TABLET: typeof PHONE = {
  tablet: true,
  gutter: 40,
  maxContentWidth: 760,
  topRowHeight: 97,
  homeIcon: 42,
  soundIcon: 42,
  topLabel: 16,
  topLabelSide: 140,
  appTitle: 24,
  rule: 9,
  subBarHeight: 80,
  subSide: 120,
  subLabel: 16,
  backIcon: 36,
  helpIcon: 42,
  stopButton: 42,
  stopIcon: 20,
  waveWidth: 251,
  waveHeight: 42,
  waveBarScale: 1.7,
  knob: 16,
  heading: 54,
  headingLine: 64,
  contentTop: 80,
  sectionGap: 56,
  answerGap: 34,
  answerText: 28,
  cardMinHeight: 95,
  cardRadius: 10,
  cardBorder: 3,
  cardPadding: 28,
  check: 42,
  levelBlock: 58,
  levelBlockSelected: 80,
  dot: 26,
  dotGap: 14,
  hint: 22,
  buttonHeight: 95,
  buttonRadius: 10,
  buttonLabel: 28,
  buttonIcon: 36,
  buttonBorder: 3,
  progressHeight: 18,
  progressLabel: 16,
  label: 28,
  labelLine: 40,
  fieldHeight: 95,
  fieldText: 24,
  chevron: 42,
  bodyText: 28,
  bodyLine: 40,
  halo: 1.6,
};

export type FpLayout = typeof PHONE;

/** Screens at least this wide (iPad and larger) use the tablet sizes. */
const TABLET_MIN_WIDTH = 700;

/** Phone or tablet sizes for the current window. */
export function useFpLayout(): FpLayout {
  const { width } = useWindowDimensions();
  return width >= TABLET_MIN_WIDTH ? TABLET : PHONE;
}
