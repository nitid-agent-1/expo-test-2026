import { router } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';

import { fp, useFpLayout } from '@/constants/familyPlanning';
import { copy } from '@/copy';
import { NarrationSection } from '@/narration/NarrationSection';
import { familyPlanningHelpScript } from '@/narration/scripts';
import { useScreenNarration } from '@/narration/useScreenNarration';

export default function FamilyPlanningHelpScreen() {
  useScreenNarration(familyPlanningHelpScript);
  const L = useFpLayout();

  return (
    <ScrollView
      style={styles.scroll}
      contentContainerStyle={[
        styles.content,
        {
          padding: L.gutter,
          gap: L.tablet ? 40 : 24,
          maxWidth: L.maxContentWidth,
        },
      ]}>
      <NarrationSection id="familyPlanning.help.body">
        <Text style={[styles.body, { fontSize: L.bodyText, lineHeight: L.bodyLine }]}>
          {copy.familyPlanning.help.body}
        </Text>
      </NarrationSection>
      <Pressable
        accessibilityRole="button"
        onPress={() => router.back()}
        style={({ pressed }) => [
          styles.close,
          { minHeight: L.buttonHeight, borderRadius: L.buttonRadius },
          pressed && styles.pressed,
        ]}>
        <Text style={[styles.closeLabel, { fontSize: L.buttonLabel }]}>{copy.familyPlanning.ui.close}</Text>
      </Pressable>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { flex: 1, backgroundColor: fp.white },
  content: { width: '100%', alignSelf: 'center' },
  body: { fontFamily: fp.font.medium, color: fp.text },
  close: {
    backgroundColor: fp.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pressed: { opacity: 0.8 },
  closeLabel: { fontFamily: fp.font.semibold, color: fp.white },
});
