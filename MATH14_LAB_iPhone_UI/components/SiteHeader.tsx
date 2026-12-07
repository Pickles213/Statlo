import { Ionicons } from '@expo/vector-icons';
import { Link, usePathname, type Href } from 'expo-router';
import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { ActionButton, BrandMark, type IconName } from '@/components/ui';
import { C, T } from '@/constants/theme';

const links: { href: Href; pathname: string; label: string; icon: IconName }[] = [
  { href: '/explore', pathname: '/explore', label: 'Activities', icon: 'grid-outline' },
  { href: '/history', pathname: '/history', label: 'History', icon: 'time-outline' },
];

export function SiteHeader({ illustrated = false, overlay = false }: { illustrated?: boolean; overlay?: boolean }) {
  const pathname = usePathname();
  const desktop = useWindowDimensions().width >= 1000;
  const ink = illustrated ? C.paper : C.ink;
  return (
    <SafeAreaView edges={['top', 'left', 'right']} style={[styles.surface, illustrated && styles.illustrated, overlay && styles.overlay]}>
      <View style={[styles.bar, !desktop && styles.mobileBar]}>
        <Link href="/" asChild>
          <Pressable accessibilityRole="link" accessibilityLabel="Statlo home" style={styles.brand}>
            <BrandMark size={22} color={ink} />
            <Text numberOfLines={1} style={[styles.wordmark, { color: ink }]}>Statlo</Text>
          </Pressable>
        </Link>
        <View role="navigation" style={styles.navigation}>
          <View style={[styles.links, illustrated && styles.glassLinks]}>
            {links.map(({ href, pathname: target, label, icon }) => {
              const current = pathname === target || (target === '/explore' && pathname.startsWith('/activity/'));
              return (
                <Link key={target} href={href} asChild>
                  <Pressable
                    accessibilityRole="link"
                    accessibilityLabel={label}
                    accessibilityState={{ selected: current }}
                    hitSlop={desktop ? undefined : 3}
                    style={StyleSheet.flatten([styles.link, !desktop && styles.iconLink, current && styles.selected])}
                  >
                    {desktop
                      ? <Text style={[T.label, { color: ink }]}>{label}</Text>
                      : <Ionicons name={icon} size={19} color={ink} />}
                  </Pressable>
                </Link>
              );
            })}
          </View>
          {desktop && (
            <ActionButton href="/activity/1" title="Open a calculator" icon="arrow-forward" variant={illustrated ? 'light' : 'dark'} />
          )}
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  surface: {
    zIndex: 201, backgroundColor: C.bg, borderBottomWidth: 1, borderBottomColor: C.frameEdge,
  },
  illustrated: {
    backgroundColor: '#f5f5f214', borderBottomColor: '#ffffff26',
    ...Platform.select({ web: { backdropFilter: 'blur(16px)' } }),
  },
  overlay: { position: 'absolute', top: 0, left: 0, right: 0 },
  bar: {
    alignSelf: 'center', width: '100%', maxWidth: 1440, minHeight: 90,
    paddingHorizontal: 20, gap: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
  },
  mobileBar: { minHeight: 64, paddingHorizontal: 16, gap: 8 },
  brand: { minHeight: 44, minWidth: 0, flexShrink: 1, flexDirection: 'row', alignItems: 'center', gap: 8 },
  wordmark: {
    fontFamily: Platform.select({ web: 'Georgia, serif', ios: 'Georgia', default: 'serif' }),
    fontSize: 19, lineHeight: 24, letterSpacing: -0.35, flexShrink: 1,
  },
  navigation: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  links: { flexDirection: 'row', gap: 2, borderRadius: 9, borderWidth: 1, borderColor: 'transparent', padding: 2 },
  glassLinks: { backgroundColor: '#ffffff1c', borderColor: '#ffffff38' },
  link: { minHeight: 39, justifyContent: 'center', alignItems: 'center', paddingHorizontal: 12, borderRadius: 7 },
  iconLink: { minWidth: 37, paddingHorizontal: 7, minHeight: 40 },
  selected: { backgroundColor: '#8e8c8b26' },
});
