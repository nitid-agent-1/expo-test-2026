import { type ComponentRef, type ReactNode, useEffect, useRef, useState } from 'react';
import { Animated, StyleSheet, type StyleProp, View, type ViewStyle } from 'react-native';

import { useFpLayout } from '@/constants/familyPlanning';

import { useNarrationState } from './NarrationProvider';
import { useScrollReveal } from './NarrationScrollView';

type Props = {
  /** Matches the `section` of a narration segment. */
  id: string;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
};

/**
 * Wraps a block of the screen and marks it while it is narrated with the
 * design's halo: a soft two-tone blue ring just outside the element.
 */
export function NarrationSection({ id, children, style }: Props) {
  const layout = useFpLayout();
  const { activeSection, running } = useNarrationState();
  const active = activeSection === id;
  const scroll = useScrollReveal();
  const ref = useRef<ComponentRef<typeof View>>(null);
  const [glow] = useState(() => new Animated.Value(0));

  useEffect(() => {
    Animated.timing(glow, { toValue: active ? 1 : 0, duration: 180, useNativeDriver: true }).start();
  }, [active, glow]);

  // Keep the section being read on screen: when it starts, and again when narration resumes.
  // Nothing moves while narration is paused.
  useEffect(() => {
    if (active && running && ref.current) scroll?.reveal(ref.current);
  }, [active, running, scroll]);

  // Sampled from the My Family Planning Figma export: a 5pt #B9DFF3 ring against the
  // element with a 3pt #E4F4FD ring outside it, scaled up on tablets.
  const k = layout.halo;
  const outer = 8 * k;
  return (
    <View ref={ref} style={style}>
      {children}
      <Animated.View
        pointerEvents="none"
        style={[styles.ring, { top: -outer, right: -outer, bottom: -outer, left: -outer, opacity: glow }]}>
        <View style={[styles.ring, { borderRadius: 13 * k, borderWidth: 3 * k, borderColor: '#E4F4FD' }]} />
        <View
          style={[
            styles.ring,
            { top: 3 * k, right: 3 * k, bottom: 3 * k, left: 3 * k },
            { borderRadius: 10 * k, borderWidth: 5 * k, borderColor: '#B9DFF3' },
          ]}
        />
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  ring: { position: 'absolute', top: 0, right: 0, bottom: 0, left: 0 },
});
