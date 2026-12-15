import { type CopyKey } from '@/copy';

/**
 * The My Family Planning questionnaire, in order, from the Figma page
 * "Ready to Build - Prototype" (Questions 1–31).
 *
 * Each question lists its answers by stable id. Copy keys point into
 * src/copy/en.json; the same label (for example "Love it") shares one key,
 * and so one narration clip, across every question that uses it.
 */

/** How a question's answers are drawn. */
export type QuestionKind =
  /** Single choice, plain light green cards (question 1). */
  | 'cards'
  /** Single choice, cards with a coloured level block and dots (3 or 4 levels). */
  | 'levels'
  /** Multiple choice, a grid of method pictures (question 22). */
  | 'methods'
  /** Multiple choice, a list of checkbox cards (questions 30 and 31). */
  | 'checklist';

export type QuestionOption = {
  id: string;
  label: CopyKey;
  /** Level questions: how many dots this answer fills (most = top answer). */
  dots?: number;
};

export type SummaryGroup = 'pregnancy' | 'frequency' | 'howUsed' | 'changes' | 'pastMethods' | 'providerConcerns';

export type Question = {
  id: QuestionId;
  /** Question number in the Figma design. */
  number: number;
  kind: QuestionKind;
  /** Narration section prefix for the screen (also the start of its section ids). */
  section: string;
  question: CopyKey;
  subtitle?: CopyKey;
  options: QuestionOption[];
  /** Multiple choice: the "none" answer that clears every other choice. */
  exclusive?: string;
  /** Overall questionnaire progress shown at the bottom, from the Figma frames. */
  percent: number;
  group: SummaryGroup;
  /** Only asked when this returns true for the answers so far. */
  showIf?: (answers: Answers) => boolean;
};

export type AnswerValue = string | string[];
export type Answers = Partial<Record<QuestionId, AnswerValue>>;

const opt = (id: string, label: CopyKey, dots?: number): QuestionOption => ({
  id,
  label,
  dots,
});

const CARE = [
  opt('careALot', 'familyPlanning.scale.careALot', 3),
  opt('careALittle', 'familyPlanning.scale.careALittle', 2),
  opt('dontCare', 'familyPlanning.scale.dontCare', 1),
];
const FEEL3 = [
  opt('loveIt', 'familyPlanning.scale.loveIt', 3),
  opt('fineEitherWay', 'familyPlanning.scale.fineEitherWay', 2),
  opt('dontWantIt', 'familyPlanning.scale.dontWantIt', 1),
];
const FEEL4 = [
  opt('loveIt', 'familyPlanning.scale.loveIt', 4),
  opt('fineEitherWay', 'familyPlanning.scale.fineEitherWay', 3),
  opt('bothersMe', 'familyPlanning.scale.bothersMe', 2),
  opt('dontWantIt', 'familyPlanning.scale.dontWantIt', 1),
];
const PAST = [
  opt('likedIt', 'familyPlanning.scale.likedIt', 3),
  opt('itWasOk', 'familyPlanning.scale.itWasOk', 2),
  opt('didntLikeIt', 'familyPlanning.scale.didntLikeIt', 1),
];

/** Methods in question 22, with the picture for each. "never" clears the others. */
export const METHODS = [
  'internalCondom',
  'maleCondom',
  'pill',
  'injection',
  'implant',
  'iud',
  'sterilization',
  'never',
] as const;
export type MethodId = (typeof METHODS)[number];

const usedMethod = (method: MethodId) => (a: Answers) => {
  const used = a.q22;
  return Array.isArray(used) && used.includes(method);
};

const level = (
  id: QuestionId,
  number: number,
  options: QuestionOption[],
  percent: number,
  group: SummaryGroup,
  showIf?: Question['showIf'],
): Question => ({
  id,
  number,
  kind: 'levels',
  section: `familyPlanning.${id}`,
  question: `familyPlanning.questions.${id}` as CopyKey,
  options,
  percent,
  group,
  showIf,
});

export const QUESTION_IDS = [
  'q1',
  'q2',
  'q3',
  'q4',
  'q5',
  'q6',
  'q7',
  'q8',
  'q9',
  'q10',
  'q11',
  'q12',
  'q13',
  'q14',
  'q15',
  'q16',
  'q17',
  'q18',
  'q19',
  'q20',
  'q21',
  'q22',
  'q23',
  'q24',
  'q25',
  'q26',
  'q27',
  'q28',
  'q29',
  'q30',
  'q31',
] as const;
export type QuestionId = (typeof QUESTION_IDS)[number];

