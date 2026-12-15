import { router } from 'expo-router';
import { useMemo } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FamilySubBar, FamilyTopBar } from '@/components/family/FamilyChrome';
import { fp, useFpLayout } from '@/constants/familyPlanning';
import { chosenOptions, isAnswered, isAsked, QUESTIONS, SUMMARY_GROUPS } from '@/constants/questionnaire';
import { copy, text } from '@/copy';
import { useFamilyPlanningAnswers } from '@/family/FamilyPlanningAnswers';
import { NarrationScrollView } from '@/narration/NarrationScrollView';
import { NarrationSection } from '@/narration/NarrationSection';
import { summaryItemSection, summaryScript } from '@/narration/scripts';
import { useScreenNarration } from '@/narration/useScreenNarration';

/**
 * "Your Family Planning Summary": every question that was asked, grouped by
 * topic, with the answer given and a link to change it. Start Over clears the
 * answers and goes back to question 1.
 */
export default function SummaryScreen() {
  const L = useFpLayout();
  const insets = useSafeAreaInsets();
  const { answers, reset } = useFamilyPlanningAnswers();
  const script = useMemo(() => summaryScript(answers), [answers]);
  useScreenNarration(script);
  const s = copy.familyPlanning.summary;
  const ui = copy.familyPlanning.ui;

  const startOver = () => {
    reset();
    router.dismissAll();
    router.push({ pathname: '/question/[id]', params: { id: 'q1' } });
  };

  const groups = SUMMARY_GROUPS.map((group) => ({
    group,
    questions: QUESTIONS.filter((q) => q.group === group && isAsked(q, answers)),
  })).filter((g) => g.questions.length > 0);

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
            paddingBottom: Math.max(insets.bottom, 24),
            gap: L.tablet ? 44 : 22,
            maxWidth: L.maxContentWidth,
          },
        ]}
        noNativeHeader>
        <NarrationSection id="familyPlanning.summary.title" style={{ gap: L.tablet ? 20 : 10 }}>
          <Text style={[styles.title, { fontSize: L.heading, lineHeight: L.headingLine }]} accessibilityRole="header">
            {s.title}
          </Text>
          <Text style={[styles.body, { fontSize: L.subhead, lineHeight: L.subheadLine }]}>{s.intro}</Text>
        </NarrationSection>

        {groups.map(({ group, questions }) => (
          <View key={group} style={[styles.card, { borderRadius: L.cardRadius }]}>
            <NarrationSection id={`familyPlanning.summary.groups.${group}`}>
              <View
                style={[
                  styles.cardHeader,
                  {
                    paddingHorizontal: L.tablet ? 28 : 14,
                    paddingVertical: L.tablet ? 18 : 10,
                  },
                ]}>
                <Text style={[styles.cardTitle, { fontSize: L.summaryCardTitle }]} accessibilityRole="header">
                  {s.groups[group]}
                </Text>
              </View>
            </NarrationSection>
            <View style={{ padding: L.tablet ? 28 : 14, gap: L.tablet ? 32 : 18 }}>
              {questions.map((q) => {
                const answered = isAnswered(q, answers);
                const said = chosenOptions(q, answers)
                  .map((o) => `“${text(o.label)}”`)
                  .join(', ');
                return (
                  <NarrationSection key={q.id} id={summaryItemSection(q)}>
                    <View style={{ gap: L.tablet ? 8 : 4 }}>
                      <Text
                        style={[
                          styles.question,
                          {
                            fontSize: L.summaryQuestion,
                            lineHeight: L.summaryQuestion * 1.4,
                          },
                        ]}>
                        {text(q.question)}
                      </Text>
                      <Text
                        style={[
                          styles.answer,
                          {
                            fontSize: L.summaryAnswer,
                            lineHeight: L.summaryAnswer * 1.5,
                          },
                        ]}>
                        {answered ? `${ui.youSaidPrefix}${said}` : ui.notAnswered}
                      </Text>
                      <Pressable
                        accessibilityRole="link"
                        accessibilityLabel={`${answered ? ui.editResponse : ui.answerQuestion}: ${text(q.question)}`}
                        hitSlop={8}
                        onPress={() =>
                          router.push({
                            pathname: '/question/[id]',
                            params: { id: q.id, edit: '1' },
                          })
                        }
                        style={({ pressed }) => pressed && styles.pressed}>
                        <Text style={[styles.link, { fontSize: L.summaryLink }]}>
                          {answered ? ui.editResponse : ui.answerQuestion}
                        </Text>
                      </Pressable>
                    </View>
                  </NarrationSection>
                );
              })}
            </View>
          </View>
        ))}

        <View style={[styles.buttons, { gap: L.tablet ? 14 : 10 }]}>
          <NarrationSection id="familyPlanning.summary.startOver" style={styles.half}>
            <Pressable
              accessibilityRole="button"
              onPress={startOver}
              style={({ pressed }) => [
                styles.button,
                styles.outline,
                {
                  minHeight: L.buttonHeight,
                  borderRadius: L.buttonRadius,
                  borderWidth: L.buttonBorder,
                },
                pressed && styles.pressed,
              ]}>
              <Text style={[styles.buttonLabel, styles.outlineLabel, { fontSize: L.buttonLabel }]} numberOfLines={2}>
                {s.startOver}
              </Text>
            </Pressable>
          </NarrationSection>
          <NarrationSection id="familyPlanning.summary.mainMenu" style={styles.half}>
            <Pressable
              accessibilityRole="button"
              onPress={() => router.dismissTo('/')}
              style={({ pressed }) => [
                styles.button,
                styles.filled,
                { minHeight: L.buttonHeight, borderRadius: L.buttonRadius },
                pressed && styles.pressed,
              ]}>
              <Text style={[styles.buttonLabel, styles.filledLabel, { fontSize: L.buttonLabel }]} numberOfLines={2}>
                {s.mainMenu}
              </Text>
            </Pressable>
          </NarrationSection>
        </View>
      </NarrationScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: fp.white },
  scroll: { flex: 1 },
  content: { width: '100%', alignSelf: 'center' },
  title: { fontFamily: fp.font.bold, color: fp.text },
  body: { fontFamily: fp.font.regular, color: fp.text },
  card: {
    backgroundColor: fp.barGrey,
    borderWidth: 1,
    borderColor: '#BDBDBD',
    overflow: 'hidden',
  },
  cardHeader: {
    backgroundColor: fp.cardFill,
    borderBottomWidth: 1,
    borderBottomColor: '#BDBDBD',
  },
  cardTitle: { fontFamily: fp.font.semibold, color: fp.text },
  question: { fontFamily: fp.font.medium, color: fp.text },
  answer: { fontFamily: fp.font.regular, color: fp.text },
  link: {
    fontFamily: fp.font.regular,
    color: fp.green,
    textDecorationLine: 'underline',
  },
  buttons: { flexDirection: 'row' },
  half: { flex: 1 },
  button: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  outline: { borderColor: fp.greenBorder, backgroundColor: fp.white },
  filled: { backgroundColor: fp.green },
  buttonLabel: { fontFamily: fp.font.semibold, textAlign: 'center' },
  outlineLabel: { color: fp.green },
  filledLabel: { color: fp.white },
  pressed: { opacity: 0.8 },
});
