import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fp } from '@/constants/familyPlanning';

type Props = { label: string; selected: boolean; onPress: () => void };

/** A single-choice answer: light green card with a radio indicator in the left margin. */
export function AnswerCard({ label, selected, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.card, selected && styles.cardSelected, pressed && styles.pressed]}>
      <View style={[styles.radio, selected && styles.radioSelected]}>{selected && <View style={styles.dot} />}</View>
      <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 20,
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: fp.greenBorder,
    backgroundColor: fp.cardFill,
  },
  cardSelected: { backgroundColor: fp.green, borderColor: fp.green },
  pressed: { opacity: 0.85 },
  radio: {
    width: 22,
    height: 22,
    borderRadius: 11,
    borderWidth: 2,
    borderColor: fp.green,
    backgroundColor: fp.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioSelected: { borderColor: fp.white },
  dot: { width: 10, height: 10, borderRadius: 5, backgroundColor: fp.green },
  label: { flexShrink: 1, fontFamily: fp.font.semibold, fontSize: 17, color: fp.text },
  labelSelected: { color: fp.white },
});
