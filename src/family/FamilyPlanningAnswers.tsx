import { createContext, type ReactNode, useCallback, useContext, useMemo, useState } from 'react';

import type { FamilyPlanningAnswer, Importance } from '@/constants/familyPlanning';

/** Every answer in the My Family Planning questionnaire, by question. */
export type FamilyPlanningAnswers = {
  /** "When do you think you might want to get pregnant?" */
  pregnancyTiming?: FamilyPlanningAnswer;
  /** "How important is it that your method is very effective at preventing pregnancy?" */
  effectiveness?: Importance;
};

type Value = {
  answers: FamilyPlanningAnswers;
  setAnswer: <K extends keyof FamilyPlanningAnswers>(question: K, answer: FamilyPlanningAnswers[K]) => void;
  /** Clear every answer (starting the questionnaire again from Home). */
  reset: () => void;
};

const Context = createContext<Value | null>(null);

/**
 * Holds the questionnaire's answers while the app is open, so Back and Next keep
 * them and later screens can read earlier answers. Nothing is saved to the device.
 */
export function FamilyPlanningAnswersProvider({ children }: { children: ReactNode }) {
  const [answers, setAnswers] = useState<FamilyPlanningAnswers>({});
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
