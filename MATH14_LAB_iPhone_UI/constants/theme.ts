import { Platform, type TextStyle, type ViewStyle } from 'react-native';

export const C = {
  bg: '#f5f5f2',
  panel: '#f1f1ee',
  paper: '#fbfbf8',
  white: '#ffffff',
  ink: '#171717',
  text: '#4f4d4c',
  subdued: '#646261',
  muted: '#767473',
  faint: '#8e8c8b',
  line: '#e7e7e3',
  frameEdge: '#e8e7e6',
  actionEdge: '#383838',
  soft: '#eeeee9',
  sky: '#1a6fd1',
  blue: '#2368a5',
  blueWash: '#e8eff4',
  blueLine: '#a8c9e4',
  green: '#477745',
  greenWash: '#eaf0e4',
  gold: '#84682e',
  goldWash: '#f3eddb',
  red: '#9d473e',
  redBg: '#faeeeb',
};

const sans = Platform.select({ web: 'Inter, Arial, sans-serif', default: 'Inter' });
const mono = Platform.select({
  web: '"IBM Plex Mono", "Courier New", monospace',
  default: 'IBM Plex Mono',
});

export const T = {
  heading: { fontFamily: sans, fontWeight: '400', fontSize: 40, lineHeight: 46, color: C.text },
  body: { fontFamily: sans, fontSize: 15, lineHeight: 22, color: C.subdued, letterSpacing: 0.1 },
  label: { fontFamily: sans, fontSize: 15, lineHeight: 22, fontWeight: '500', color: C.text },
  mono: { fontFamily: mono },
  kicker: { fontFamily: mono, fontSize: 11, lineHeight: 17, letterSpacing: 1.32, color: C.subdued },
} satisfies Record<string, TextStyle>;

const nativeShadow: ViewStyle = {
  shadowColor: '#262323',
  shadowOpacity: 0.1,
  shadowRadius: 3,
  shadowOffset: { width: 0, height: 2 },
  elevation: 1,
};

export const S = {
  frame: Platform.select<ViewStyle>({
    web: { boxShadow: 'inset 0 0 0.4px 1.5px #ffffff59, inset 0 2px 0 #fff, 0 0 2px #0004, 0 0 0 4px #e8e7e652' },
    default: nativeShadow,
  }),
  panel: Platform.select<ViewStyle>({
    web: { boxShadow: 'inset 0 1px 0 #fff, 0 2px 4px #2623230a, 0 10px 24px #2623230b' },
    default: nativeShadow,
  }),
  lightKey: Platform.select<ViewStyle>({
    web: { boxShadow: '0 2px 3px #0000000f, inset 0 0 0.4px 1.5px #ffffff59, inset 0 2px 0 #fff' },
    default: nativeShadow,
  }),
  darkKey: Platform.select<ViewStyle>({
    web: { boxShadow: '0 0 0 1px #4040401f, inset 0 2px 0 #ffffff3d, inset 0 -0.5px 2px #0004, 0 2px 8px #00000008, 0 3px 4px #00000029' },
    default: nativeShadow,
  }),
};

export const fmt = (n: unknown, digits = 4) => {
  if (n == null) return '—';
  if (typeof n !== 'number' || !Number.isFinite(n)) return String(n);
  return n.toLocaleString('en-US', { maximumFractionDigits: digits, minimumFractionDigits: digits === 4 ? 4 : 0 });
};

export const pct = (v: unknown) => typeof v === 'number' ? `${(v * 100).toFixed(2)}%` : '—';
