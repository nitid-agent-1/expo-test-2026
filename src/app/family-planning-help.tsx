import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { fp } from '@/constants/familyPlanning';
import { copy } from '@/copy';
import { NarrationSection } from '@/narration/NarrationSection';
import { familyPlanningHelpScript } from '@/narration/scripts';
import { useScreenNarration } from '@/narration/useScreenNarration';

export default function FamilyPlanningHelpScreen() {
  useScreenNarration(familyPlanningHelpScript);

  return (
    <ScrollView style={styles.scroll} contentContainerStyle={styles.content}>
      <NarrationSection id="familyPlanning.help.body" glowColor={fp.blue}>
        <Text style={styles.body}>{copy.familyPlanning.help.body}</Text>
      </NarrationSection>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.back()}
        style={({ pressed }) => [styles.close, pressed && styles.pressed]}>
        <Text style={styles.closeLabel}>{copy.familyPlanning.ui.close}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: fp.white },
  content: { padding: 24, gap: 24 },
  body: { fontFamily: fp.font.medium, fontSize: 18, lineHeight: 27, color: fp.text },
  close: {
    minHeight: 48,
    borderRadius: 6,
    backgroundColor: fp.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.8 },
  closeLabel: { fontFamily: fp.font.semibold, fontSize: 18, color: fp.white },
});
