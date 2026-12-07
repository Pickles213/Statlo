import { Ionicons } from '@expo/vector-icons';
import React, { useState } from 'react';
import { Pressable, StyleSheet, TextInput, View } from 'react-native';
import { ActivityTile } from '@/components/ActivityTile';
import { ActivityRail, StudyPage } from '@/components/StudyPage';
import { Callout, ChapterBadge, Eyebrow, Heading, Muted } from '@/components/ui';
import { C, S, T } from '@/constants/theme';
import { activities } from '@/lib/activities';

export default function Explore() {
  const [search, setSearch] = useState('');
  const query = search.trim().toLowerCase();
  const matched = activities.filter(activity =>
    `${activity.title} ${activity.short} ${activity.detail} ${activity.chip}`.toLowerCase().includes(query));
  const lectures = [...new Set(matched.map(activity => activity.chip))];

  return (
    <StudyPage rail={<ActivityRail />}>
      <View style={styles.intro}>
        <ChapterBadge>Engineering Data Analysis</ChapterBadge>
        <Heading level={1}>Explore activities</Heading>
        <Muted>Choose a calculator and start with its sample data or enter your own problem values.</Muted>
      </View>
      <View style={styles.searchBox}>
        <Ionicons name="search-outline" size={18} color={C.subdued} />
        <TextInput
          accessibilityLabel="Search activities"
          value={search}
          onChangeText={setSearch}
          placeholder="Search activities"
          placeholderTextColor={C.muted}
          style={styles.searchInput}
          autoCapitalize="none"
          autoCorrect={false}
          returnKeyType="search"
        />
        {!!search && (
          <Pressable accessibilityRole="button" accessibilityLabel="Clear search" onPress={() => setSearch('')} hitSlop={8}>
            <Ionicons name="close-outline" size={20} color={C.subdued} />
          </Pressable>
        )}
      </View>
      {!!query && (
        <Muted style={styles.matchCount}>
          {matched.length === 0 ? 'No activities match your search.' : `${matched.length} matching ${matched.length === 1 ? 'activity' : 'activities'}`}
        </Muted>
      )}
      {lectures.map(lecture => (
        <View key={lecture} style={styles.group}>
          <Eyebrow>{lecture}</Eyebrow>
          {matched.filter(activity => activity.chip === lecture).map(activity => <ActivityTile key={activity.id} activity={activity} />)}
        </View>
      ))}
      {matched.length > 0 && (
        <Callout icon="information-circle-outline">
          Use an example dataset first, then replace it with the numbers from your assignment.
        </Callout>
      )}
    </StudyPage>
  );
}

const styles = StyleSheet.create({
  intro: { gap: 10, marginBottom: 24 },
  searchBox: {
    flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 13,
    backgroundColor: C.paper, borderWidth: 1, borderColor: C.line, borderRadius: 8, ...S.lightKey,
  },
  searchInput: { ...T.body, flex: 1, minHeight: 44, paddingVertical: 8, color: C.ink },
  group: { gap: 8, marginTop: 24, marginBottom: 16 },
  matchCount: { marginTop: 16, marginBottom: 8 },
});
