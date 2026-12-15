import type { CopyKey } from '@/copy';
import {
  type Answers,
  chosenOptions,
  isAnswered,
  isAsked,
  type Question,
  QUESTIONS,
  SUMMARY_GROUPS,
} from '@/constants/questionnaire';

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

/** "Now we'd like to ask you a few questions..." */
export const introScript: NarrationScript = [
  {
    section: 'familyPlanning.intro.title',
    keys: ['familyPlanning.intro.title', 'familyPlanning.intro.body'],
  },
  {
    section: 'familyPlanning.intro.soundQuestion',
    keys: ['familyPlanning.intro.soundQuestion'],
  },
  {
    section: 'familyPlanning.intro.soundOff',
    keys: ['familyPlanning.intro.soundOff'],
  },
  {
    section: 'familyPlanning.intro.soundOn',
    keys: ['familyPlanning.intro.soundOn'],
  },
  { section: 'familyPlanning.intro.time', keys: ['familyPlanning.intro.time'] },
];

/** Section id of one answer on a question screen. */
export const answerSection = (q: Question, optionId: string) => `${q.section}.answers.${optionId}`;

/** A question screen: the question, any subtitle, each answer, then the tap hint. */
export function questionScript(q: Question): NarrationScript {
  return [
    { section: `${q.section}.question`, keys: [q.question] },
    ...(q.subtitle ? [{ section: `${q.section}.subtitle`, keys: [q.subtitle] }] : []),
    ...q.options.map(
      (o): NarrationSegment => ({
        section: answerSection(q, o.id),
        keys: [o.label],
      }),
    ),
    ...(q.kind === 'methods'
      ? []
      : [
          {
            section: `${q.section}.tapHint`,
            keys: ['familyPlanning.tapHint' as CopyKey],
          },
        ]),
  ];
}

const scriptCache = new Map<string, NarrationScript>();
/** The same script object every time for a question, so narration isn't restarted needlessly. */
export function questionScriptFor(q: Question): NarrationScript {
  let script = scriptCache.get(q.id);
  if (!script) scriptCache.set(q.id, (script = questionScript(q)));
  return script;
}

/** Section id of one answered question on the summary screen. */
export const summaryItemSection = (q: Question) => `familyPlanning.summary.items.${q.id}`;

/**
 * The summary: title and intro, then each topic heading and, for each answered
 * question in it, the question, "You said", and the chosen answers.
 */
export function summaryScript(answers: Answers): NarrationScript {
  const script: NarrationScript = [
    {
      section: 'familyPlanning.summary.title',
      keys: ['familyPlanning.summary.title', 'familyPlanning.summary.intro'],
    },
  ];
  for (const group of SUMMARY_GROUPS) {
    const items = QUESTIONS.filter((q) => q.group === group && isAsked(q, answers) && isAnswered(q, answers));
    if (!items.length) continue;
    script.push({
      section: `familyPlanning.summary.groups.${group}`,
      keys: [`familyPlanning.summary.groups.${group}` as CopyKey],
    });
    for (const q of items) {
      script.push({
        section: summaryItemSection(q),
        keys: [q.question, 'familyPlanning.summary.youSaid', ...chosenOptions(q, answers).map((o) => o.label)],
      });
    }
  }
  script.push(
    {
      section: 'familyPlanning.summary.startOver',
      keys: ['familyPlanning.summary.startOver'],
    },
    {
      section: 'familyPlanning.summary.mainMenu',
      keys: ['familyPlanning.summary.mainMenu'],
    },
  );
  return script;
}

export const familyPlanningHelpScript: NarrationScript = [
  { section: 'familyPlanning.help.body', keys: ['familyPlanning.help.body'] },
];