export const QUESTIONS: Question[] = [
  {
    id: 'q1',
    number: 1,
    kind: 'cards',
    section: 'familyPlanning',
    question: 'familyPlanning.question',
    options: [
      opt('yearOrMore', 'familyPlanning.answers.yearOrMore'),
      opt('yearOrLess', 'familyPlanning.answers.yearOrLess'),
      opt('never', 'familyPlanning.answers.never'),
      opt('notSure', 'familyPlanning.answers.notSure'),
    ],
    percent: 5,
    group: 'pregnancy',
  },
  {
    id: 'q2',
    number: 2,
    kind: 'levels',
    section: 'familyPlanning.effectiveness',
    question: 'familyPlanning.effectiveness.question',
    options: [
      opt('veryImportant', 'familyPlanning.effectiveness.answers.veryImportant', 3),
      opt('somewhatImportant', 'familyPlanning.effectiveness.answers.somewhatImportant', 2),
      opt('notImportant', 'familyPlanning.effectiveness.answers.notImportant', 1),
    ],
    percent: 8,
    group: 'pregnancy',
  },
  level('q3', 3, CARE, 11, 'frequency'),
  level('q4', 4, FEEL3, 14, 'frequency'),
  level('q5', 5, FEEL3, 17, 'frequency'),
  level('q6', 6, FEEL3, 20, 'frequency'),
  level('q7', 7, FEEL3, 23, 'frequency'),
  level('q8', 8, FEEL3, 25, 'frequency'),
  level('q9', 9, CARE, 28, 'howUsed'),
  level('q10', 10, FEEL3, 30, 'howUsed'),
  level('q11', 11, FEEL3, 35, 'howUsed'),
  level('q12', 12, FEEL3, 38, 'howUsed'),
  level('q13', 13, FEEL3, 40, 'howUsed'),
  level('q14', 14, FEEL3, 45, 'howUsed'),
  level('q15', 15, FEEL4, 48, 'changes'),
  level('q16', 16, FEEL4, 50, 'changes'),
  level('q17', 17, FEEL4, 53, 'changes'),
  level('q18', 18, FEEL4, 55, 'changes'),
  level('q19', 19, FEEL4, 58, 'changes'),
  level('q20', 20, FEEL4, 60, 'changes'),
  level('q21', 21, FEEL4, 70, 'changes'),
  {
    id: 'q22',
    number: 22,
    kind: 'methods',
    section: 'familyPlanning.q22',
    question: 'familyPlanning.questions.q22',
    subtitle: 'familyPlanning.questions.q22Subtitle',
    options: METHODS.map((m) => opt(m, `familyPlanning.methods.${m}` as CopyKey)),
    exclusive: 'never',
    percent: 73,
    group: 'pastMethods',
  },
  level('q23', 23, PAST, 75, 'pastMethods', usedMethod('internalCondom')),
  level('q24', 24, PAST, 77, 'pastMethods', usedMethod('maleCondom')),
  level('q25', 25, PAST, 80, 'pastMethods', usedMethod('injection')),
  level('q26', 26, PAST, 82, 'pastMethods', usedMethod('pill')),
  level('q27', 27, PAST, 85, 'pastMethods', usedMethod('implant')),
  level('q28', 28, PAST, 88, 'pastMethods', usedMethod('iud')),
  level('q29', 29, PAST, 90, 'pastMethods', usedMethod('sterilization')),
  {
    id: 'q30',
    number: 30,
    kind: 'checklist',
    section: 'familyPlanning.q30',
    question: 'familyPlanning.questions.q30',
    options: (['bloodClots', 'highBloodPressure', 'over35', 'smoker', 'migraines', 'none'] as const).map((c) =>
      opt(c, `familyPlanning.conditions.${c}` as CopyKey),
    ),
    exclusive: 'none',
    percent: 95,
    group: 'providerConcerns',
  },
  {
    id: 'q31',
    number: 31,
    kind: 'checklist',
    section: 'familyPlanning.q31',
    question: 'familyPlanning.questions.q31',
    options: (['brightLights', 'spots', 'numbness', 'speaking', 'weakness', 'none'] as const).map((c) =>
      opt(c, `familyPlanning.migraineSigns.${c}` as CopyKey),
    ),
    exclusive: 'none',
    percent: 98,
    group: 'providerConcerns',
    showIf: (a) => Array.isArray(a.q30) && a.q30.includes('migraines'),
  },
];

export const SUMMARY_GROUPS: SummaryGroup[] = [
  'pregnancy',
  'frequency',
  'howUsed',
  'changes',
  'pastMethods',
  'providerConcerns',
];

export const questionById = (id: string): Question | undefined => QUESTIONS.find((q) => q.id === id);

export const isMultiple = (q: Question) => q.kind === 'methods' || q.kind === 'checklist';

/** Whether a question applies, given the answers so far. */
export const isAsked = (q: Question, answers: Answers) => !q.showIf || q.showIf(answers);

/** Whether a question has an answer (at least one choice for multiple choice). */
export const isAnswered = (q: Question, answers: Answers) => {
  const value = answers[q.id];
  return Array.isArray(value) ? value.length > 0 : value !== undefined;
};

/** The next question that applies after `id`, or undefined at the end. */
export function nextQuestion(id: QuestionId, answers: Answers): Question | undefined {
  const index = QUESTIONS.findIndex((q) => q.id === id);
  return QUESTIONS.slice(index + 1).find((q) => isAsked(q, answers));
}

/** The answer ids chosen for a question, in the question's own order. */
export function chosenOptions(q: Question, answers: Answers): QuestionOption[] {
  const value = answers[q.id];
  const ids = Array.isArray(value) ? value : value === undefined ? [] : [value];
  return q.options.filter((o) => ids.includes(o.id));
}
