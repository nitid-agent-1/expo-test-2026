import { router } from 'expo-router';
import type { ReactNode } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { fp, useFpLayout } from '@/constants/familyPlanning';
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
  const L = useFpLayout();
  return (
    <View style={styles.screen}>
      <FamilyTopBar />
      <FamilySubBar />
      <NarrationScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          { paddingHorizontal: L.gutter, paddingTop: L.contentTop, gap: L.sectionGap, maxWidth: L.maxContentWidth },
        ]}
        noNativeHeader>
        <NarrationSection id={`${sectionPrefix}.question`}>
          <Text style={[styles.question, { fontSize: L.heading, lineHeight: L.headingLine }]} accessibilityRole="header">
            {question}
          </Text>
        </NarrationSection>
        <View style={{ gap: L.answerGap }} accessibilityRole="radiogroup">
          {children}
        </View>
        <NarrationSection id={`${sectionPrefix}.tapHint`}>
          <Text style={[styles.hint, { fontSize: L.hint }]}>{copy.familyPlanning.tapHint}</Text>
        </NarrationSection>
      </NarrationScrollView>
      <FamilyFooter onBack={() => router.back()} onNext={onNext} nextEnabled={nextEnabled} percent={percent} />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: fp.white },
  scroll: { flex: 1 },
  // Centred, and no wider than the tablet design, on large screens.
  content: { width: '100%', alignSelf: 'center', paddingBottom: 24 },
  question: { fontFamily: fp.font.bold, color: fp.text },
  hint: { fontFamily: fp.font.italic, color: fp.text },
});
