import React from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Line, Path, Text as SvgText } from 'react-native-svg';
import { C, T, fmt } from '@/constants/theme';

type Series = { label: string; value: number };

export function BarGraph({ title, items, color = C.green, maxBars = 12 }: {
  title?: string; items: Series[]; color?: string; maxBars?: number;
}) {
  const clean = items.filter(item => Number.isFinite(item.value)).slice(0, maxBars);
  const max = Math.max(0.000001, ...clean.map(item => item.value));
  return (
    <View style={styles.chart}>
      {title && <Text style={T.label}>{title}</Text>}
      {clean.map((item, i) => (
        <View key={`${item.label}-${i}`} style={styles.barRow}>
          <Text numberOfLines={1} style={styles.barLabel}>{item.label}</Text>
          <View style={styles.barTrack}>
            <View style={[styles.bar, { backgroundColor: color, width: `${Math.max(0, item.value / max * 100)}%` }]} />
          </View>
          <Text style={styles.barValue}>{fmt(item.value, 4)}</Text>
        </View>
      ))}
    </View>
  );
}

export function NormalCurve({ mu, se, lower, upper, mode = 'between' }: {
  mu: number; se: number; lower: number; upper: number; mode?: 'left' | 'right' | 'between';
}) {
  const left = -3.8;
  const right = 3.8;
  const base = 130;
  const x = (z: number) => 22 + (z - left) / (right - left) * 295;
  const y = (z: number) => base - Math.exp(-z * z / 2) * 92;
  const points = Array.from({ length: 181 }, (_, i) => left + (right - left) * i / 180);
  const line = (z: number) => `L${x(z).toFixed(2)},${y(z).toFixed(2)}`;
  const graph = points.map(line).join(' ').replace(/^L/, 'M');
  const zlo = (lower - mu) / se;
  const zhi = (upper - mu) / se;
  const valid = points.filter(z => mode === 'left' ? z <= zlo : mode === 'right' ? z >= zhi : z >= zlo && z <= zhi);
  const shade = valid.length
    ? `M${x(valid[0])},${base} ${valid.map(line).join(' ')} L${x(valid[valid.length - 1])},${base} Z`
    : '';
  return (
    <View style={styles.curveSurface}>
      <Svg viewBox="0 0 340 155" width="100%" height={154} aria-label="Normal distribution plot" role="img">
        <Line x1="10" y1={base} x2="330" y2={base} stroke="#b9bbb0" strokeWidth="1" />
        <Path d={shade} fill={C.blueLine} opacity={0.7} />
        <Path d={graph} stroke={C.blue} fill="none" strokeWidth={2} strokeLinecap="round" />
        <Line x1={x(0)} x2={x(0)} y1={base} y2={39} stroke={C.blue} opacity={0.4} strokeDasharray="3 5" />
        {[-2, 0, 2].map(z => (
          <SvgText key={z} x={x(z)} y={base + 17} textAnchor="middle" fontSize="10" fill={C.subdued}>{fmt(mu + z * se, 1)}</SvgText>
        ))}
      </Svg>
      <Text style={styles.curveCaption}>Sampling distribution · standard error = {fmt(se, 3)}</Text>
    </View>
  );
}

export function ConfidencePlot({ intervals }: { intervals: { level: number; lo: number; hi: number }[] }) {
  const min = Math.min(...intervals.map(interval => interval.lo));
  const max = Math.max(...intervals.map(interval => interval.hi));
  const range = Math.max(0.001, max - min);
  return (
    <View style={styles.chart}>
      {intervals.map((interval, i) => (
        <View key={i} style={styles.barRow}>
          <Text style={styles.intervalLabel}>{interval.level}%</Text>
          <View style={styles.barTrack}>
            <View style={[
              styles.bar, styles.intervalBar,
              {
                backgroundColor: [C.blueLine, '#5d93b6', C.blue][Math.min(i, 2)],
                left: `${(interval.lo - min) / range * 100}%`,
                width: `${Math.max(1, (interval.hi - interval.lo) / range * 100)}%`,
              },
            ]} />
          </View>
          <Text style={styles.barValue}>{fmt(interval.lo, 2)} – {fmt(interval.hi, 2)}</Text>
        </View>
      ))}
    </View>
  );
}

export function ProbabilityHeatmap({ matrix, rows, cols }: { matrix: number[][]; rows: string[]; cols: string[] }) {
  const top = Math.max(0.001, ...matrix.flat());
  return (
    <ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={styles.heatmapScroll}>
      <View style={styles.heatmap}>
        <View style={styles.heatmapRow}>
          <Text style={styles.heatmapAxis}>X / Y</Text>
          {cols.map((label, i) => <Text key={i} style={styles.heatmapLabel}>{label}</Text>)}
        </View>
        {matrix.map((row, i) => (
          <View key={i} style={styles.heatmapRow}>
            <Text style={styles.heatmapAxis}>{rows[i]}</Text>
            {row.map((value, j) => {
              const intensity = value / top;
              return (
                <View key={j} style={[styles.heatmapCell, { backgroundColor: `rgba(35,104,165,${0.08 + 0.84 * intensity})` }]}>
                  <Text style={[styles.heatmapValue, intensity > 0.8 && { color: C.white }]}>
                    {fmt(value, 2)}
                  </Text>
                </View>
              );
            })}
          </View>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  chart: { gap: 14, paddingVertical: 8 },
  barRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  barLabel: { ...T.body, width: 63, fontSize: 12, lineHeight: 17 },
  barTrack: { flex: 1, height: 8, borderRadius: 3, backgroundColor: C.soft, overflow: 'hidden' },
  bar: { height: '100%', borderRadius: 3 },
  barValue: { ...T.mono, minWidth: 52, fontSize: 11, color: C.text, textAlign: 'right' },
  intervalLabel: { ...T.mono, color: C.subdued, width: 33, fontSize: 11 },
  intervalBar: { position: 'absolute' },
  curveSurface: { borderRadius: 8, backgroundColor: C.bg, paddingHorizontal: 6, paddingBottom: 10 },
  curveCaption: { ...T.body, fontSize: 11, lineHeight: 16, textAlign: 'center' },
  heatmapScroll: { flexGrow: 1 },
  heatmap: { gap: 4, flexGrow: 1 },
  heatmapRow: { flexDirection: 'row', gap: 4, alignItems: 'center' },
  heatmapAxis: { ...T.mono, color: C.subdued, fontSize: 11, minWidth: 36 },
  heatmapLabel: { ...T.mono, color: C.subdued, fontSize: 11, minWidth: 44, flex: 1, textAlign: 'center' },
  heatmapCell: { flex: 1, minWidth: 44, minHeight: 36, borderRadius: 4, justifyContent: 'center', alignItems: 'center' },
  heatmapValue: { ...T.mono, fontSize: 11, color: '#152b3b' },
});
