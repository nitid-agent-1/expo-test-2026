import { router } from 'expo-router';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { AnswerCard } from '@/components/family/AnswerCard';
import { FamilySubBar, FamilyTopBar } from '@/components/family/FamilyChrome';
import { FamilyFooter } from '@/components/family/FamilyFooter';
import {
  FAMILY_PLANNING_ANSWERS,
  FAMILY_PLANNING_PROGRESS,
  type FamilyPlanningAnswer,
  familyPlanningAnswerLabel,
  fp,
} from '@/constants/familyPlanning';
import { copy } from '@/copy';
import { useNarration } from '@/narration/NarrationProvider';
import { NarrationScrollView } from '@/narration/NarrationScrollView';
import { NarrationSection } from '@/narration/NarrationSection';
import { familyPlanningScript } from '@/narration/scripts';
import { useScreenNarration } from '@/narration/useScreenNarration';

export default function FamilyPlanningScreen() {
  useScreenNarration(familyPlanningScript);
  const { say } = useNarration();
  const [answer, setAnswer] = useState<FamilyPlanningAnswer | null>(null);

  const choose = (id: FamilyPlanningAnswer) => {
    setAnswer(id);
    // As the screen says: tapping an answer reads it aloud again.
    say({ section: `familyPlanning.answers.${id}`, keys: [`familyPlanning.answers.${id}`] });
  };

  return (
    <View style={styles.screen}>
      <FamilyTopBar />
      <FamilySubBar />
      <NarrationScrollView style={styles.scroll} contentContainerStyle={styles.content} noNativeHeader>
        <NarrationSection id="familyPlanning.question" glowColor={fp.blue}>
          <Text style={styles.question} accessibilityRole="header">
            {copy.familyPlanning.question}
          </Text>
        </NarrationSection>

        <View style={styles.answers} accessibilityRole="radiogroup">
          {FAMILY_PLANNING_ANSWERS.map((id) => (
            <NarrationSection key={id} id={`familyPlanning.answers.${id}`} glowColor={fp.blue}>
              <AnswerCard label={familyPlanningAnswerLabel(id)} selected={answer === id} onPress={() => choose(id)} />
            </NarrationSection>
          ))}
        </View>

        <NarrationSection id="familyPlanning.tapHint" glowColor={fp.blue}>
          <Text style={styles.hint}>{copy.familyPlanning.tapHint}</Text>
        </NarrationSection>
      </NarrationScrollView>
      <FamilyFooter
        onBack={() => router.back()}
        onNext={() => router.push('/family-planning-done')}
        nextEnabled={answer !== null}
        percent={FAMILY_PLANNING_PROGRESS}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: fp.white },
  scroll: { flex: 1 },
  content: { paddingHorizontal: 18, paddingTop: 32, paddingBottom: 24, gap: 36 },
  question: { fontFamily: fp.font.bold, fontSize: 28, lineHeight: 34, color: fp.text },
  answers: { gap: 26 },
  hint: { fontFamily: fp.font.italic, fontSize: 13, color: fp.text },
});
