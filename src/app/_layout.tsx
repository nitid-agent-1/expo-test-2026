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

import { fp } from '@/constants/familyPlanning';
import { copy } from '@/copy';
import { FamilyPlanningAnswersProvider } from '@/family/FamilyPlanningAnswers';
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
        {/* Every screen draws the design's own header; only the Help sheet uses a native title bar. */}
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Screen name="index" />
          <Stack.Screen name="family-planning" />
          <Stack.Screen name="family-planning-effectiveness" />
          <Stack.Screen name="family-planning-done" options={{ gestureEnabled: false }} />
          <Stack.Screen
            name="family-planning-help"
            options={{
              headerShown: true,
              title: copy.nav.familyPlanningHelp,
              headerTintColor: fp.green,
              headerTitleStyle: { color: fp.text, fontFamily: fp.font.semibold },
              presentation: 'formSheet',
              sheetAllowedDetents: [0.45, 1],
              sheetGrabberVisible: true,
            }}
          />
        </Stack>
      </FamilyPlanningAnswersProvider>
      <StatusBar style="dark" />
    </NarrationProvider>
  );
}
