import { router } from 'expo-router';

import { AnswerCard } from '@/components/family/AnswerCard';
import { FamilyQuestionLayout } from '@/components/family/FamilyQuestionLayout';
import {
  FAMILY_PLANNING_ANSWERS,
  FAMILY_PLANNING_PROGRESS,
  type FamilyPlanningAnswer,
  familyPlanningAnswerLabel,
} from '@/constants/familyPlanning';
import { copy } from '@/copy';
import { useFamilyPlanningAnswers } from '@/family/FamilyPlanningAnswers';
import { useNarration } from '@/narration/NarrationProvider';
import { NarrationSection } from '@/narration/NarrationSection';
import { familyPlanningScript } from '@/narration/scripts';
import { useScreenNarration } from '@/narration/useScreenNarration';

/** Question 1: "When do you think you might want to get pregnant?" */
export default function FamilyPlanningScreen() {
  useScreenNarration(familyPlanningScript);
  const { say } = useNarration();
  const { answers, setAnswer } = useFamilyPlanningAnswers();
  const answer = answers.pregnancyTiming;

  const choose = (id: FamilyPlanningAnswer) => {
    setAnswer('pregnancyTiming', id);
    // As the screen says: tapping an answer reads it aloud again.
    say({ section: `familyPlanning.answers.${id}`, keys: [`familyPlanning.answers.${id}`] });
  };

  return (
    <FamilyQuestionLayout
      sectionPrefix="familyPlanning"
      question={copy.familyPlanning.question}
      nextEnabled={answer !== undefined}
      onNext={() => router.push('/family-planning-effectiveness')}
      percent={FAMILY_PLANNING_PROGRESS.pregnancyTiming}>
      {FAMILY_PLANNING_ANSWERS.map((id) => (
        <NarrationSection key={id} id={`familyPlanning.answers.${id}`} variant="halo">
          <AnswerCard label={familyPlanningAnswerLabel(id)} selected={answer === id} onPress={() => choose(id)} />
        </NarrationSection>
      ))}
    </FamilyQuestionLayout>
  );
}
