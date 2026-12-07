import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { BarGraph, ConfidencePlot, NormalCurve } from '@/components/Charts';
import { ChapterBadge, Eyebrow, Frame, Muted } from '@/components/ui';
import { activities } from '@/lib/activities';
import { C, S, T } from '@/constants/theme';

export type PreviewMode = 'workspace' | 'inputs' | 'chart' | 'formula';
const table = activities[0].defaults.table.split('\n').map(line => line.split(','));
const total = table.slice(1).flatMap(row => row.slice(1)).reduce((sum, cell) => sum + Number(cell), 0);
const count = Number(table[1][1]);
const probability = count / total;
const data = table.slice(1).map(([label, ...counts]) => ({
  label,
  value: counts.reduce((sum, cell) => sum + Number(cell), 0) / total,
}));

function SampleTable() {
  return (
    <View style={styles.table}>
      {table.map((row, i) => (
        <View key={row[0]} style={[styles.tableRow, i === 0 && styles.tableHeader]}>
          {row.map((cell, j) => (
            <Text
              key={j}
              style={[styles.tableCell, j === 0 && styles.rowLabel, i === 1 && j === 1 && styles.selectedCell]}
            >
              {i === 0 && j === 0 ? 'Device' : cell}
            </Text>
          ))}
        </View>
      ))}
    </View>
  );
}

function ProbabilityResult({ formulaOnly = false, layered = false }: { formulaOnly?: boolean; layered?: boolean }) {
  return (
    <View style={[styles.panel, styles.resultPanel, layered && styles.layeredResult, formulaOnly && styles.formulaPanel]}>
      <View style={styles.resultTitle}>
        <Ionicons name="analytics-outline" size={16} color={C.green} />
        <Text style={styles.smallTitle}>Joint probability</Text>
      </View>
      <Text style={styles.metric}>{Math.round(probability * 100)}<Text style={styles.metricSign}>%</Text></Text>
      <Muted style={styles.smallCopy}>Laptop and CpE</Muted>
      <View style={styles.progressTrack}><View style={[styles.progress, { width: `${probability * 100}%` }]} /></View>
      <View style={styles.resultFoot}>
        <Eyebrow>FAVORABLE ÷ TOTAL</Eyebrow>
        <Text style={styles.formula}>{count} ÷ {total} = {probability.toFixed(2)}</Text>
      </View>
      {formulaOnly && <Muted style={styles.formulaExplanation}>{count} of the {total} observations match both selected categories.</Muted>}
    </View>
  );
}

export function StudyPreview({ mode = 'workspace', wide }: { mode?: PreviewMode; wide: boolean }) {
  return (
    <Frame style={styles.preview}>
      <View style={styles.mount}>
        <View style={styles.toolbar}>
          <View style={styles.toolbarTitle}>
            <Ionicons name="grid-outline" color={C.subdued} size={16} />
            <Text style={styles.smallTitle}>Joint Probability Table</Text>
          </View>
          <ChapterBadge>Sample dataset</ChapterBadge>
        </View>
        <View style={[styles.previewBody, mode !== 'workspace' && styles.demoBody, wide && mode === 'workspace' && styles.previewBodyWide]}>
          {(mode === 'workspace' || mode === 'inputs') && (
            <View style={[styles.panel, wide && mode === 'workspace' && styles.inputPanel]}>
              <Eyebrow>PROBLEM INPUTS</Eyebrow>
              <Text style={styles.panelTitle}>Frequency table</Text>
              <SampleTable />
              <View style={styles.selection}>
                <View style={styles.selectionItem}>
                  <Muted style={styles.smallCopy}>Selected row</Muted>
                  <Text style={styles.smallTitle}>Laptop</Text>
                </View>
                <View style={styles.selectionItem}>
                  <Muted style={styles.smallCopy}>Selected column</Muted>
                  <Text style={styles.smallTitle}>CpE</Text>
                </View>
              </View>
            </View>
          )}
          {mode === 'workspace' && <ProbabilityResult layered={wide} />}
          {mode === 'formula' && <ProbabilityResult formulaOnly />}
          {mode === 'chart' && (
            <View style={styles.panel}>
              <Eyebrow>RESULT CHART</Eyebrow>
              <Text style={styles.panelTitle}>Marginal probability by device</Text>
              <BarGraph items={data} />
            </View>
          )}
        </View>
      </View>
    </Frame>
  );
}

