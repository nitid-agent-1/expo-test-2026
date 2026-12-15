import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fp, useFpLayout } from '@/constants/familyPlanning';
import { copy } from '@/copy';
import { useNarration, useNarrationProgress, useNarrationState } from '@/narration/NarrationProvider';

const HIT_SLOP = 8;

/** Top bar: Home · "My Family Planning" · Sound On/Off, above a blue rule. */
export function FamilyTopBar() {
  const insets = useSafeAreaInsets();
  const L = useFpLayout();
  const { paused, setPaused } = useNarration();
  const soundOn = !paused;

  return (
    <View style={[styles.topBar, { paddingTop: insets.top }]}>
      <View style={[styles.topRow, { height: L.topRowHeight, paddingHorizontal: L.gutter }]}>
        <Pressable
          accessibilityRole="button"
          hitSlop={HIT_SLOP}
          onPress={() => router.dismissTo('/')}
          style={({ pressed }) => [styles.side, { width: L.topLabelSide }, pressed && styles.pressed]}>
          <SymbolView
            name={{ ios: 'house.fill', android: 'home', web: 'home' }}
            size={L.homeIcon}
            tintColor={fp.green}
          />
          <Text style={[styles.label, { fontSize: L.topLabel }]}>{copy.familyPlanning.ui.home}</Text>
        </Pressable>
        <Text style={[styles.appTitle, { fontSize: L.appTitle }]} accessibilityRole="header" numberOfLines={1}>
          {copy.familyPlanning.ui.appTitle}
        </Text>
        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: soundOn }}
          accessibilityLabel={copy.familyPlanning.ui.soundOn}
          accessibilityHint={soundOn ? copy.familyPlanning.ui.soundOnHint : copy.familyPlanning.ui.soundOffHint}
          hitSlop={HIT_SLOP}
          onPress={() => setPaused(soundOn)}
          style={({ pressed }) => [styles.side, styles.right, { width: L.topLabelSide }, pressed && styles.pressed]}>
          <SymbolView
            name={
              soundOn
                ? {
                    ios: 'speaker.wave.2.fill',
                    android: 'volume_up',
                    web: 'volume_up',
                  }
                : {
                    ios: 'speaker.slash.fill',
                    android: 'volume_off',
                    web: 'volume_off',
                  }
            }
            size={L.soundIcon}
            tintColor={fp.green}
          />
          <Text style={[styles.label, { fontSize: L.topLabel }]}>
            {soundOn ? copy.familyPlanning.ui.soundOn : copy.familyPlanning.ui.soundOff}
          </Text>
        </Pressable>
      </View>
      <View style={{ height: L.rule, backgroundColor: fp.blue }} />
    </View>
  );
}

// Fixed bar heights for the waveform (a decorative pattern, not real audio levels).
const WAVE = [
  6, 10, 7, 14, 9, 16, 11, 8, 15, 12, 6, 13, 17, 9, 12, 7, 15, 10, 14, 8, 11, 16, 9, 13, 7, 12, 15, 8, 10, 6,
];

/** Waveform that fills in green, with a knob, as the screen is narrated. */
function Waveform() {
  const L = useFpLayout();
  const progress = useNarrationProgress();
  const filled = Math.round(progress * WAVE.length);
  const percent = Math.round(progress * 100);
  return (
    <View
      style={[styles.wave, { width: L.waveWidth, height: L.waveHeight }]}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={copy.familyPlanning.ui.narrationProgress}
      accessibilityValue={{ min: 0, max: 100, now: percent }}>
      {WAVE.map((h, i) => (
        <View
          key={i}
          style={{
            width: 2 * L.waveBarScale,
            height: h * L.waveBarScale,
            borderRadius: L.waveBarScale,
            backgroundColor: i < filled ? fp.green : fp.waveIdle,
          }}
        />
      ))}
      <View
        style={[
          styles.knob,
          {
            left: `${progress * 100}%`,
            width: L.knob,
            height: L.knob,
            marginLeft: -L.knob / 2,
            borderRadius: L.knob / 2,
          },
        ]}
      />
    </View>
  );
}

type SubBarProps = {
  onBack?: () => void;
  showHelp?: boolean;
  /** An empty bar, as on the start screen. */
  empty?: boolean;
};

/** Control bar: Back · stop/play + waveform · Help. */
export function FamilySubBar({ onBack, showHelp = true, empty = false }: SubBarProps) {
  const L = useFpLayout();
  const { stopScreen, restart } = useNarration();
  const { running } = useNarrationState();

  if (empty) return <View style={[styles.subBar, { height: L.subBarHeight }]} />;

  return (
    <View style={[styles.subBar, { height: L.subBarHeight, paddingHorizontal: L.gutter }]}>
      <Pressable
        accessibilityRole="button"
        hitSlop={HIT_SLOP}
        onPress={onBack ?? (() => router.back())}
        style={({ pressed }) => [styles.side, { width: L.subSide }, pressed && styles.pressed]}>
        <SymbolView
          name={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }}
          size={L.backIcon}
          tintColor={fp.green}
        />
        <Text style={[styles.label, { fontSize: L.subLabel }]}>{copy.familyPlanning.ui.back}</Text>
      </Pressable>

      <View style={styles.player}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={running ? copy.familyPlanning.ui.stop : copy.familyPlanning.ui.play}
          hitSlop={HIT_SLOP}
          onPress={running ? stopScreen : restart}
          style={({ pressed }) => [
            styles.stopButton,
            {
              width: L.stopButton,
              height: L.stopButton,
              borderRadius: L.stopButton / 2,
            },
            pressed && styles.pressed,
          ]}>
          <SymbolView
            name={
              running
                ? { ios: 'stop.fill', android: 'stop', web: 'stop' }
                : { ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' }
            }
            size={L.stopIcon}
            tintColor={fp.green}
          />
        </Pressable>
        <Waveform />
      </View>

      {showHelp ? (
        <Pressable
          accessibilityRole="button"
          hitSlop={HIT_SLOP}
          onPress={() => router.push('/family-planning-help')}
          style={({ pressed }) => [styles.side, styles.right, { width: L.subSide }, pressed && styles.pressed]}>
          <SymbolView
            name={{
              ios: 'questionmark.circle.fill',
              android: 'help',
              web: 'help',
            }}
            size={L.helpIcon}
            tintColor={fp.green}
          />
          <Text style={[styles.label, { fontSize: L.subLabel }]}>{copy.familyPlanning.ui.help}</Text>
        </Pressable>
      ) : (
        <View style={{ width: L.subSide }} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.6 },
  topBar: { backgroundColor: fp.white },
  topRow: { flexDirection: 'row', alignItems: 'center' },
  side: { minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6 },
  right: { justifyContent: 'flex-end' },
  label: { fontFamily: fp.font.bold, color: fp.green },
  appTitle: {
    flex: 1,
    textAlign: 'center',
    fontFamily: fp.font.bold,
    color: fp.green,
  },
  subBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: fp.barGrey,
  },
  player: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  stopButton: {
    borderWidth: 2,
    borderColor: fp.green,
    backgroundColor: fp.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wave: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  knob: { position: 'absolute', backgroundColor: fp.green },
});
