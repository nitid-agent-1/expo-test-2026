import { createContext, type ReactNode, useCallback, useContext, useMemo, useState } from 'react';

import type { AnswerValue, Answers, QuestionId } from '@/constants/questionnaire';

type Value = {
  answers: Answers;
  setAnswer: (question: QuestionId, answer: AnswerValue) => void;
  /** Clear every answer (starting the questionnaire again). */
  reset: () => void;
};

const Context = createContext<Value | null>(null);

/**
 * Holds the questionnaire's answers while the app is open, so Back and Next keep
 * them and later screens (and the summary) can read earlier answers. Nothing is
 * saved to the device.
 */
export function FamilyPlanningAnswersProvider({ children }: { children: ReactNode }) {
  const [answers, setAnswers] = useState<Answers>({});
  const setAnswer = useCallback<Value['setAnswer']>((question, answer) => {
    setAnswers((prev) => ({ ...prev, [question]: answer }));
  }, []);
  const reset = useCallback(() => setAnswers({}), []);
  const value = useMemo(() => ({ answers, setAnswer, reset }), [answers, setAnswer, reset]);
  return <Context.Provider value={value}>{children}</Context.Provider>;
}

export function useFamilyPlanningAnswers() {
  const value = useContext(Context);
  if (!value) throw new Error('useFamilyPlanningAnswers must be used inside <FamilyPlanningAnswersProvider>');
  return value;
}
