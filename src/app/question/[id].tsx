import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, useWindowDimensions, View } from 'react-native';

import { AnswerCard } from '@/components/family/AnswerCard';
import { CheckboxCard } from '@/components/family/CheckboxCard';
import { FamilyQuestionLayout } from '@/components/family/FamilyQuestionLayout';
import { ImportanceCard } from '@/components/family/ImportanceCard';
import { MethodTile } from '@/components/family/MethodTile';
import { useFpLayout } from '@/constants/familyPlanning';
import {
  isAnswered,
  isMultiple,
  type MethodId,
  nextQuestion,
  type Question,
  questionById,
  QUESTIONS,
} from '@/constants/questionnaire';
import { text } from '@/copy';
import { useFamilyPlanningAnswers } from '@/family/FamilyPlanningAnswers';
import { useNarration } from '@/narration/NarrationProvider';
import { NarrationSection } from '@/narration/NarrationSection';
import { answerSection, questionScriptFor } from '@/narration/scripts';
import { useScreenNarration } from '@/narration/useScreenNarration';

/**
 * Every My Family Planning question, by id (`/question/q1` … `/question/q31`).
 * With `?edit=1` (from the summary), Next returns to the summary instead of
 * moving on.
 */
export default function QuestionScreen() {
  const { id, edit } = useLocalSearchParams<{ id: string; edit?: string }>();
  const question = questionById(id) ?? QUESTIONS[0];
  return <QuestionView key={question.id} question={question} editing={edit === '1'} />;
}

function QuestionView({ question: q, editing }: { question: Question; editing: boolean }) {
  useScreenNarration(questionScriptFor(q));
  const L = useFpLayout();
  const { width } = useWindowDimensions();
  const { say } = useNarration();
  const { answers, setAnswer } = useFamilyPlanningAnswers();
  const value = answers[q.id];
  const chosen = Array.isArray(value) ? value : value === undefined ? [] : [value];
  const multiple = isMultiple(q);

  const choose = (optionId: string) => {
    const option = q.options.find((o) => o.id === optionId)!;
    if (multiple) {
      const on = chosen.includes(optionId);
      let next: string[];
      if (on) next = chosen.filter((c) => c !== optionId);
      else if (optionId === q.exclusive) next = [optionId];
      else next = [...chosen.filter((c) => c !== q.exclusive), optionId];
      setAnswer(q.id, next);
      // Read the answer again only when it is being chosen, not cleared.
      if (!on) say({ section: answerSection(q, optionId), keys: [option.label] });
    } else {
      setAnswer(q.id, optionId);
      // As the screen says: tapping an answer reads it aloud again.
      say({ section: answerSection(q, optionId), keys: [option.label] });
    }
  };

  const goNext = () => {
    if (editing) {
      router.back();
      return;
    }
    const next = nextQuestion(q.id, answers);
    if (next) router.push({ pathname: '/question/[id]', params: { id: next.id } });
    else router.push('/summary');
  };

  // Three method pictures per row, filling the content width.
  const contentWidth = Math.min(width, L.maxContentWidth ?? width) - 2 * L.gutter;
  const tileSize = Math.floor((contentWidth - 2 * L.tileGap) / 3);

  const answerViews = q.options.map((o) => {
    const selected = chosen.includes(o.id);
    const label = text(o.label);
    let view;
    switch (q.kind) {
      case 'cards':
        view = <AnswerCard label={label} selected={selected} onPress={() => choose(o.id)} />;
        break;
      case 'levels':
        view = (
          <ImportanceCard
            label={label}
            level={o.dots ?? 1}
            max={q.options.length}
            selected={selected}
            onPress={() => choose(o.id)}
          />
        );
        break;
      case 'checklist':
        view = <CheckboxCard label={label} checked={selected} onPress={() => choose(o.id)} />;
        break;
      case 'methods':
        view = (
          <MethodTile
            method={o.id as MethodId}
            label={label}
            checked={selected}
            onPress={() => choose(o.id)}
            size={tileSize}
          />
        );
        break;
    }
    return (
      <NarrationSection key={o.id} id={answerSection(q, o.id)}>
        {view}
      </NarrationSection>
    );
  });

  return (
    <FamilyQuestionLayout
      sectionPrefix={q.section}
      question={text(q.question)}
      subtitle={q.subtitle ? text(q.subtitle) : undefined}
      showHint={q.kind !== 'methods'}
      multiple={multiple}
      nextEnabled={isAnswered(q, answers)}
      onNext={goNext}
      percent={q.percent}>
      {q.kind === 'methods' ? (
        <View style={[styles.grid, { columnGap: L.tileGap, rowGap: L.tablet ? 28 : 18 }]}>{answerViews}</View>
      ) : (
        answerViews
      )}
    </FamilyQuestionLayout>
  );
}

const styles = StyleSheet.create({
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'flex-start',
  },
});
