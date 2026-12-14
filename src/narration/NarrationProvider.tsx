import AsyncStorage from '@react-native-async-storage/async-storage';
import { setAudioModeAsync, useAudioPlayer } from 'expo-audio';
import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  useSyncExternalStore,
} from 'react';
import { AccessibilityInfo, AppState } from 'react-native';

import { CLIPS } from './clips.generated';
import { NarrationEngine } from './engine';
import { NARRATION_LANGUAGES } from './languages';
import type { NarrationScript, NarrationSegment } from './scripts';

const STORAGE_KEY = 'narration.settings.v1';

/** `languageChosen`: the user has picked a language on the start screen (Begin needs one). */
type Settings = { language: string; languageChosen: boolean };
const DEFAULT_SETTINGS: Settings = { language: NARRATION_LANGUAGES[0]?.code ?? 'en', languageChosen: false };

/**
 * Only treat the app as away when it is in the background. At launch iOS reports
 * "inactive" (or "unknown") before "active", and that change can arrive before
 * anything is listening, which would otherwise leave narration waiting.
 */
const isForeground = (state: string | null | undefined) => state !== 'background';

type NarrationContextValue = {
  engine: NarrationEngine;
  language: string;
  /** Choose the narration language (marks it as chosen). */
  setLanguage: (code: string) => void;
  /** Whether a language has been chosen on the start screen. Remembered between launches. */
  languageChosen: boolean;
  /** Back to first-launch settings: default language, nothing chosen, sound on. */
  resetSettings: () => void;
  /** The user's play/pause choice. Applies across screens; every launch starts playing. */
  paused: boolean;
  /** Turn narration on or off app-wide (the Family Planning "Sound On/Off" button). */
  setPaused: (paused: boolean) => void;
  /** Pause if narrating; otherwise play (resuming where it stopped, or replaying a finished screen). */
  togglePlayback: () => void;
  /** Stop the current screen's narration and wait at its start (restart() plays it again). */
  stopScreen: () => void;
  /** Narrate the current screen from the top (and un-pause). */
  restart: () => void;
  /** True while a screen reader is on; narration is held so the two don't talk over each other. */
  screenReaderOn: boolean;
  /** Narrate a screen from the beginning (called when it gains focus). */
  start: (script: NarrationScript) => void;
  /** Stop narrating (called when the screen loses focus). */
  stop: () => void;
  /** Play a one-off segment, such as an answer confirmation, then carry on with the screen. */
  say: (segment: NarrationSegment) => void;
};

const NarrationContext = createContext<NarrationContextValue | null>(null);

export function NarrationProvider({ children }: { children: ReactNode }) {
  // Frequent status updates keep the progress bar smooth.
  const player = useAudioPlayer(null, { updateInterval: 100 });
  const [engine] = useState(() => new NarrationEngine());
  const [settings, setSettings] = useState<Settings>(DEFAULT_SETTINGS);
  const [paused, setPaused] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [screenReaderOn, setScreenReaderOn] = useState(false);
  const [appActive, setAppActive] = useState(isForeground(AppState.currentState));

  useEffect(() => {
    // Narration should be heard even with the ringer switch off, and should lower (not stop) other audio.
    setAudioModeAsync({ playsInSilentMode: true, interruptionMode: 'duckOthers' }).catch(() => {});
  }, []);

  useEffect(() => {
    engine.attach(player);
    const sub = player.addListener('playbackStatusUpdate', engine.onStatus);
    return () => sub.remove();
  }, [engine, player]);

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((raw) => {
        if (!raw) return;
        // Only the language is remembered; older versions also saved a paused/muted flag, which is ignored.
        const saved = JSON.parse(raw) as Partial<Settings>;
        const known = NARRATION_LANGUAGES.some((l) => l.code === saved.language);
        setSettings({
          language: known && saved.language ? saved.language : DEFAULT_SETTINGS.language,
          // Earlier versions had no explicit choice; a saved language from them counts as chosen.
          languageChosen: known && (saved.languageChosen ?? true),
        });
      })
      .catch(() => {})
      .finally(() => setLoaded(true));
  }, []);

  useEffect(() => {
    AccessibilityInfo.isScreenReaderEnabled().then(setScreenReaderOn).catch(() => {});
    const reader = AccessibilityInfo.addEventListener('screenReaderChanged', setScreenReaderOn);
    const app = AppState.addEventListener('change', (state) => setAppActive(isForeground(state)));
    return () => {
      reader.remove();
      app.remove();
    };
  }, []);

  // Keep the engine in step with the language and with everything that holds narration back.
  useEffect(() => {
    engine.setClips(CLIPS[settings.language] ?? {});
  }, [engine, settings.language]);
  useEffect(() => {
    engine.setBlocked(!loaded || paused || screenReaderOn || !appActive);
  }, [engine, loaded, paused, screenReaderOn, appActive]);

  const save = useCallback((update: (prev: Settings) => Settings) => {
    setSettings((prev) => {
      const next = update(prev);
      AsyncStorage.setItem(STORAGE_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  }, []);

  const setLanguage = useCallback(
    (code: string) => save(() => ({ language: code, languageChosen: true })),
    [save],
  );
  const resetSettings = useCallback(() => {
    save(() => DEFAULT_SETTINGS);
    setPaused(false);
  }, [save]);

  const togglePlayback = useCallback(() => {
    if (engine.state.get().running) setPaused(true);
    else if (paused) setPaused(false);
    else engine.restart();
  }, [engine, paused]);

  const restart = useCallback(() => {
    engine.restart();
    setPaused(false);
  }, [engine]);

  const stopScreen = useCallback(() => engine.stopScreen(), [engine]);
  const start = useCallback((script: NarrationScript) => engine.start(script), [engine]);
  const stop = useCallback(() => engine.stop(), [engine]);
  const say = useCallback((segment: NarrationSegment) => engine.say(segment), [engine]);

  const value = useMemo<NarrationContextValue>(
    () => ({
      engine,
      language: settings.language,
      setLanguage,
      languageChosen: settings.languageChosen,
      resetSettings,
      paused,
      setPaused,
      togglePlayback,
      stopScreen,
      restart,
      screenReaderOn,
      start,
      stop,
      say,
    }),
    [engine, settings, paused, setLanguage, resetSettings, togglePlayback, stopScreen, restart, screenReaderOn, start, stop, say],
  );

  return <NarrationContext.Provider value={value}>{children}</NarrationContext.Provider>;
}

export function useNarration() {
  const value = useContext(NarrationContext);
  if (!value) throw new Error('useNarration must be used inside <NarrationProvider>');
  return value;
}

/** The glowing section and whether narration is running. Re-renders only when those change. */
export function useNarrationState() {
  const { engine } = useNarration();
  return useSyncExternalStore(engine.state.subscribe, engine.state.get);
}

/** 0–1 through the current screen's narration. Updates about ten times a second while playing. */
export function useNarrationProgress() {
  const { engine } = useNarration();
  return useSyncExternalStore(engine.progress.subscribe, engine.progress.get);
}
