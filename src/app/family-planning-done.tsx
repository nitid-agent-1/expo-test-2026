import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FamilySubBar, FamilyTopBar } from '@/components/family/FamilyChrome';
import { fp, useFpLayout } from '@/constants/familyPlanning';
import { copy } from '@/copy';
import { NarrationSection } from '@/narration/NarrationSection';
import { familyPlanningDoneScript } from '@/narration/scripts';
import { useScreenNarration } from '@/narration/useScreenNarration';

/** Placeholder after the last question, until the next questions exist. */
export default function FamilyPlanningDoneScreen() {
  useScreenNarration(familyPlanningDoneScript);
  const insets = useSafeAreaInsets();
  const L = useFpLayout();

  return (
    <View style={styles.screen}>
      <FamilyTopBar />
      <FamilySubBar showHelp={false} />
      <View
        style={[
          styles.body,
          {
            paddingBottom: Math.max(insets.bottom, 24),
            paddingHorizontal: L.gutter,
            paddingTop: L.contentTop,
            gap: L.sectionGap,
            maxWidth: L.maxContentWidth,
          },
        ]}>
        <NarrationSection id="familyPlanning.done.message" style={styles.message}>
          <Text style={[styles.title, { fontSize: L.heading, lineHeight: L.headingLine }]} accessibilityRole="header">
            {copy.familyPlanning.done.title}
          </Text>
          <Text style={[styles.text, { fontSize: L.bodyText, lineHeight: L.bodyLine }]}>{copy.familyPlanning.done.body}</Text>
        </NarrationSection>
        <NarrationSection id="familyPlanning.done.backHome">
          <Pressable
            accessibilityRole="button"
            onPress={() => router.dismissTo('/')}
            style={({ pressed }) => [
              styles.button,
              { minHeight: L.buttonHeight, borderRadius: L.buttonRadius },
              pressed && styles.pressed,
            ]}>
            <Text style={[styles.buttonLabel, { fontSize: L.buttonLabel }]}>{copy.familyPlanning.done.backHome}</Text>
          </Pressable>
        </NarrationSection>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: fp.white },
  body: { flex: 1, width: '100%', alignSelf: 'center' },
  message: { gap: 12 },
  title: { fontFamily: fp.font.bold, color: fp.text },
  text: { fontFamily: fp.font.regular, color: fp.text },
  button: {
    backgroundColor: fp.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.8 },
  buttonLabel: { fontFamily: fp.font.semibold, color: fp.white },
});
