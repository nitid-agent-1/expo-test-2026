import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fp, useFpLayout } from '@/constants/familyPlanning';

type Props = { label: string; selected: boolean; onPress: () => void };

/**
 * A single-choice answer card. Unselected: light green with an empty space before
 * the text. Selected: dark green, white text, and a white check circle in that space.
 */
export function AnswerCard({ label, selected, onPress }: Props) {
  const L = useFpLayout();
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          minHeight: L.cardMinHeight,
          borderRadius: L.cardRadius,
          borderWidth: L.cardBorder,
          paddingHorizontal: L.cardPadding,
          gap: L.tablet ? 20 : 12,
        },
        selected && styles.cardSelected,
        pressed && styles.pressed,
      ]}>
      <View style={[styles.indicator, { width: L.check, height: L.check }]}>
        {selected && (
          <SymbolView
            name={{
              ios: 'checkmark.circle.fill',
              android: 'check_circle',
              web: 'check_circle',
            }}
            size={L.check}
            tintColor={fp.white}
          />
        )}
      </View>
      <Text style={[styles.label, { fontSize: L.answerText }, selected && styles.labelSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    borderColor: fp.greenBorder,
    backgroundColor: fp.cardFill,
  },
  cardSelected: { backgroundColor: fp.green, borderColor: fp.green },
  pressed: { opacity: 0.85 },
  indicator: { alignItems: 'center', justifyContent: 'center' },
  label: { flexShrink: 1, fontFamily: fp.font.semibold, color: fp.text },
  labelSelected: { color: fp.white },
});
