import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';

import { fp } from '@/constants/familyPlanning';
import { copy } from '@/copy';
import { useNarration, useNarrationProgress, useNarrationState } from '@/narration/NarrationProvider';

const HIT_SLOP = 8;

/** Top bar: Home · "My Family Planning" · Sound On/Off, above a blue rule. */
export function FamilyTopBar() {
  const insets = useSafeAreaInsets();
  const { paused, setPaused } = useNarration();
  const soundOn = !paused;

  return (
    <View style={[styles.topBar, { paddingTop: insets.top }]}>
      <View style={styles.topRow}>
        <Pressable
          accessibilityRole="button"
          hitSlop={HIT_SLOP}
          onPress={() => router.dismissTo('/')}
          style={({ pressed }) => [styles.topSide, pressed && styles.pressed]}>
          <SymbolView name={{ ios: 'house.fill', android: 'home', web: 'home' }} size={24} tintColor={fp.green} />
          <Text style={styles.topLabel}>{copy.familyPlanning.ui.home}</Text>
        </Pressable>
        <Text style={styles.appTitle} accessibilityRole="header" numberOfLines={1}>
          {copy.familyPlanning.ui.appTitle}
        </Text>
        <Pressable
          accessibilityRole="switch"
          accessibilityState={{ checked: soundOn }}
          accessibilityLabel={copy.familyPlanning.ui.soundOn}
          accessibilityHint={soundOn ? copy.familyPlanning.ui.soundOnHint : copy.familyPlanning.ui.soundOffHint}
          hitSlop={HIT_SLOP}
          onPress={() => setPaused(soundOn)}
          style={({ pressed }) => [styles.topSide, styles.topRight, pressed && styles.pressed]}>
          <SymbolView
            name={
              soundOn
                ? { ios: 'speaker.wave.2.fill', android: 'volume_up', web: 'volume_up' }
                : { ios: 'speaker.slash.fill', android: 'volume_off', web: 'volume_off' }
            }
            size={20}
            tintColor={fp.green}
          />
          <Text style={styles.topLabel}>{soundOn ? copy.familyPlanning.ui.soundOn : copy.familyPlanning.ui.soundOff}</Text>
        </Pressable>
      </View>
      <View style={styles.blueRule} />
    </View>
  );
}

// Fixed bar heights for the waveform (a decorative pattern, not real audio levels).
const WAVE = [6, 10, 7, 14, 9, 16, 11, 8, 15, 12, 6, 13, 17, 9, 12, 7, 15, 10, 14, 8, 11, 16, 9, 13, 7, 12, 15, 8, 10, 6];

/** Waveform that fills in green, with a knob, as the screen is narrated. */
function Waveform() {
  const progress = useNarrationProgress();
  const filled = Math.round(progress * WAVE.length);
  const percent = Math.round(progress * 100);
  return (
    <View
      style={styles.wave}
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={copy.familyPlanning.ui.narrationProgress}
      accessibilityValue={{ min: 0, max: 100, now: percent }}>
      {WAVE.map((h, i) => (
        <View key={i} style={[styles.waveBar, { height: h, backgroundColor: i < filled ? fp.green : fp.waveIdle }]} />
      ))}
      <View style={[styles.knob, { left: `${progress * 100}%` }]} />
    </View>
  );
}

type SubBarProps = { onBack?: () => void; showHelp?: boolean };

/** Control bar: Back · stop/play + waveform · Help. */
export function FamilySubBar({ onBack, showHelp = true }: SubBarProps) {
  const { stopScreen, restart } = useNarration();
  const { running } = useNarrationState();

  return (
    <View style={styles.subBar}>
      <Pressable
        accessibilityRole="button"
        hitSlop={HIT_SLOP}
        onPress={onBack ?? (() => router.back())}
        style={({ pressed }) => [styles.subSide, pressed && styles.pressed]}>
        <SymbolView name={{ ios: 'arrow.left', android: 'arrow_back', web: 'arrow_back' }} size={18} tintColor={fp.green} />
        <Text style={styles.subLabel}>{copy.familyPlanning.ui.back}</Text>
      </Pressable>

      <View style={styles.player}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={running ? copy.familyPlanning.ui.stop : copy.familyPlanning.ui.play}
          hitSlop={HIT_SLOP}
          onPress={running ? stopScreen : restart}
          style={({ pressed }) => [styles.stopButton, pressed && styles.pressed]}>
          <SymbolView
            name={
              running
                ? { ios: 'stop.fill', android: 'stop', web: 'stop' }
                : { ios: 'play.fill', android: 'play_arrow', web: 'play_arrow' }
            }
            size={14}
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
          style={({ pressed }) => [styles.subSide, styles.subRight, pressed && styles.pressed]}>
          <SymbolView
            name={{ ios: 'questionmark.circle.fill', android: 'help', web: 'help' }}
            size={26}
            tintColor={fp.green}
          />
          <Text style={styles.subLabel}>{copy.familyPlanning.ui.help}</Text>
        </Pressable>
      ) : (
        <View style={styles.subSide} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  pressed: { opacity: 0.6 },
  topBar: { backgroundColor: fp.white },
  topRow: { height: 48, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 16 },
  topSide: { width: 92, minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6 },
  topRight: { justifyContent: 'flex-end' },
  topLabel: { fontFamily: fp.font.semibold, fontSize: 12, color: fp.green },
  appTitle: { flex: 1, textAlign: 'center', fontFamily: fp.font.semibold, fontSize: 16, color: fp.green },
  blueRule: { height: 4, backgroundColor: fp.blue },
  subBar: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    backgroundColor: fp.barGrey,
  },
  subSide: { width: 72, minHeight: 44, flexDirection: 'row', alignItems: 'center', gap: 6 },
  subRight: { justifyContent: 'flex-end' },
  subLabel: { fontFamily: fp.font.semibold, fontSize: 12, color: fp.green },
  player: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6 },
  stopButton: {
    width: 30,
    height: 30,
    borderRadius: 15,
    borderWidth: 2,
    borderColor: fp.green,
    backgroundColor: fp.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  wave: { width: 104, height: 24, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  waveBar: { width: 2, borderRadius: 1 },
  knob: {
    position: 'absolute',
    width: 10,
    height: 10,
    marginLeft: -5,
    borderRadius: 5,
    backgroundColor: fp.green,
  },
});
