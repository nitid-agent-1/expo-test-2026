import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { FamilySubBar, FamilyTopBar } from '@/components/family/FamilyChrome';
import { FamilyFooter } from '@/components/family/FamilyFooter';
import { fp, useFpLayout } from '@/constants/familyPlanning';
import { copy } from '@/copy';
import { useNarration } from '@/narration/NarrationProvider';
import { NarrationScrollView } from '@/narration/NarrationScrollView';
import { NarrationSection } from '@/narration/NarrationSection';
import { introScript } from '@/narration/scripts';
import { useScreenNarration } from '@/narration/useScreenNarration';

/** "Now we'd like to ask you a few questions…": before question 1, with a sound choice. */
export default function IntroScreen() {
  useScreenNarration(introScript);
  const L = useFpLayout();
  const { paused, setPaused } = useNarration();
  const soundOn = !paused;
  const t = copy.familyPlanning.intro;

  const option = (on: boolean) => {
    const selected = soundOn === on;
    return (
      <NarrationSection id={on ? 'familyPlanning.intro.soundOn' : 'familyPlanning.intro.soundOff'} style={styles.half}>
        <Pressable
          accessibilityRole="radio"
          accessibilityState={{ selected }}
          onPress={() => setPaused(!on)}
          style={({ pressed }) => [
            styles.option,
            {
              minHeight: L.tablet ? 80 : 50,
              borderRadius: L.tablet ? 40 : 25,
              gap: L.tablet ? 14 : 8,
            },
            selected && styles.optionSelected,
            pressed && styles.pressed,
          ]}>
          <SymbolView
            name={
              on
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
            size={L.tablet ? 30 : 18}
            tintColor={selected ? fp.white : fp.textMuted}
          />
          <Text
            style={[styles.optionText, { fontSize: L.tablet ? 24 : 14 }, selected && styles.optionTextSelected]}
            numberOfLines={1}
            adjustsFontSizeToFit>
            {on ? t.soundOn : t.soundOff}
          </Text>
        </Pressable>
      </NarrationSection>
    );
  };

  return (
    <View style={styles.screen}>
      <FamilyTopBar />
      <FamilySubBar />
      <NarrationScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: L.gutter,
            paddingTop: L.contentTop,
            gap: L.tablet ? 70 : 36,
            maxWidth: L.maxContentWidth,
          },
        ]}
        noNativeHeader>
        <NarrationSection id="familyPlanning.intro.title" style={{ gap: L.tablet ? 20 : 10 }}>
          <Text style={[styles.title, { fontSize: L.heading, lineHeight: L.headingLine }]} accessibilityRole="header">
            {t.title}
          </Text>
          <Text style={[styles.body, { fontSize: L.subhead, lineHeight: L.subheadLine }]}>{t.body}</Text>
        </NarrationSection>

        <View
          style={[
            styles.soundCard,
            {
              borderRadius: L.cardRadius,
              padding: L.tablet ? 40 : 18,
              gap: L.tablet ? 28 : 16,
            },
          ]}>
          <NarrationSection id="familyPlanning.intro.soundQuestion">
            <Text
              style={[
                styles.soundQuestion,
                {
                  fontSize: L.tablet ? 28 : 17,
                  lineHeight: L.tablet ? 40 : 24,
                },
              ]}>
              {t.soundQuestion}
            </Text>
          </NarrationSection>
          <View style={[styles.toggle, { borderRadius: L.tablet ? 40 : 25 }]} accessibilityRole="radiogroup">
            {option(false)}
            {option(true)}
          </View>
        </View>
      </NarrationScrollView>
      <FamilyFooter
        onBack={() => router.back()}
        onNext={() => router.push({ pathname: '/question/[id]', params: { id: 'q1' } })}
        nextEnabled
        below={
          <NarrationSection id="familyPlanning.intro.time" style={styles.timeRow}>
            <SymbolView
              name={{ ios: 'stopwatch.fill', android: 'timer', web: 'timer' }}
              size={L.tablet ? 30 : 18}
              tintColor={fp.text}
            />
            <Text style={[styles.time, { fontSize: L.tablet ? 18 : 13 }]}>{t.time}</Text>
          </NarrationSection>
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: fp.white },
  scroll: { flex: 1 },
  content: { width: '100%', alignSelf: 'center', paddingBottom: 24 },
  title: { fontFamily: fp.font.bold, color: fp.text },
  body: { fontFamily: fp.font.regular, color: fp.text },
  soundCard: { backgroundColor: fp.barGrey },
  soundQuestion: { fontFamily: fp.font.semibold, color: fp.text },
  toggle: {
    flexDirection: 'row',
    backgroundColor: fp.white,
    borderWidth: 1,
    borderColor: '#BDBDBD',
  },
  half: { flex: 1 },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 10,
  },
  optionSelected: { backgroundColor: fp.green },
  optionText: { fontFamily: fp.font.regular, color: fp.textMuted },
  optionTextSelected: { color: fp.white },
  pressed: { opacity: 0.85 },
  timeRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
    marginTop: 6,
  },
  time: { fontFamily: fp.font.medium, color: fp.text },
});
