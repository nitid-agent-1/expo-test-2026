import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { fp } from '@/constants/familyPlanning';
import { copy } from '@/copy';
import { NarrationScrollView } from '@/narration/NarrationScrollView';
import { NarrationSection } from '@/narration/NarrationSection';

import { FamilySubBar, FamilyTopBar } from './FamilyChrome';
import { FamilyFooter } from './FamilyFooter';

type Props = {
  /** Narration section prefix for this screen, e.g. "familyPlanning.effectiveness". */
  sectionPrefix: string;
  question: string;
  /** The answer cards, each wrapped in its own NarrationSection. */
  children: ReactNode;
  nextEnabled: boolean;
  onNext: () => void;
  /** Overall questionnaire progress, 0–100. */
  percent: number;
};

/** The shared layout of a My Family Planning question screen. */
export function FamilyQuestionLayout({ sectionPrefix, question, children, nextEnabled, onNext, percent }: Props) {
  return (
    <View style={styles.screen}>
      <FamilyTopBar />
      <FamilySubBar />
      <NarrationScrollView style={styles.scroll} contentContainerStyle={styles.content} noNativeHeader>
        <NarrationSection id={`${sectionPrefix}.question`} variant="halo">
          <Text style={styles.question} accessibilityRole="header">
            {question}
          </Text>
        </NarrationSection>
        <View style={styles.answers} accessibilityRole="radiogroup">
          {children}
        </View>
        <NarrationSection id={`${sectionPrefix}.tapHint`} variant="halo">
          <Text style={styles.hint}>{copy.familyPlanning.tapHint}</Text>
        </NarrationSection>
      </NarrationScrollView>
      <FamilyFooter onBack={() => router.back()} onNext={onNext} nextEnabled={nextEnabled} percent={percent} />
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
