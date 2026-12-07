import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import React, { useState } from 'react';
import { Modal, Pressable, StyleSheet, Text, View } from 'react-native';
import { StudyPage } from '@/components/StudyPage';
import { ActionButton, Callout, Eyebrow, Frame, Heading, Muted } from '@/components/ui';
import { C, S, T } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { findActivity } from '@/lib/activities';

export default function History() {
  const { history, clearHistory, hydrated } = useApp();
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState('');

  async function clear() {
    setConfirming(false);
    setError('');
    try {
      await clearHistory();
    } catch {
      setError('Could not clear the stored history. Please try again.');
    }
  }

  return (
    <StudyPage>
      <View style={styles.intro}>
        <Eyebrow>HISTORY</Eyebrow>
        <Heading level={1}>Saved solutions</Heading>
        <Muted>Your most recent 30 calculations stay on this device.</Muted>
      </View>
      {!!error && <Callout tone="error" icon="alert-circle-outline" style={styles.notice}>{error}</Callout>}
      {!hydrated && <Muted>Loading saved solutions…</Muted>}
      {hydrated && history.length === 0 && (
        <Frame style={styles.empty}>
          <Ionicons name="bookmark-outline" size={25} color={C.subdued} />
          <Text style={styles.emptyTitle}>No saved calculations yet</Text>
          <Muted style={styles.emptyCopy}>Run an activity to save its inputs and results here.</Muted>
          <ActionButton href="/explore" title="Explore activities" icon="arrow-forward" style={styles.start} />
        </Frame>
      )}
      {history.length > 0 && (
        <View style={styles.entries}>
          <View style={styles.historyBar}>
            <Text style={T.label}>{history.length} {history.length === 1 ? 'calculation' : 'calculations'}</Text>
            <ActionButton title="Clear all" compact variant="light" onPress={() => setConfirming(true)} />
          </View>
          {history.map(entry => {
            const activity = findActivity(entry.activity);
            if (!activity) return null;
            const date = new Date(entry.createdAt).toLocaleString('en-PH', {
              month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit',
            });
            return (
              <Link
                key={entry.key}
                href={{ pathname: '/activity/[id]', params: { id: String(entry.activity), fromHistory: entry.key } }}
                asChild
              >
                <Pressable accessibilityRole="link" accessibilityLabel={activity.title} accessibilityHint={date} style={styles.row}>
                  <View style={styles.rowIcon}><Ionicons name="document-text-outline" size={19} color={C.subdued} /></View>
                  <View style={styles.rowCopy}>
                    <Text style={T.label}>{activity.title}</Text>
                    <Muted style={styles.date}>{date}</Muted>
                  </View>
                  <Ionicons name="arrow-forward" size={17} color={C.subdued} />
                </Pressable>
              </Link>
            );
          })}
        </View>
      )}
      <Modal transparent animationType="fade" visible={confirming} onRequestClose={() => setConfirming(false)}>
        <View style={styles.modalBackdrop}>
          <Frame style={styles.dialog}>
            <Text accessibilityRole="header" style={styles.emptyTitle}>Clear saved solutions?</Text>
            <Muted>All calculations saved on this device will be removed.</Muted>
            <View style={styles.dialogActions}>
              <ActionButton title="Cancel" variant="light" onPress={() => setConfirming(false)} />
              <ActionButton title="Clear history" onPress={() => void clear()} />
            </View>
          </Frame>
        </View>
      </Modal>
    </StudyPage>
  );
}

const styles = StyleSheet.create({
  intro: { gap: 10, marginBottom: 24 },
  notice: { marginBottom: 14 },
  empty: { padding: 24, gap: 10 },
  emptyTitle: { ...T.heading, fontSize: 24, lineHeight: 29 },
  emptyCopy: { marginBottom: 5 },
  start: { alignSelf: 'flex-start' },
  entries: { gap: 8 },
  historyBar: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 2 },
  row: {
    flexDirection: 'row', gap: 12, alignItems: 'center', padding: 12,
    borderRadius: 10, borderWidth: 1, borderColor: C.line, backgroundColor: C.paper, ...S.panel,
  },
  rowIcon: { width: 39, height: 39, borderRadius: 8, alignItems: 'center', justifyContent: 'center', backgroundColor: C.panel },
  rowCopy: { flex: 1 },
  date: { fontSize: 12, lineHeight: 17 },
  modalBackdrop: { flex: 1, backgroundColor: '#17171755', padding: 20, alignItems: 'center', justifyContent: 'center' },
  dialog: { width: '100%', maxWidth: 440, padding: 24, gap: 14 },
  dialogActions: { flexDirection: 'row', justifyContent: 'flex-end', flexWrap: 'wrap', gap: 10, marginTop: 6 },
});
