import { router } from 'expo-router';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { FamilySubBar, FamilyTopBar } from '@/components/family/FamilyChrome';
import { fp } from '@/constants/familyPlanning';
import { copy } from '@/copy';
import { NarrationSection } from '@/narration/NarrationSection';
import { familyPlanningDoneScript } from '@/narration/scripts';
import { useScreenNarration } from '@/narration/useScreenNarration';

/** Placeholder after the first question, until the next questions exist. */
export default function FamilyPlanningDoneScreen() {
  useScreenNarration(familyPlanningDoneScript);
  const insets = useSafeAreaInsets();

  return (
    <View style={styles.screen}>
      <FamilyTopBar />
      <FamilySubBar showHelp={false} />
      <View style={[styles.body, { paddingBottom: Math.max(insets.bottom, 24) }]}>
        <NarrationSection id="familyPlanning.done.message" glowColor={fp.blue} style={styles.message}>
          <Text style={styles.title} accessibilityRole="header">
            {copy.familyPlanning.done.title}
          </Text>
          <Text style={styles.text}>{copy.familyPlanning.done.body}</Text>
        </NarrationSection>
        <NarrationSection id="familyPlanning.done.backHome" glowColor={fp.blue}>
          <Pressable
            accessibilityRole="button"
            onPress={() => router.dismissTo('/')}
            style={({ pressed }) => [styles.button, pressed && styles.pressed]}>
            <Text style={styles.buttonLabel}>{copy.familyPlanning.done.backHome}</Text>
          </Pressable>
        </NarrationSection>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: fp.white },
  body: { flex: 1, paddingHorizontal: 18, paddingTop: 48, gap: 32 },
  message: { gap: 12 },
  title: { fontFamily: fp.font.bold, fontSize: 28, lineHeight: 34, color: fp.text },
  text: { fontFamily: fp.font.regular, fontSize: 18, lineHeight: 26, color: fp.text },
  button: {
    minHeight: 48,
    borderRadius: 6,
    backgroundColor: fp.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.8 },
  buttonLabel: { fontFamily: fp.font.semibold, fontSize: 18, color: fp.white },
});
