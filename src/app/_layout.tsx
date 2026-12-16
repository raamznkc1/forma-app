import { Archivo_800ExtraBold, Archivo_900Black } from '@expo-google-fonts/archivo';
import {
  SpaceGrotesk_400Regular,
  SpaceGrotesk_500Medium,
  SpaceGrotesk_700Bold,
} from '@expo-google-fonts/space-grotesk';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { useEffect, useState } from 'react';
import { ActivityIndicator, useColorScheme, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { applyLang } from '../i18n';
import { setupPwa } from '../lib/pwa';
import { useStore } from '../store/useStore';
import { applyTheme, colors, type Accent } from '../theme';

function useHydrated() {
  const [h, setH] = useState(useStore.persist.hasHydrated());
  useEffect(() => {
    const unsub = useStore.persist.onFinishHydration(() => setH(true));
    setH(useStore.persist.hasHydrated());
    return unsub;
  }, []);
  return h;
}

export default function RootLayout() {
  const [fontsLoaded] = useFonts({
    Archivo_900Black,
    Archivo_800ExtraBold,
    SpaceGrotesk_400Regular,
    SpaceGrotesk_500Medium,
    SpaceGrotesk_700Bold,
  });
  const hydrated = useHydrated();
  const settings = useStore((s) => s.settings);
  const system = useColorScheme();
  const mode = settings.theme === 'system' ? (system === 'light' ? 'light' : 'dark') : settings.theme;

  // Tema & dil render sırasında senkron uygulanır, böylece ilk karede doğru renkler kullanılır
  applyTheme(mode, (settings.accent ?? 'lime') as Accent);
  applyLang(settings.lang);
  setupPwa();

  if (!fontsLoaded || !hydrated) {
    return (
      <View style={{ flex: 1, backgroundColor: colors.bg, alignItems: 'center', justifyContent: 'center' }}>
        <ActivityIndicator color={colors.lime} />
      </View>
    );
  }

  return (
    <SafeAreaProvider>
      <StatusBar style={mode === 'dark' ? 'light' : 'dark'} />
      <Stack
        key={`${mode}-${settings.lang}-${settings.accent ?? 'lime'}`}
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: colors.bg },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="onboarding" options={{ animation: 'fade' }} />
        <Stack.Screen name="workout" options={{ presentation: 'fullScreenModal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="food-add" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
        <Stack.Screen name="measure" options={{ presentation: 'modal', animation: 'slide_from_bottom' }} />
      </Stack>
    </SafeAreaProvider>
  );
}
