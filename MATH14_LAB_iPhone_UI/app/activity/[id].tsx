import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useRef, useState } from 'react';
import { Platform, ScrollView, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Results } from '@/components/Results';
import { ActivityRail, StudyPage } from '@/components/StudyPage';
import { TableEditor } from '@/components/TableEditor';
import { ActionButton, Callout, ChapterBadge, FormInput, Frame, Heading, Muted } from '@/components/ui';
import { T } from '@/constants/theme';
import { useApp } from '@/context/AppContext';
import { findActivity, presets, type Activity } from '@/lib/activities';
import { calculateRemote, testPythonConnection } from '@/lib/api';
import { exportReport } from '@/lib/export';

export default function ActivityScreen() {
  const { id, fromHistory, example } = useLocalSearchParams<{ id: string; fromHistory?: string; example?: string }>();
  const activity = findActivity(Number(id));
  if (!activity) {
    return (
      <StudyPage>
        <View style={styles.intro}>
          <Heading level={1}>Activity not found</Heading>
          <ActionButton href="/explore" title="View all activities" icon="arrow-forward" style={styles.start} />
        </View>
      </StudyPage>
    );
  }
  const preset = activity.id === 4 && (example === 'electricity' || example === 'jeepney') ? presets[4][example] : undefined;
  return (
    <ActivityWorkspace
      key={`${activity.id}:${fromHistory ?? ''}:${example ?? ''}`}
      activity={activity}
      historyKey={fromHistory}
      initialInputs={preset?.data ?? activity.defaults}
    />
  );
}

