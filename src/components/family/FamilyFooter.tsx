import { SymbolView } from 'expo-symbols';
import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fp, useFpLayout } from '@/constants/familyPlanning';
import { copy, format } from '@/copy';

type Props = {
  onBack: () => void;
  onNext: () => void;
  nextEnabled: boolean;
  /** Overall questionnaire progress, 0–100. Leave out to hide the progress bar. */
  percent?: number;
  /** Shown under the buttons instead of the progress bar (the intro's time note). */
  below?: ReactNode;
};

/** Back / Next buttons and the questionnaire progress bar. */
export function FamilyFooter({ onBack, onNext, nextEnabled, percent, below }: Props) {
  const insets = useSafeAreaInsets();
  const L = useFpLayout();
  const label = percent === undefined ? '' : format(copy.familyPlanning.ui.progress, { percent });
  const button = { minHeight: L.buttonHeight, borderRadius: L.buttonRadius };
  return (
    <View style={[styles.footer, { paddingBottom: Math.max(insets.bottom, 16) }]}>
      {/* Same width cap and side padding as the screen content above, so the edges line up. */}
      <View
        style={[
          styles.inner,
          {
            maxWidth: L.maxContentWidth,
            paddingHorizontal: L.gutter,
            gap: L.tablet ? 16 : 10,
          },
        ]}>
        <View style={[styles.buttons, { gap: L.tablet ? 14 : 10 }]}>
          <Pressable
            accessibilityRole="button"
            onPress={onBack}
            style={({ pressed }) => [
              styles.button,
              button,
              styles.back,
              { borderWidth: L.buttonBorder },
              pressed && styles.pressed,
            ]}>
            <SymbolView
              name={{
                ios: 'arrow.left',
                android: 'arrow_back',
                web: 'arrow_back',
              }}
              size={L.buttonIcon}
              tintColor={fp.green}
            />
            <Text style={[styles.buttonLabel, styles.backLabel, { fontSize: L.buttonLabel }]}>
              {copy.familyPlanning.ui.back}
            </Text>
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: !nextEnabled }}
            disabled={!nextEnabled}
            onPress={onNext}
            style={({ pressed }) => [
              styles.button,
              button,
              nextEnabled ? styles.next : styles.nextDisabled,
              pressed && styles.pressed,
            ]}>
            <Text style={[styles.buttonLabel, styles.nextLabel, { fontSize: L.buttonLabel }]}>
              {copy.familyPlanning.ui.next}
            </Text>
            <SymbolView
              name={{
                ios: 'arrow.right',
                android: 'arrow_forward',
                web: 'arrow_forward',
              }}
              size={L.buttonIcon}
              tintColor={fp.white}
            />
          </Pressable>
        </View>
        {below}
        {percent !== undefined && (
          <>
            <View
              style={[styles.track, { height: L.progressHeight }]}
              accessible
              accessibilityRole="progressbar"
              accessibilityLabel={label}
              accessibilityValue={{ min: 0, max: 100, now: percent }}>
              <View style={[styles.fill, { width: `${Math.max(percent, 3)}%` }]} />
            </View>
            <Text
              style={[styles.progressLabel, { fontSize: L.progressLabel }]}
              importantForAccessibility="no"
              accessibilityElementsHidden>
              {label}
            </Text>
          </>
        )}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  footer: { paddingTop: 12, backgroundColor: fp.white },
  inner: { width: '100%', alignSelf: 'center' },
  buttons: { flexDirection: 'row' },
  button: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  back: { borderColor: fp.greenBorder, backgroundColor: fp.white },
  next: { backgroundColor: fp.green },
  nextDisabled: { backgroundColor: fp.disabled },
  pressed: { opacity: 0.8 },
  buttonLabel: { fontFamily: fp.font.semibold },
  backLabel: { color: fp.green },
  nextLabel: { color: fp.white },
  track: {
    marginTop: 8,
    borderRadius: 3,
    borderWidth: 1,
    borderColor: fp.textMuted,
    backgroundColor: fp.white,
    overflow: 'hidden',
  },
  fill: { height: '100%', backgroundColor: fp.blue, borderRadius: 2 },
  progressLabel: {
    textAlign: 'center',
    fontFamily: fp.font.regular,
    color: fp.text,
  },
});
