import { Image } from 'expo-image';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { fp, useFpLayout } from '@/constants/familyPlanning';
import type { MethodId } from '@/constants/questionnaire';

// Pictures from the Figma design (question 22), with their white backgrounds removed.
const PICTURES: Record<MethodId, number> = {
  internalCondom: require('../../../assets/images/figma/methods/internal-condom.png'),
  maleCondom: require('../../../assets/images/figma/methods/male-condom.png'),
  pill: require('../../../assets/images/figma/methods/pill.png'),
  injection: require('../../../assets/images/figma/methods/injection.png'),
  implant: require('../../../assets/images/figma/methods/implant.png'),
  iud: require('../../../assets/images/figma/methods/iud.png'),
  sterilization: require('../../../assets/images/figma/methods/sterilization.png'),
  never: require('../../../assets/images/figma/methods/never.svg'),
};

type Props = {
  method: MethodId;
  label: string;
  checked: boolean;
  onPress: () => void;
  size: number;
};

/**
 * A method in the "methods you've used" grid: a square picture with its name
 * below. Selected: light green fill, as in Figma, plus a check badge so the
 * choice doesn't rely on colour alone. "I've never used a method" has no frame
 * until it is chosen.
 */
export function MethodTile({ method, label, checked, onPress, size }: Props) {
  const L = useFpLayout();
  const frameless = method === 'never' && !checked;
  const badge = L.tablet ? 40 : 24;
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked }}
      accessibilityLabel={label}
      onPress={onPress}
      style={({ pressed }) => [styles.tile, { width: size, gap: L.tablet ? 14 : 8 }, pressed && styles.pressed]}>
      <View
        style={[
          styles.frame,
          {
            width: size,
            height: size,
            borderRadius: L.cardRadius,
            borderWidth: L.cardBorder,
          },
          checked && styles.frameChecked,
          frameless && styles.frameless,
        ]}>
        <Image source={PICTURES[method]} style={styles.picture} contentFit="contain" />
        {checked && (
          <View
            style={[
              styles.badge,
              {
                width: badge,
                height: badge,
                borderRadius: badge / 2,
                top: 6,
                right: 6,
              },
            ]}>
            <SymbolView
              name={{ ios: 'checkmark', android: 'check', web: 'check' }}
              size={badge * 0.6}
              weight="bold"
              tintColor={fp.white}
            />
          </View>
        )}
      </View>
      <Text style={[styles.label, { fontSize: L.tileLabel, lineHeight: L.tileLabelLine }]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  tile: { alignItems: 'center' },
  pressed: { opacity: 0.85 },
  frame: {
    borderColor: fp.green,
    backgroundColor: fp.white,
    overflow: 'hidden',
    padding: 4,
  },
  frameChecked: { backgroundColor: fp.cardFill },
  frameless: { borderColor: 'transparent' },
  picture: { flex: 1 },
  badge: {
    position: 'absolute',
    backgroundColor: fp.green,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { fontFamily: fp.font.bold, color: fp.green, textAlign: 'center' },
});
