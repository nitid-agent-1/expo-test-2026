import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fp } from '@/constants/familyPlanning';
import { copy, format } from '@/copy';

const LEVEL_COLOR = { 3: fp.levelHigh, 2: fp.levelMedium, 1: fp.levelLow } as const;
const CHECK_SIZE = 26;

type Props = {
  label: string;
  /** How many of the three dots this answer fills (3 = most important). */
  level: 1 | 2 | 3;
  selected: boolean;
  onPress: () => void;
};

/**
 * An importance answer: a coloured block on the left (darker = more important),
 * the label, and 1–3 filled dots on the right. Selected: dark green card, a white
 * check replaces the block, filled dots turn mint and empty dots become white rings.
 */
export function ImportanceCard({ label, level, selected, onPress }: Props) {
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={format(copy.familyPlanning.ui.levelOf, { label, level })}
      onPress={onPress}
      style={({ pressed }) => [styles.card, selected && styles.cardSelected, pressed && styles.pressed]}>
      <View style={[styles.block, { backgroundColor: selected ? fp.green : LEVEL_COLOR[level] }, selected && styles.blockSelected]}>
        {selected && (
          <SymbolView
            name={{ ios: 'checkmark.circle.fill', android: 'check_circle', web: 'check_circle' }}
            size={CHECK_SIZE}
            tintColor={fp.white}
          />
        )}
      </View>
      <Text style={[styles.label, selected && styles.labelSelected]}>{label}</Text>
      <View style={styles.dots}>
        {[1, 2, 3].map((n) => {
          const filled = n <= level;
          return (
            <View
              key={n}
              style={[
                styles.dot,
                selected
                  ? filled
                    ? styles.dotMint
                    : styles.dotRingWhite
                  : filled
                    ? styles.dotFilled
                    : styles.dotRing,
              ]}
            />
          );
        })}
      </View>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  card: {
    minHeight: 50,
    flexDirection: 'row',
    alignItems: 'stretch',
    borderRadius: 6,
    borderWidth: 1.5,
    borderColor: fp.greenBorder,
    backgroundColor: fp.white,
    overflow: 'hidden',
  },
  cardSelected: { backgroundColor: fp.green, borderColor: fp.green },
  pressed: { opacity: 0.85 },
  block: {
    width: 38,
    alignItems: 'center',
    justifyContent: 'center',
    borderRightWidth: 1.5,
    borderRightColor: fp.greenBorder,
  },
  blockSelected: { width: 52, borderRightWidth: 0 },
  label: {
    flex: 1,
    alignSelf: 'center',
    paddingVertical: 12,
    paddingHorizontal: 18,
    fontFamily: fp.font.semibold,
    fontSize: 17,
    color: fp.text,
  },
  labelSelected: { color: fp.white, paddingLeft: 4 },
  dots: { flexDirection: 'row', alignItems: 'center', gap: 9, paddingRight: 16 },
  dot: { width: 16, height: 16, borderRadius: 8 },
  dotFilled: { backgroundColor: fp.text },
  dotRing: { borderWidth: 1.5, borderColor: fp.text, backgroundColor: fp.white },
  dotMint: { backgroundColor: fp.mint },
  dotRingWhite: { borderWidth: 1.5, borderColor: fp.white },
});