function ActivityWorkspace({ activity, historyKey, initialInputs }: {
  activity: Activity; historyKey?: string; initialInputs: Record<string, string>;
}) {
  const { history, saveCalculation } = useApp();
  const original = history.find(entry => entry.key === historyKey);
  const twoColumns = useWindowDimensions().width >= 700;
  const [inputs, setInputs] = useState({ ...(original?.inputs ?? initialInputs) });
  const [result, setResult] = useState(original?.result ?? null);
  const [error, setError] = useState('');
  const [exportError, setExportError] = useState('');
  const [busy, setBusy] = useState(false);
  const [testing, setTesting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [connection, setConnection] = useState<{ ok: boolean; message: string } | null>(null);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const scrollToResult = useRef(false);
  const locked = busy || exporting;
  const { id } = activity;

  useEffect(() => {
    if (original) {
      setInputs({ ...original.inputs });
      setResult(original.result);
    }
  }, [original]);

  function replaceInputs(next: React.SetStateAction<Record<string, string>>) {
    setInputs(next);
    setResult(null);
    setError('');
    setExportError('');
  }

  async function calculate() {
    setBusy(true);
    setConnection(null);
    setError('');
    setExportError('');
    const submitted = { ...inputs };
    try {
      const answer = await calculateRemote(id, submitted);
      scrollToResult.current = !result;
      setResult(answer);
      await saveCalculation(id, submitted, answer);
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Unable to calculate. Check your inputs and connection.');
    } finally {
      setBusy(false);
    }
  }

  async function checkConnection() {
    setTesting(true);
    setConnection(null);
    setError('');
    try {
      await testPythonConnection();
      setConnection({ ok: true, message: 'Python is connected. You can calculate now.' });
    } catch (error) {
      setConnection({
        ok: false,
        message: error instanceof Error ? error.message : 'Could not reach the Python server.',
      });
    } finally {
      setTesting(false);
    }
  }

  async function exportResult() {
    setExporting(true);
    setExportError('');
    try {
      await exportReport(id, inputs, result);
    } catch (error) {
      setExportError(error instanceof Error ? error.message : 'Could not export the result. Please try again.');
    } finally {
      setExporting(false);
    }
  }

  return (
    <StudyPage rail={<ActivityRail current={id} />} scrollRef={scroll}>
      <View style={styles.intro}>
        <ActionButton
          href={historyKey ? '/history' : '/explore'} title={historyKey ? 'Saved solutions' : 'All activities'}
          icon="arrow-back-outline" compact variant="light" style={styles.start}
        />
        <View style={styles.heading}>
          <ChapterBadge>{activity.chip} · ACTIVITY 0{id}</ChapterBadge>
          <Heading level={1}>{activity.title}</Heading>
          <Muted>{activity.detail}</Muted>
        </View>
      </View>
      {id === 4 && (
        <View style={styles.presets}>
          <Text style={T.label}>Load a class example</Text>
          <View style={styles.actions}>
            {Object.values(presets[4]).map(preset => (
              <ActionButton
                key={preset.label} title={preset.label} compact variant="light" disabled={locked}
                onPress={() => replaceInputs({ ...preset.data })}
              />
            ))}
          </View>
        </View>
      )}
      <Frame style={styles.form}>
        <View style={styles.formHeader}>
          <Text accessibilityRole="header" style={styles.formTitle}>Problem inputs</Text>
          <ActionButton
            title="Reset inputs" icon="refresh-outline" compact variant="light" disabled={locked}
            onPress={() => replaceInputs({ ...activity.defaults })}
          />
        </View>
        <View style={styles.fields}>
          {activity.fields.map(field => {
            const isGrid = field.key === 'table' && id <= 2;
            const fullWidth = !twoColumns || field.wide || isGrid;
            return (
              <View key={field.key} style={fullWidth ? styles.fullField : styles.halfField}>
                {isGrid ? (
                  <TableEditor
                    value={inputs.table ?? ''} pmf={id === 2} disabled={locked}
                    onChange={value => replaceInputs(previous => ({ ...previous, table: value }))}
                  />
                ) : (
                  <FormInput
                    label={field.label} hint={field.hint} multiline={field.multi} editable={!locked}
                    value={inputs[field.key] ?? ''} onChangeText={value => replaceInputs(previous => ({ ...previous, [field.key]: value }))}
                    keyboardType={field.numeric ? 'numbers-and-punctuation' : 'default'}
                    autoCapitalize="none" autoCorrect={false}
                  />
                )}
              </View>
            );
          })}
        </View>
        {connection && (
          <Callout tone={connection.ok ? 'success' : 'error'} icon={connection.ok ? 'checkmark-circle-outline' : 'alert-circle-outline'}>
            {connection.message}
          </Callout>
        )}
        {!!error && <Callout tone="error" icon="alert-circle-outline">{error}</Callout>}
        <View style={styles.actions}>
          <ActionButton
            title={busy ? 'Calculating…' : 'Calculate results'} busy={busy} disabled={testing || exporting}
            onPress={() => void calculate()} icon="arrow-forward"
          />
          <ActionButton
            title={testing ? 'Testing connection…' : 'Test connection'} busy={testing} disabled={locked}
            onPress={() => void checkConnection()} icon="wifi-outline" variant="light"
          />
        </View>
      </Frame>
      {result != null && (
        <View
          style={styles.results}
          onLayout={({ nativeEvent }) => {
            if (!scrollToResult.current) return;
            scrollToResult.current = false;
            scroll.current?.scrollTo({ y: nativeEvent.layout.y + 26, animated: true });
          }}
        >
          <View style={styles.resultsHeader}>
            <Text accessibilityRole="header" style={styles.formTitle}>Your results</Text>
            <ActionButton
              title={exporting ? 'Preparing report…' : Platform.OS === 'web' ? 'Print or save as PDF' : 'Export as PDF'}
              onPress={() => void exportResult()} icon="download-outline" busy={exporting} disabled={busy} variant="light"
            />
          </View>
          {!!exportError && <Callout tone="error" icon="alert-circle-outline">{exportError}</Callout>}
          <Results activity={id} result={result} />
        </View>
      )}
    </StudyPage>
  );
}

const styles = StyleSheet.create({
  intro: { marginBottom: 24, gap: 19 },
  start: { alignSelf: 'flex-start' },
  heading: { gap: 10 },
  presets: { gap: 8, marginBottom: 20 },
  actions: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  form: { gap: 18, padding: 16 },
  formHeader: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' },
  formTitle: { ...T.heading, fontSize: 23, lineHeight: 28 },
  fields: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  fullField: { width: '100%' },
  halfField: { flexBasis: '47%', flexGrow: 1, minWidth: 0 },
  results: { marginTop: 30, gap: 14 },
  resultsHeader: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 10 },
});
