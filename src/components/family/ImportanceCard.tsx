import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fp, useFpLayout } from '@/constants/familyPlanning';
import { copy, format } from '@/copy';

/** Block colour by level: the top two of a four-level scale share the darkest green, as in Figma. */
const levelColor = (level: number) => (level >= 3 ? fp.levelHigh : level === 2 ? fp.levelMedium : fp.levelLow);

type Props = {
  label: string;
  /** How many dots this answer fills (the top answer fills them all). */
  level: number;
  /** How many dots the scale has: 3 or 4. */
  max?: number;
  selected: boolean;
  onPress: () => void;
};

/**
 * An importance answer: a coloured block on the left (darker = more important),
 * the label, and filled dots on the right. Selected: dark green card, a white
 * check replaces the block, filled dots turn mint and empty dots become white rings.
 */
export function ImportanceCard({ label, level, max = 3, selected, onPress }: Props) {
  const L = useFpLayout();
  const border = L.tablet ? 3 : 2;
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ selected }}
      accessibilityLabel={format(copy.familyPlanning.ui.levelOf, {
        label,
        level,
        max,
      })}
      onPress={onPress}
      style={({ pressed }) => [
        styles.card,
        {
          minHeight: L.cardMinHeight,
          borderRadius: L.cardRadius,
          borderWidth: border,
        },
        selected && styles.cardSelected,
        pressed && styles.pressed,
      ]}>
      <View
        style={[
          styles.block,
          {
            width: L.levelBlock,
            borderRightWidth: border,
            backgroundColor: selected ? fp.green : levelColor(level),
          },
          selected && { width: L.levelBlockSelected, borderRightWidth: 0 },
        ]}>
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
      <Text
        style={[
          styles.label,
          { fontSize: L.answerText, paddingHorizontal: L.cardPadding + 2 },
          selected && styles.labelSelected,
          selected && { paddingLeft: 4 },
        ]}>
        {label}
      </Text>
      <View style={[styles.dots, { gap: L.dotGap, paddingRight: L.cardPadding }]}>
        {Array.from({ length: max }, (_, i) => i + 1).map((n) => {
          const filled = n <= level;
          return (
            <View
              key={n}
              style={[
                { width: L.dot, height: L.dot, borderRadius: L.dot / 2 },
                selected ? (filled ? styles.dotMint : styles.dotRingWhite) : filled ? styles.dotFilled : styles.dotRing,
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
    flexDirection: 'row',
    alignItems: 'stretch',
    borderColor: fp.green,
    backgroundColor: fp.white,
    overflow: 'hidden',
  },
  cardSelected: { backgroundColor: fp.green, borderColor: fp.green },
  pressed: { opacity: 0.85 },
  block: {
    alignItems: 'center',
    justifyContent: 'center',
    borderRightColor: fp.green,
  },
  label: {
    flex: 1,
    alignSelf: 'center',
    paddingVertical: 12,
    fontFamily: fp.font.semibold,
    color: fp.text,
  },
  labelSelected: { color: fp.white },
  dots: { flexDirection: 'row', alignItems: 'center' },
  dotFilled: { backgroundColor: fp.text },
  dotRing: {
    borderWidth: 1.5,
    borderColor: fp.text,
    backgroundColor: fp.white,
  },
  dotMint: { backgroundColor: fp.mint },
  dotRingWhite: { borderWidth: 1.5, borderColor: fp.white },
});
