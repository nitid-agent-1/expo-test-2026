import {
  Poppins_400Regular,
  Poppins_400Regular_Italic,
  Poppins_500Medium,
  Poppins_600SemiBold,
  Poppins_700Bold,
  useFonts,
} from '@expo-google-fonts/poppins';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';

import { colors } from '@/constants/theme';
import { copy } from '@/copy';
import { FamilyPlanningAnswersProvider } from '@/family/FamilyPlanningAnswers';
import { HeaderControls } from '@/narration/HeaderControls';
import { NarrationProvider } from '@/narration/NarrationProvider';

export default function RootLayout() {
  // Poppins is used by the My Family Planning screens. Render nothing for the moment it takes to load.
  const [fontsLoaded, fontError] = useFonts({
    Poppins_400Regular,
    Poppins_400Regular_Italic,
    Poppins_500Medium,
    Poppins_600SemiBold,
    Poppins_700Bold,
  });
  if (!fontsLoaded && !fontError) return null;

  return (
    <NarrationProvider>
      <FamilyPlanningAnswersProvider>
        <Stack
          screenOptions={{
            headerTintColor: colors.accent,
            headerTitleStyle: { color: colors.text },
            headerRight: () => <HeaderControls />,
          }}>
          <Stack.Screen name="index" options={{ title: copy.nav.home }} />
          <Stack.Screen name="about" options={{ title: copy.nav.about }} />
          <Stack.Screen name="poem" options={{ title: copy.nav.poem }} />
          <Stack.Screen name="questions" options={{ title: copy.nav.questions }} />
          <Stack.Screen
            name="summary"
            options={{ title: copy.nav.summary, headerBackVisible: false, gestureEnabled: false }}
          />
          <Stack.Screen name="family-planning" options={{ headerShown: false }} />
          <Stack.Screen name="family-planning-effectiveness" options={{ headerShown: false }} />
          <Stack.Screen name="family-planning-done" options={{ headerShown: false, gestureEnabled: false }} />
          <Stack.Screen
            name="family-planning-help"
            options={{
              title: copy.nav.familyPlanningHelp,
              presentation: 'formSheet',
              sheetAllowedDetents: [0.45, 1],
              sheetGrabberVisible: true,
              headerRight: () => null,
            }}
          />
          <Stack.Screen
            name="language"
            options={{
              title: copy.nav.language,
              presentation: 'formSheet',
              sheetAllowedDetents: [0.5, 1],
              sheetGrabberVisible: true,
              headerRight: () => null,
            }}
          />
        </Stack>
      </FamilyPlanningAnswersProvider>
      <StatusBar style="auto" />
    </NarrationProvider>
  );
}
