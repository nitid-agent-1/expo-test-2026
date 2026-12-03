import { router } from 'expo-router';

import { FamilyQuestionLayout } from '@/components/family/FamilyQuestionLayout';
import { ImportanceCard } from '@/components/family/ImportanceCard';
import {
  effectivenessAnswerLabel,
  FAMILY_PLANNING_PROGRESS,
  type Importance,
  IMPORTANCE_LEVELS,
} from '@/constants/familyPlanning';
import { copy } from '@/copy';
import { useFamilyPlanningAnswers } from '@/family/FamilyPlanningAnswers';
import { useNarration } from '@/narration/NarrationProvider';
import { NarrationSection } from '@/narration/NarrationSection';
import { effectivenessScript } from '@/narration/scripts';
import { useScreenNarration } from '@/narration/useScreenNarration';

/** Question 2: "How important is it that your method is very effective at preventing pregnancy?" */
export default function EffectivenessScreen() {
  useScreenNarration(effectivenessScript);
  const { say } = useNarration();
  const { answers, setAnswer } = useFamilyPlanningAnswers();
  const answer = answers.effectiveness;

  const choose = (id: Importance) => {
    setAnswer('effectiveness', id);
    say({
      section: `familyPlanning.effectiveness.answers.${id}`,
      keys: [`familyPlanning.effectiveness.answers.${id}`],
    });
  };

  return (
    <FamilyQuestionLayout
      sectionPrefix="familyPlanning.effectiveness"
      question={copy.familyPlanning.effectiveness.question}
      nextEnabled={answer !== undefined}
      onNext={() => router.push('/family-planning-done')}
      percent={FAMILY_PLANNING_PROGRESS.effectiveness}>
      {IMPORTANCE_LEVELS.map(({ id, dots }) => (
        <NarrationSection key={id} id={`familyPlanning.effectiveness.answers.${id}`} variant="halo">
          <ImportanceCard label={effectivenessAnswerLabel(id)} level={dots} selected={answer === id} onPress={() => choose(id)} />
        </NarrationSection>
      ))}
    </FamilyQuestionLayout>
  );
}
