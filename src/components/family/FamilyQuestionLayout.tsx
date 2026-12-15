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
  /** Optional text under the question (question 22). */
  subtitle?: string;
  /** Show "Tap answer to hear the answer read aloud again." below the answers. */
  showHint?: boolean;
  /** Single choice ("radiogroup") or multiple choice (no group role). */
  multiple?: boolean;
  /** The answer cards, each wrapped in its own NarrationSection. */
  children: ReactNode;
  nextEnabled: boolean;
  onNext: () => void;
  /** Overall questionnaire progress, 0–100. */
  percent: number;
};

/** The shared layout of a My Family Planning question screen. */
export function FamilyQuestionLayout({
  sectionPrefix,
  question,
  subtitle,
  showHint = true,
  multiple = false,
  children,
  nextEnabled,
  onNext,
  percent,
}: Props) {
  const L = useFpLayout();
  return (
    <View style={styles.screen}>
      <FamilyTopBar />
      <FamilySubBar />
      <NarrationScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: L.gutter,
            paddingTop: L.contentTop,
            gap: L.sectionGap,
            maxWidth: L.maxContentWidth,
          },
        ]}
        noNativeHeader>
        <View style={{ gap: L.tablet ? 20 : 12 }}>
          <NarrationSection id={`${sectionPrefix}.question`}>
            <Text
              style={[styles.question, { fontSize: L.heading, lineHeight: L.headingLine }]}
              accessibilityRole="header">
              {question}
            </Text>
          </NarrationSection>
          {subtitle !== undefined && (
            <NarrationSection id={`${sectionPrefix}.subtitle`}>
              <Text style={[styles.subtitle, { fontSize: L.subhead, lineHeight: L.subheadLine }]}>{subtitle}</Text>
            </NarrationSection>
          )}
        </View>
        <View
          style={{ gap: multiple ? L.answerGap * 0.7 : L.answerGap }}
          accessibilityRole={multiple ? undefined : 'radiogroup'}>
          {children}
        </View>
        {showHint && (
          <NarrationSection id={`${sectionPrefix}.tapHint`}>
            <Text style={[styles.hint, { fontSize: L.hint }]}>{copy.familyPlanning.tapHint}</Text>
          </NarrationSection>
        )}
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
  subtitle: { fontFamily: fp.font.regular, color: fp.text },
  hint: { fontFamily: fp.font.italic, color: fp.text },
});
