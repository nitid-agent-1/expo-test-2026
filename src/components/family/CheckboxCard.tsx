import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fp, useFpLayout } from '@/constants/familyPlanning';

type Props = { label: string; checked: boolean; onPress: () => void };

/**
 * A "check all that apply" answer (questions 30 and 31). Unchecked: light green
 * card with an empty white checkbox. Checked: dark green card, white text, and a
 * white checkbox with a green tick.
 */
export function CheckboxCard({ label, checked, onPress }: Props) {
  const L = useFpLayout();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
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
        checked && styles.cardChecked,
        pressed && styles.pressed,
      ]}>
      <View
        style={[
          styles.box,
          {
            width: L.checkbox,
            height: L.checkbox,
            borderRadius: L.tablet ? 4 : 3,
            borderWidth: L.tablet ? 2.5 : 1.5,
          },
          checked && styles.boxChecked,
        ]}>
        {checked && (
          <SymbolView
            name={{ ios: 'checkmark', android: 'check', web: 'check' }}
            size={L.checkbox * 0.7}
            weight="bold"
            tintColor={fp.green}
          />
        )}
      </View>
      <Text style={[styles.label, { fontSize: L.answerText }, checked && styles.labelChecked]}>{label}</Text>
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
  cardChecked: { backgroundColor: fp.green, borderColor: fp.green },
  pressed: { opacity: 0.85 },
  box: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: fp.white,
    borderColor: fp.text,
  },
  boxChecked: { borderColor: fp.white },
  label: { flexShrink: 1, fontFamily: fp.font.semibold, color: fp.text },
  labelChecked: { color: fp.white },
});
