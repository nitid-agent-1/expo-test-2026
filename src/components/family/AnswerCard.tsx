import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fp } from '@/constants/familyPlanning';

type Props = { label: string; selected: boolean; onPress: () => void };

const CHECK_SIZE = 26;

/**
 * A single-choice answer card. Unselected: light green with an empty space before
 * the text. Selected: dark green, white text, and a white check circle in that space.
 */
export function AnswerCard({ label, selected, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.card, selected && styles.cardSelected, pressed && styles.pressed]}>
      <View style={styles.indicator}>
        {selected && (
          <SymbolView
            name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }}
            size={CHECK_SIZE}
            tintColor={fp.white}
          />
        )}
      </View>
      <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: fp.greenBorder,
    backgroundColor: fp.cardFill,
  },
  cardSelected: { backgroundColor: fp.green, borderColor: fp.green },
  pressed: { opacity: 0.85 },
  indicator: { width: CHECK_SIZE, height: CHECK_SIZE, alignItems: 'center', justifyContent: 'center' },
  label: { flexShrink: 1, fontFamily: fp.font.semibold, fontSize: 17, color: fp.text },
  labelSelected: { color: fp.white },
});
