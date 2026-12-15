import { Image } from 'expo-image';
import { router } from 'expo-router';
import { SymbolView } from 'expo-symbols';
import { useState } from 'react';
import { Alert, Pressable, StyleSheet, Text, View } from 'react-native';

import { FamilySubBar, FamilyTopBar } from '@/components/family/FamilyChrome';
import { fp, useFpLayout } from '@/constants/familyPlanning';
import { copy } from '@/copy';
import { useFamilyPlanningAnswers } from '@/family/FamilyPlanningAnswers';
import { LANGUAGES_WITH_AUDIO, NARRATION_LANGUAGES } from '@/narration/languages';
import { useNarration } from '@/narration/NarrationProvider';
import { NarrationScrollView } from '@/narration/NarrationScrollView';
import { NarrationSection } from '@/narration/NarrationSection';
import { startScript } from '@/narration/scripts';
import { useScreenNarration } from '@/narration/useScreenNarration';

// Icons from the Figma design ("Keyboard arrow down" and the Begin arrow).
const CHEVRON = require('../../assets/images/figma/keyboard-arrow-down.svg');
const ARROW = require('../../assets/images/figma/keyboard-backspace.svg');

/** Start screen: "Before we get started…": choose a narration language, then Begin. */
export default function StartScreen() {
  useScreenNarration(startScript);
  const L = useFpLayout();
  const { language, languageChosen, setLanguage, resetSettings } = useNarration();
  const { reset: resetAnswers } = useFamilyPlanningAnswers();
  const [open, setOpen] = useState(false);

  const chosenName = languageChosen ? NARRATION_LANGUAGES.find((l) => l.code === language)?.name : undefined;
  const gap = L.tablet ? 100 : 44;

  const begin = () => {
    resetAnswers();
    router.push('/intro');
  };

  const confirmReset = () =>
    Alert.alert(copy.familyPlanning.ui.resetTitle, copy.familyPlanning.ui.resetBody, [
      { text: copy.familyPlanning.ui.cancel, style: 'cancel' },
      {
        text: copy.familyPlanning.ui.resetConfirm,
        style: 'destructive',
        onPress: () => {
          resetAnswers();
          resetSettings();
          setOpen(false);
        },
      },
    ]);

  return (
    <View style={styles.screen}>
      <FamilyTopBar />
      <FamilySubBar empty />
      <NarrationScrollView
        style={styles.scroll}
        contentContainerStyle={[
          styles.content,
          {
            paddingHorizontal: L.gutter,
            paddingTop: L.tablet ? 85 : 40,
            maxWidth: L.maxContentWidth,
          },
        ]}
        noNativeHeader>
        <NarrationSection id="start.title">
          <Text style={[styles.title, { fontSize: L.heading, lineHeight: L.headingLine }]} accessibilityRole="header">
            {copy.start.title}
          </Text>
        </NarrationSection>

        <View style={{ marginTop: gap, gap: L.tablet ? 19 : 10 }}>
          <NarrationSection id="start.selectLanguage">
            <Text nativeID="selectLanguageLabel" style={[styles.label, { fontSize: L.label, lineHeight: L.labelLine }]}>
              {copy.start.selectLanguage}
            </Text>
          </NarrationSection>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={`${copy.start.selectLanguage}: ${chosenName ?? copy.familyPlanning.ui.selectPlaceholder}`}
            accessibilityHint={copy.familyPlanning.ui.chooseLanguageHint}
            accessibilityState={{ expanded: open }}
            onPress={() => setOpen((o) => !o)}
            style={({ pressed }) => [
              styles.field,
              {
                minHeight: L.fieldHeight,
                borderRadius: L.cardRadius,
                borderWidth: L.cardBorder * (L.tablet ? 1 : 1.35),
                paddingLeft: L.tablet ? 43 : 20,
                paddingRight: L.tablet ? 31 : 12,
              },
              pressed && styles.pressed,
            ]}>
            <Text style={[styles.fieldText, { fontSize: L.fieldText }, !chosenName && styles.placeholder]}>
              {chosenName ?? copy.familyPlanning.ui.selectPlaceholder}
            </Text>
            <Image
              source={CHEVRON}
              style={{
                width: L.chevron,
                height: L.chevron,
                transform: [{ rotate: open ? '180deg' : '0deg' }],
              }}
              contentFit="contain"
            />
          </Pressable>

          {open && (
            <View
              style={[styles.list, { borderRadius: L.cardRadius, borderWidth: L.cardBorder }]}
              accessibilityRole="radiogroup">
              {LANGUAGES_WITH_AUDIO.map((l, i) => {
                const selected = languageChosen && l.code === language;
                return (
                  <Pressable
                    key={l.code}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    onPress={() => {
                      setLanguage(l.code);
                      setOpen(false);
                    }}
                    style={({ pressed }) => [
                      styles.option,
                      {
                        minHeight: L.tablet ? 72 : 48,
                        paddingHorizontal: L.tablet ? 43 : 20,
                      },
                      i > 0 && styles.optionDivider,
                      selected && styles.optionSelected,
                      pressed && styles.pressed,
                    ]}>
                    <Text style={[styles.optionText, { fontSize: L.fieldText }, selected && styles.optionTextSelected]}>
                      {l.name}
                    </Text>
                    {selected && (
                      <SymbolView
                        name={{
                          ios: 'checkmark',
                          android: 'check',
                          web: 'check',
                        }}
                        size={L.tablet ? 28 : 18}
                        tintColor={fp.white}
                      />
                    )}
                  </Pressable>
                );
              })}
            </View>
          )}
        </View>

        <NarrationSection id="start.begin" style={{ marginTop: gap }}>
          <Pressable
            accessibilityRole="button"
            accessibilityState={{ disabled: !languageChosen }}
            disabled={!languageChosen}
            onPress={begin}
            style={({ pressed }) => [
              styles.begin,
              { minHeight: L.buttonHeight, borderRadius: L.buttonRadius },
              !languageChosen && styles.beginDisabled,
              pressed && styles.pressed,
            ]}>
            <Text style={[styles.beginLabel, { fontSize: L.buttonLabel }]}>{copy.start.begin}</Text>
            {/* The design's backspace arrow, turned to point right. */}
            <Image
              source={ARROW}
              style={{
                width: L.buttonIcon,
                height: L.buttonIcon,
                transform: [{ rotate: '180deg' }],
              }}
              contentFit="contain"
            />
          </Pressable>
        </NarrationSection>

        <Pressable
          accessibilityRole="button"
          onPress={confirmReset}
          hitSlop={10}
          style={({ pressed }) => [styles.reset, { marginTop: L.tablet ? 50 : 28 }, pressed && styles.pressed]}>
          <Text style={[styles.resetLabel, { fontSize: L.label, lineHeight: L.labelLine }]}>
            {copy.familyPlanning.ui.resetApp}
          </Text>
        </Pressable>
      </NarrationScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: fp.white },
  scroll: { flex: 1 },
  content: { width: '100%', alignSelf: 'center', paddingBottom: 40 },
  pressed: { opacity: 0.8 },
  title: { fontFamily: fp.font.bold, color: fp.text },
  label: { fontFamily: fp.font.semibold, color: fp.green },
  field: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderColor: fp.green,
    backgroundColor: fp.white,
  },
  fieldText: { flexShrink: 1, fontFamily: fp.font.regular, color: fp.text },
  placeholder: { color: fp.disabled },
  list: {
    borderColor: fp.green,
    backgroundColor: fp.white,
    overflow: 'hidden',
  },
  option: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  optionDivider: { borderTopWidth: 1, borderTopColor: fp.cardFill },
  optionSelected: { backgroundColor: fp.green },
  optionText: { fontFamily: fp.font.medium, color: fp.text },
  optionTextSelected: { color: fp.white },
  begin: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: fp.green,
  },
  beginDisabled: { backgroundColor: fp.disabled },
  beginLabel: { fontFamily: fp.font.semibold, color: fp.white },
  reset: { alignSelf: 'center' },
  resetLabel: {
    fontFamily: fp.font.semibold,
    color: fp.green,
    textDecorationLine: 'underline',
  },
});
