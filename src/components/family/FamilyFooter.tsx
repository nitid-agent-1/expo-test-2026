import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fp } from '@/constants/familyPlanning';
import { copy, format } from '@/copy';

type Props = {
  onBack: () => void;
  onNext: () => void;
  nextEnabled: boolean;
  /** Overall questionnaire progress, 0–100. */
  percent: number;
};

/** Back / Next buttons and the questionnaire progress bar. */
export function FamilyFooter({ onBack, onNext, nextEnabled, percent }: Props) {
  const insets = useSafeAreaInsets();
  const label = format(copy.familyPlanning.ui.progress, { percent });
  return (
    <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
      <View style={styles.buttons}>
        <Pressable
          accessibilityRole="button"
          onPress={onBack}
          style={({ pressed }) => [styles.button, styles.back, pressed && styles.pressed]}>
          <SymbolView name={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }} size={18} tintColor={fp.green} />
          <Text style={[styles.buttonLabel, styles.backLabel]}>{copy.familyPlanning.ui.back}</Text>
        </Pressable>
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ disabled: !nextEnabled }}
          disabled={!nextEnabled}
          onPress={onNext}
          style={({ pressed }) => [
            styles.button,
            nextEnabled ? styles.next : styles.nextDisabled,
            pressed && styles.pressed,
          ]}>
          <Text style={[styles.buttonLabel, styles.nextLabel]}>{copy.familyPlanning.ui.next}</Text>
          <SymbolView name={{ ios: 'arrow.right', android: 'arrow_forward', web: 'arrow_forward' }} size={18} tintColor={fp.white} />
        </Pressable>
      </View>
      <View
        style={styles.track}
        accessible
        accessibilityRole="progressbar"
        accessibilityLabel={label}
        accessibilityValue={{ min: 0, max: 100, now: percent }}>
        <View style={[styles.fill, { width: `${Math.max(percent, 3)}%` }]} />
      </View>
      <Text style={styles.progressLabel} importantForAccessibility="no" accessibilityElementsHidden>
        {label}
      </Text>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: { paddingHorizontal: 18, paddingTop: 12, gap: 10, backgroundColor: fp.white },
  buttons: { flexDirection: 'row', gap: 10 },
  button: {
    flex: 1,
    minHeight: 48,
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  back: { borderWidth: 1.5, borderColor: fp.greenBorder, backgroundColor: fp.white },
  next: { backgroundColor: fp.green },
  nextDisabled: { backgroundColor: fp.disabled },
  pressed: { opacity: 0.8 },
  buttonLabel: { fontFamily: fp.font.semibold, fontSize: 18 },
  backLabel: { color: fp.green },
  nextLabel: { color: fp.white },
  track: {
    marginTop: 8,
    height: 12,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: fp.textMuted,
    backgroundColor: fp.white,
    overflow: 'hidden',
  },
  fill: { height: '100%', backgroundColor: fp.blue, borderRadius: 2 },
  progressLabel: { textAlign: 'center', fontFamily: fp.font.regular, fontSize: 11, color: fp.text },
});
