import { Ionicons } from '@expo/vector-icons';
import { LinearGradient } from 'expo-linear-gradient';
import { Link, type Href } from 'expo-router';
import React from 'react';
import {
  ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View, useWindowDimensions,
  type StyleProp, type TextInputProps, type TextStyle, type ViewStyle,
} from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { C, S, T } from '@/constants/theme';

export type IconName = React.ComponentProps<typeof Ionicons>['name'];
type CopyProps = { children: React.ReactNode; style?: StyleProp<TextStyle> };

export function Heading({ children, style, level = 2 }: CopyProps & { level?: number }) {
  const { width } = useWindowDimensions();
  return <Text accessibilityRole="header" aria-level={level} style={[T.heading, width < 700 && styles.narrowHeading, style]}>{children}</Text>;
}

export function Muted({ children, style }: CopyProps) {
  return <Text style={[T.body, style]}>{children}</Text>;
}

export function Eyebrow({ children, style }: CopyProps) {
  return <Text style={[T.kicker, style]}>{children}</Text>;
}

export function ChapterBadge({ children }: { children: React.ReactNode }) {
  return <View style={styles.chapterBadge}><Text style={styles.badgeText}>{children}</Text></View>;
}

export function Card({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function Frame({ children, style }: { children: React.ReactNode; style?: StyleProp<ViewStyle> }) {
  return <View style={[styles.frame, style]}>{children}</View>;
}

export function ActionButton({
  title, onPress, href, icon, disabled = false, busy = false, variant = 'dark', compact = false, style,
}: {
  title: string;
  onPress?: () => void;
  href?: Href;
  icon?: IconName;
  disabled?: boolean;
  busy?: boolean;
  variant?: 'dark' | 'light' | 'glass';
  compact?: boolean;
  style?: StyleProp<ViewStyle>;
}) {
  const dark = variant === 'dark';
  const glass = variant === 'glass';
  const color = dark || glass ? C.paper : C.ink;
  const buttonStyle = StyleSheet.flatten([
    styles.button, dark ? styles.darkButton : glass ? styles.glassButton : styles.lightButton,
    compact && styles.compactButton, disabled && { opacity: 0.5 }, style,
  ]);
  const button = (
    <Pressable
      accessibilityRole={href ? 'link' : 'button'}
      accessibilityLabel={title}
      accessibilityState={{ disabled: disabled || busy, busy }}
      disabled={disabled || busy}
      onPress={onPress}
      style={href ? buttonStyle : ({ pressed }) => [buttonStyle, pressed && { opacity: 0.82 }]}
    >
      {dark && <LinearGradient pointerEvents="none" colors={['#4b4b4b', '#303030']} style={[StyleSheet.absoluteFill, styles.keyHighlight]} />}
      {busy && <ActivityIndicator size="small" color={color} />}
      <Text style={[T.label, { color }, compact && styles.smallActionText]}>{title}</Text>
      {!busy && icon && <Ionicons name={icon} color={color} size={compact ? 14 : 16} />}
    </Pressable>
  );
  return href ? <Link href={href} asChild>{button}</Link> : button;
}

export function FormInput({ label, hint, style, ...props }: TextInputProps & { label: string; hint?: string }) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <TextInput
        accessibilityLabel={label}
        {...props}
        selectionColor={C.blueLine}
        placeholderTextColor={C.muted}
        style={[styles.input, props.multiline && styles.textarea, style]}
      />
      {hint && <Muted style={styles.hint}>{hint}</Muted>}
    </View>
  );
}

export function Callout({
  children, tone = 'info', icon, style,
}: {
  children: React.ReactNode;
  tone?: 'info' | 'success' | 'error';
  icon?: IconName;
  style?: StyleProp<ViewStyle>;
}) {
  const color = tone === 'success' ? C.green : tone === 'error' ? C.red : C.blue;
  const backgroundColor = tone === 'success' ? C.greenWash : tone === 'error' ? C.redBg : C.blueWash;
  return (
    <View accessibilityLiveRegion="polite" style={[styles.callout, { backgroundColor }, style]}>
      {icon && <Ionicons name={icon} size={18} color={color} />}
      <Text style={[T.body, styles.calloutCopy, { color }]}>{children}</Text>
    </View>
  );
}

export function BrandMark({ size = 24, color = C.text }: { size?: number; color?: string }) {
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24" aria-hidden>
      <Path fill={color} d="M2 2h20v2h2v16h-2v2H2v-2H0V4h2zm1 2v16h18V4zm2 10h3v4H5zm5-4h3v8h-3zm5-4h3v12h-3z" fillRule="evenodd" />
    </Svg>
  );
}

export function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  narrowHeading: { fontSize: 32, lineHeight: 37 },
  chapterBadge: {
    alignSelf: 'flex-start', paddingVertical: 4, paddingHorizontal: 8, borderRadius: 100,
    borderWidth: 1, borderColor: C.frameEdge, backgroundColor: C.paper, ...S.lightKey,
  },
  badgeText: { ...T.label, fontSize: 12, lineHeight: 16 },
  card: {
    backgroundColor: C.paper, borderRadius: 12, padding: 16, borderWidth: 1,
    borderColor: C.line, ...S.panel,
  },
  frame: {
    borderRadius: 16, padding: 12, backgroundColor: C.panel, borderWidth: 1,
    borderColor: C.frameEdge, ...S.frame,
  },
  button: {
    minHeight: 41, paddingHorizontal: 12, paddingVertical: 5, borderWidth: 1, borderRadius: 8,
    alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 8,
  },
  darkButton: { backgroundColor: '#3c3c3c', borderColor: C.actionEdge, overflow: 'hidden', ...S.darkKey },
  keyHighlight: { borderTopWidth: 1, borderTopColor: '#ffffff3d' },
  lightButton: { backgroundColor: C.bg, borderColor: '#2020201a', ...S.lightKey },
  glassButton: { backgroundColor: '#ffffff1c', borderColor: '#ffffff59' },
  compactButton: { minHeight: 33 },
  smallActionText: { fontSize: 13, lineHeight: 18 },
  field: { gap: 7, minWidth: 0 },
  fieldLabel: { ...T.label, fontSize: 14, lineHeight: 20 },
  input: {
    ...T.body, color: C.ink, minHeight: 44, paddingHorizontal: 12, paddingVertical: 9,
    backgroundColor: C.bg, borderWidth: 1, borderColor: C.line, borderRadius: 8,
  },
  textarea: { minHeight: 132, textAlignVertical: 'top' },
  hint: { fontSize: 12, lineHeight: 17 },
  callout: { flexDirection: 'row', gap: 10, alignItems: 'flex-start', borderRadius: 8, padding: 12 },
  calloutCopy: { flex: 1, fontSize: 13, lineHeight: 19 },
  divider: { height: 1, backgroundColor: C.line, marginVertical: 18 },
});
