import React, { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ActionButton, Muted, type IconName } from '@/components/ui';
import { C, T } from '@/constants/theme';

function normalize(raw: string) {
  const parsed = raw.trim().split(/\r?\n/).filter(Boolean).map(line => line.split(',').map(value => value.trim()));
  if (parsed.length < 2 || parsed[0].length < 2) return [['', '0', '1'], ['0', '0', '0'], ['1', '0', '0']];
  return parsed.map(row => Array.from({ length: parsed[0].length }, (_, i) => row[i] ?? '0'));
}

export function TableEditor({ value, onChange, pmf, disabled = false }: {
  value: string; onChange: (value: string) => void; pmf: boolean; disabled?: boolean;
}) {
  const [textMode, setTextMode] = useState(false);
  const grid = useMemo(() => normalize(value), [value]);
  const commit = (next: string[][]) => onChange(next.map(row => row.join(',')).join('\n'));

  function update(row: number, column: number, value: string) {
    const next = grid.map(cells => [...cells]);
    next[row][column] = value.replace(/[,\r\n]/g, '');
    commit(next);
  }

  function addRow() {
    const ids = grid.slice(1).map(row => Number(row[0])).filter(Number.isFinite);
    const label = pmf ? String(Math.max(-1, ...ids) + 1) : `Category ${grid.length}`;
    commit([...grid, [label, ...Array(grid[0].length - 1).fill('0')]]);
  }

  function addColumn() {
    const ids = grid[0].slice(1).map(Number).filter(Number.isFinite);
    const label = pmf ? String(Math.max(-1, ...ids) + 1) : `Group ${grid[0].length}`;
    commit(grid.map((row, i) => [...row, i === 0 ? label : '0']));
  }

  const label = pmf ? 'Joint probability table' : 'Frequency table';
  const controls: { title: string; icon: IconName; action: () => void; unavailable: boolean }[] = [
    { title: 'Add row', icon: 'add-outline', action: addRow, unavailable: grid.length >= 9 },
    { title: 'Remove row', icon: 'remove-outline', action: () => commit(grid.slice(0, -1)), unavailable: grid.length <= 3 },
    { title: 'Add column', icon: 'add-outline', action: addColumn, unavailable: grid[0].length >= 9 },
    { title: 'Remove column', icon: 'remove-outline', action: () => commit(grid.map(row => row.slice(0, -1))), unavailable: grid[0].length <= 3 },
  ];

  return (
    <View style={styles.editor}>
      <View style={styles.toolbar}>
        <Text style={T.label}>{label}</Text>
        <ActionButton
          title={textMode ? 'Edit as grid' : 'Paste CSV instead'}
          variant="light" compact disabled={disabled} onPress={() => setTextMode(mode => !mode)}
        />
      </View>
      {textMode ? (
        <TextInput
          accessibilityLabel={`${label} CSV`}
          multiline autoCapitalize="none" autoCorrect={false}
          editable={!disabled} value={value} onChangeText={onChange} style={styles.csv}
        />
      ) : (
        <>
          <ScrollView horizontal keyboardShouldPersistTaps="handled">
            <View style={styles.grid}>
              {grid.map((row, i) => (
                <View key={i} style={styles.row}>
                  {row.map((cell, j) => (
                    <TextInput
                      key={j}
                      accessibilityLabel={i === 0 ? `Column ${j} label` : j === 0 ? `Row ${i} label` : `Row ${i}, column ${j}`}
                      editable={!disabled && (i !== 0 || j !== 0)}
                      value={cell}
                      onChangeText={value => update(i, j, value)}
                      keyboardType={i === 0 || j === 0 ? 'default' : 'decimal-pad'}
                      autoCapitalize="none"
                      autoCorrect={false}
                      selectTextOnFocus
                      style={[styles.cell, j === 0 && styles.rowLabel, (i === 0 || j === 0) && styles.headerCell]}
                    />
                  ))}
                </View>
              ))}
            </View>
          </ScrollView>
          <View style={styles.controls}>
            {controls.map(control => (
              <ActionButton
                key={control.title} title={control.title} icon={control.icon} variant="light" compact
                disabled={disabled || control.unavailable} onPress={control.action}
              />
            ))}
          </View>
        </>
      )}
      <Muted style={styles.hint}>
        {pmf ? 'Enter probabilities between 0 and 1 that total 1.' : 'Enter nonnegative whole-number counts.'}
        {' '}{textMode ? 'Use a blank first cell, column labels, then one line per row.' : 'The top and left cells are editable labels.'}
      </Muted>
    </View>
  );
}

const styles = StyleSheet.create({
  editor: { gap: 10 },
  toolbar: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center', justifyContent: 'space-between' },
  grid: { gap: 3, padding: 2, paddingBottom: 4 },
  row: { flexDirection: 'row', gap: 3 },
  cell: {
    ...T.mono, width: 67, minHeight: 42, paddingHorizontal: 5, paddingVertical: 8, textAlign: 'center',
    fontSize: 13, color: C.ink, backgroundColor: C.paper, borderColor: C.line, borderWidth: 1, borderRadius: 5,
  },
  rowLabel: { width: 94 },
  headerCell: { backgroundColor: C.panel },
  csv: {
    ...T.mono, color: C.ink, backgroundColor: C.paper, borderColor: C.line, borderWidth: 1,
    borderRadius: 8, minHeight: 150, padding: 12, fontSize: 13, textAlignVertical: 'top',
  },
  controls: { flexDirection: 'row', flexWrap: 'wrap', gap: 7 },
  hint: { fontSize: 12, lineHeight: 17 },
});
