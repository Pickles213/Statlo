import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { C, S, T } from '@/constants/theme';
import { Eyebrow, Muted, type IconName } from '@/components/ui';
import type { Activity } from '@/lib/activities';

export function ActivityTile({ activity }: { activity: Activity }) {
  return (
    <Link href={`/activity/${activity.id}`} asChild>
      <Pressable
        accessibilityRole="link"
        accessibilityLabel={activity.title}
        style={styles.tile}
      >
        <View style={[styles.icon, { backgroundColor: activity.tone }]}>
          <Ionicons name={activity.icon as IconName} size={20} color={activity.accent} />
        </View>
        <View style={styles.copy}>
          <Eyebrow style={styles.activityNumber}>ACTIVITY 0{activity.id}</Eyebrow>
          <Text style={styles.title}>{activity.title}</Text>
          <Muted style={styles.detail}>{activity.detail}</Muted>
        </View>
        <Ionicons name="arrow-forward" size={17} color={C.subdued} />
      </Pressable>
    </Link>
  );
}

const styles = StyleSheet.create({
  tile: {
    flexDirection: 'row', alignItems: 'center', gap: 12, paddingHorizontal: 14, paddingVertical: 13,
    borderWidth: 1, borderColor: C.line, borderRadius: 10, backgroundColor: C.paper, ...S.panel,
  },
  icon: { width: 40, height: 40, borderRadius: 8, alignItems: 'center', justifyContent: 'center' },
  copy: { flex: 1, minWidth: 0, gap: 2 },
  activityNumber: { fontSize: 10, lineHeight: 15 },
  title: { ...T.label, fontSize: 16, lineHeight: 22 },
  detail: { fontSize: 13, lineHeight: 18 },
});
