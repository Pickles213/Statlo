import { Link } from 'expo-router';
import React from 'react';
import { KeyboardAvoidingView, Platform, Pressable, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { SiteHeader } from '@/components/SiteHeader';
import { Eyebrow } from '@/components/ui';
import { C, T } from '@/constants/theme';
import { activities, type Id } from '@/lib/activities';

export function StudyPage({
  children, rail, scrollRef,
}: {
  children: React.ReactNode;
  rail?: React.ReactNode;
  scrollRef?: React.Ref<React.ComponentRef<typeof ScrollView>>;
}) {
  const sideBySide = useWindowDimensions().width >= 1000 && !!rail;
  const { bottom } = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.page}>
      <SiteHeader />
      <View style={[styles.viewport, sideBySide && styles.wideLayout]}>
        {sideBySide && <View style={styles.rail}>{rail}</View>}
        <ScrollView
          ref={scrollRef}
          style={styles.scroll}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{ paddingBottom: Math.max(bottom, 24) + 24 }}
        >
          <View style={[styles.content, sideBySide && styles.wideContent]}>{children}</View>
        </ScrollView>
      </View>
    </KeyboardAvoidingView>
  );
}

export function ActivityRail({ current }: { current?: Id }) {
  return (
    <View style={styles.railGroups}>
      {['LECTURE 06', 'LECTURE 07', 'LECTURE 08'].map(lecture => (
        <View key={lecture} style={styles.railGroup}>
          <Eyebrow>{lecture}</Eyebrow>
          {activities.filter(activity => activity.chip === lecture).map(activity => (
            <Link key={activity.id} href={`/activity/${activity.id}`} asChild>
              <Pressable
                accessibilityRole="link"
                accessibilityState={{ selected: activity.id === current }}
                style={activity.id === current ? StyleSheet.flatten([styles.railLink, styles.currentLink]) : styles.railLink}
              >
                <View style={[styles.dot, activity.id === current && styles.currentDot]} />
                <Text style={styles.railText}>{activity.short}</Text>
              </Pressable>
            </Link>
          ))}
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: C.bg },
  viewport: { flex: 1 },
  wideLayout: { width: '100%', maxWidth: 1100, alignSelf: 'center', flexDirection: 'row', gap: 44, paddingLeft: 24, paddingRight: 18 },
  scroll: { flex: 1, minWidth: 0 },
  content: {
    alignSelf: 'center', width: '100%', maxWidth: 800, paddingHorizontal: 24, paddingTop: 42,
  },
  wideContent: { maxWidth: undefined, paddingHorizontal: 6, paddingTop: 46 },
  rail: { width: 200, paddingTop: 49, paddingRight: 12 },
  railGroups: { gap: 24 },
  railGroup: { gap: 3 },
  railLink: { minHeight: 38, paddingHorizontal: 8, borderRadius: 8, flexDirection: 'row', alignItems: 'center', gap: 8 },
  currentLink: { backgroundColor: C.blueWash },
  dot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#cbc9c4' },
  currentDot: { backgroundColor: C.blue },
  railText: { ...T.body, color: C.text, fontSize: 13, lineHeight: 18, flex: 1 },
});
