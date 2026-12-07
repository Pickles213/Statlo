import '../global.css';
import { useFonts } from 'expo-font';
import { Stack } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect } from 'react';
import { Platform } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { C } from '@/constants/theme';
import { AppProvider } from '@/context/AppContext';

if (Platform.OS !== 'web') void SplashScreen.preventAutoHideAsync().catch(() => {});

export default function Root() {
  const [fontsLoaded, fontError] = useFonts({
    Inter: require('@/assets/fonts/InterVariable.ttf'),
    'IBM Plex Mono': require('@/assets/fonts/IBMPlexMono-Regular.ttf'),
    'Departure Mono': require('@/assets/fonts/DepartureMono-Regular.otf'),
  });

  useEffect(() => {
    if ((fontsLoaded || fontError) && Platform.OS !== 'web') SplashScreen.hide();
  }, [fontsLoaded, fontError]);

  if (!fontsLoaded && !fontError) return null;
  return (
    <SafeAreaProvider>
      <AppProvider>
        <StatusBar style="dark" />
        <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: C.bg }, animation: 'slide_from_right' }}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="activity/[id]" />
        </Stack>
      </AppProvider>
    </SafeAreaProvider>
  );
}
