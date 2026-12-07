import React from 'react';
import { Tabs } from 'expo-router';
import { C } from '@/constants/theme';

export default function TabLayout() {
  return (
    <Tabs tabBar={() => null} screenOptions={{ headerShown: false, sceneStyle: { backgroundColor: C.bg } }}>
      <Tabs.Screen name="index" options={{ title: 'Statlo' }} />
      <Tabs.Screen name="explore" options={{ title: 'Activities' }} />
      <Tabs.Screen name="history" options={{ title: 'History' }} />
    </Tabs>
  );
}