export function TopicPreview({ topic }: { topic: 'probability' | 'sampling' | 'estimation' }) {
  const examples = {
    probability: { title: 'Marginal probability', value: '0.60', caption: 'P(Laptop)' },
    sampling: { title: 'Sampling distribution', value: '1.50', caption: 'Standard error' },
    estimation: { title: 'Confidence intervals', value: '28.60', caption: 'Sample mean' },
  };
  const example = examples[topic];
  return (
    <Frame style={styles.topicFrame}>
      <View style={styles.topicPanel}>
        <View style={styles.topicHeading}>
          <Ionicons name="analytics-outline" color={C.subdued} size={16} />
          <Text style={styles.smallTitle}>{example.title}</Text>
        </View>
        <View style={styles.topicChart}>
          {topic === 'probability' && <BarGraph items={data} />}
          {topic === 'sampling' && <NormalCurve mu={48} se={1.5} lower={46.5} upper={49.5} />}
          {topic === 'estimation' && (
            <ConfidencePlot intervals={[
              { level: 90, lo: 27.82, hi: 29.38 },
              { level: 95, lo: 27.67, hi: 29.53 },
              { level: 99, lo: 27.37, hi: 29.83 },
            ]} />
          )}
        </View>
      </View>
      <View style={styles.topicMetric}>
        <Muted style={styles.smallCopy}>{example.caption}</Muted>
        <Text style={styles.topicValue}>{example.value}</Text>
      </View>
    </Frame>
  );
}

const styles = StyleSheet.create({
  preview: { width: '100%', maxWidth: 1080, alignSelf: 'center' },
  mount: { backgroundColor: C.bg, borderRadius: 10, borderWidth: 1, borderColor: C.line, overflow: 'hidden' },
  toolbar: {
    flexDirection: 'row', gap: 8, minHeight: 54, paddingHorizontal: 16, paddingVertical: 8,
    justifyContent: 'space-between', alignItems: 'center', borderBottomWidth: 1, borderBottomColor: C.line,
  },
  toolbarTitle: { flexDirection: 'row', gap: 8, alignItems: 'center', flexShrink: 1 },
  smallTitle: { ...T.label, fontSize: 13, lineHeight: 19, flexShrink: 1 },
  previewBody: { padding: 12, gap: 12 },
  demoBody: { minHeight: 360, justifyContent: 'center' },
  previewBodyWide: { flexDirection: 'row', minHeight: 502, alignItems: 'center', padding: 36, gap: 0 },
  panel: {
    backgroundColor: C.paper, borderRadius: 12, borderWidth: 1, borderColor: C.line,
    padding: 18, minWidth: 0, gap: 12, ...S.panel,
  },
  inputPanel: { flexGrow: 1, flexBasis: '58%' },
  panelTitle: { ...T.label, fontSize: 21, lineHeight: 26, fontWeight: '400' },
  table: { borderWidth: 1, borderColor: C.line, borderRadius: 8, overflow: 'hidden' },
  tableRow: { flexDirection: 'row', borderBottomWidth: 1, borderColor: C.line },
  tableHeader: { backgroundColor: C.panel },
  tableCell: { ...T.mono, fontSize: 13, lineHeight: 17, flex: 1, color: C.text, textAlign: 'right', paddingHorizontal: 10, paddingVertical: 12 },
  rowLabel: { flex: 1.4, textAlign: 'left' },
  selectedCell: { backgroundColor: C.greenWash, color: C.green },
  selection: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  selectionItem: { paddingHorizontal: 10, paddingVertical: 5, backgroundColor: C.panel, borderRadius: 8, flexGrow: 1 },
  resultPanel: { minWidth: 0, gap: 6 },
  layeredResult: { flexBasis: '41%', marginLeft: -14, transform: [{ translateY: 16 }] },
  resultTitle: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  metric: { ...T.heading, fontSize: 54, lineHeight: 62, color: C.ink },
  metricSign: { fontSize: 32 },
  smallCopy: { fontSize: 12, lineHeight: 17 },
  progressTrack: { height: 8, backgroundColor: C.greenWash, borderRadius: 3, overflow: 'hidden', marginTop: 10, marginBottom: 12 },
  progress: { height: '100%', backgroundColor: '#8ebd72' },
  resultFoot: { paddingTop: 12, borderTopWidth: 1, borderColor: C.line, gap: 6 },
  formula: { ...T.mono, fontSize: 14, lineHeight: 20, color: C.text },
  formulaPanel: { minHeight: 275, justifyContent: 'center', paddingHorizontal: 24 },
  formulaExplanation: { marginTop: 8 },
  topicFrame: { padding: 16, paddingBottom: 32, backgroundColor: C.panel, minHeight: 252 },
  topicPanel: {
    backgroundColor: C.paper, borderWidth: 1, borderColor: C.line, borderRadius: 12,
    minHeight: 200, ...S.panel,
  },
  topicHeading: { minHeight: 44, paddingHorizontal: 14, flexDirection: 'row', gap: 8, alignItems: 'center', borderBottomWidth: 1, borderColor: C.line },
  topicChart: { padding: 14, paddingBottom: 20, minHeight: 180 },
  topicMetric: {
    position: 'absolute', right: 8, bottom: 8, minWidth: 123, paddingHorizontal: 14, paddingVertical: 8,
    backgroundColor: C.paper, borderRadius: 10, borderWidth: 1, borderColor: C.line, ...S.panel,
  },
  topicValue: { ...T.heading, fontSize: 28, lineHeight: 32, color: C.ink },
});
