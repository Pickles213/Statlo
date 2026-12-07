import { usePathname } from 'expo-router';
import { LinearGradient } from 'expo-linear-gradient';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useRef, useState } from 'react';
import {
  AccessibilityInfo, Animated, Easing, Image, Platform, ScrollView, StyleSheet, Text, View, useWindowDimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { CapabilityChapters, Closing, Demonstration, Discovery, PaperEdge, WorkedExamples } from '@/components/HomeSections';
import { SiteHeader } from '@/components/SiteHeader';
import { StudyPreview } from '@/components/StudyPreview';
import { ActionButton, Eyebrow, Heading, Muted } from '@/components/ui';
import { C, T } from '@/constants/theme';

const steps = [
  { title: 'Enter your data', detail: 'Start with an example or enter your own counts, probabilities, and sample values.' },
  { title: 'Calculate with Python', detail: 'The local Python engine validates your inputs and runs the calculation.' },
  { title: 'Review the result', detail: 'Read the chart and worked formulas, then revisit the result in History or export it as a PDF.' },
];

const phoneSkyTop = '#1e6cc5';
const phoneSkyAtCrop = '#2f94dd';

export default function Home() {
  const { width } = useWindowDimensions();
  const { top, bottom } = useSafeAreaInsets();
  const pathname = usePathname();
  const desktop = width >= 1000;
  const wide = width >= 920;
  const mobile = width < 600;
  const compactCopy = width < 380;
  const smallPhone = width < 360;
  const headerOverlap = mobile ? 0 : (desktop ? 91 : 65) + top;
  // The lower 180 rows of the 204 × 340 illustration start in clear blue sky.
  const phoneArtworkHeight = Math.round(width * 340 / 204);
  const phoneSceneHeight = Math.round(width * 180 / 204);
  const [illustratedHeader, setIllustratedHeader] = useState(true);
  const scroll = useRef<React.ComponentRef<typeof ScrollView>>(null);
  const overview = useRef(900);
  const intro = useRef(new Animated.Value(0)).current;
  const notices = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    let active = true;
    AccessibilityInfo.isReduceMotionEnabled().then(reduce => {
      if (!active) return;
      if (reduce) {
        intro.setValue(1);
        notices.setValue(1);
        return;
      }
      Animated.parallel([
        Animated.timing(intro, { toValue: 1, duration: 600, easing: Easing.bezier(0.23, 1, 0.32, 1), useNativeDriver: Platform.OS !== 'web' }),
        Animated.timing(notices, { toValue: 1, duration: 520, delay: 180, easing: Easing.bezier(0.34, 1.56, 0.64, 1), useNativeDriver: Platform.OS !== 'web' }),
      ]).start();
    }).catch(() => {
      intro.setValue(1);
      notices.setValue(1);
    });
    return () => {
      active = false;
      intro.stopAnimation();
      notices.stopAnimation();
    };
  }, [intro, notices]);

  const heroCopy = (
    <Animated.View style={[
      styles.heroCopy,
      { opacity: intro, transform: [{ translateY: intro.interpolate({ inputRange: [0, 1], outputRange: [12, 0] }) }] },
    ]}>
      <Eyebrow style={[styles.heroEyebrow, compactCopy && styles.compactEyebrow]}>MATH 14 / ENGINEERING DATA ANALYSIS</Eyebrow>
      <Heading level={1} style={[styles.heroTitle, mobile && styles.mobileHeroTitle, compactCopy && styles.compactTitle]}>
        Engineering statistics,{'\n'}step by step.
      </Heading>
      <Muted style={[styles.heroSupport, compactCopy && styles.compactSupport]}>
        Work through probability, sampling, and estimation with six Python-powered calculators and clear, worked results.
      </Muted>
      <View style={[styles.heroActions, compactCopy && styles.compactActions]}>
        <ActionButton
          href="/explore" title="Explore activities" icon={compactCopy ? undefined : 'arrow-forward'}
          variant="light" compact={compactCopy} style={compactCopy && styles.compactHeroKey}
        />
        <ActionButton
          title="See how it works" variant="glass" icon={mobile ? undefined : 'arrow-down-outline'}
          compact={compactCopy} style={[mobile && styles.mobileGlass, compactCopy && styles.compactHeroKey]}
          onPress={() => scroll.current?.scrollTo({ y: Math.max(0, overview.current - headerOverlap), animated: true })}
        />
      </View>
    </Animated.View>
  );

  const sampleNotices = (
    <Animated.View pointerEvents="none" style={[
      styles.notices, mobile ? styles.mobileNotices : desktop ? styles.desktopNotices : styles.tabletNotices,
      { opacity: notices, transform: [{ translateY: notices.interpolate({ inputRange: [0, 1], outputRange: [8, 0] }) }] },
    ]}>
      <View style={styles.notice}>
        <View style={styles.noticeDot} />
        <Text style={styles.noticeCopy}>Sample dataset · 200 observations</Text>
      </View>
      <View style={styles.notice}>
        <View style={[styles.noticeDot, { backgroundColor: '#fae795' }]} />
        <Text style={styles.noticeCopy}>Joint probability · 27%</Text>
      </View>
    </Animated.View>
  );

  return (
    <View style={styles.page}>
      {pathname === '/' && <StatusBar style={illustratedHeader ? 'light' : 'dark'} />}
      {mobile && (
        <View style={illustratedHeader && styles.mobileHeaderBackdrop}>
          <SiteHeader illustrated={illustratedHeader} />
        </View>
      )}
      <ScrollView
        ref={scroll}
        showsVerticalScrollIndicator={false}
        onScroll={({ nativeEvent }) => setIllustratedHeader(nativeEvent.contentOffset.y < overview.current - headerOverlap - 20)}
        scrollEventThrottle={32}
      >
        <View style={[styles.hero, !mobile && { minHeight: desktop ? 900 : 760 }]}>
          {mobile ? (
            <>
              <LinearGradient
                colors={[phoneSkyTop, phoneSkyTop, phoneSkyAtCrop]}
                locations={[0, 0.87, 1]}
                style={[styles.mobileHeroStage, { paddingTop: smallPhone ? 28 : 36 }]}
              >
                {heroCopy}
              </LinearGradient>
              <View style={[styles.mobileLandscape, { minHeight: phoneSceneHeight }]}>
                <Image
                  accessible={false}
                  source={require('@/assets/scenes/opening-mobile.png')}
                  resizeMode="stretch"
                  style={[styles.mobileArtwork, { height: phoneArtworkHeight }]}
                />
                {sampleNotices}
              </View>
            </>
          ) : (
            <>
              <Image
                accessible={false}
                source={require('@/assets/scenes/opening.png')}
                resizeMode="stretch"
                style={styles.openingArt}
              />
              <View style={[styles.heroStage, { paddingTop: headerOverlap + (desktop ? 91 : 49) }]}>
                {heroCopy}
                {!desktop && sampleNotices}
              </View>
              {desktop && sampleNotices}
            </>
          )}
          <PaperEdge compact={!desktop} />
        </View>
        <View onLayout={event => { overview.current = event.nativeEvent.layout.y; }} style={[styles.overview, !wide && styles.narrowOverview]}>
          <View style={styles.overviewCopy}>
            <Eyebrow>THE WORKSPACE</Eyebrow>
            <Heading style={styles.centerHeading}>
              From raw data to a worked answer.{'\n'}
              <Text style={styles.faint}>See each step along the way.</Text>
            </Heading>
          </View>
          <StudyPreview wide={wide} />
          <View style={[styles.steps, wide && styles.wideSteps]}>
            {steps.map(step => (
              <View key={step.title} style={styles.step}>
                <Text style={T.label}>{step.title}</Text>
                <Muted>{step.detail}</Muted>
              </View>
            ))}
          </View>
        </View>
        <CapabilityChapters wide={wide} />
        <WorkedExamples wide={wide} />
        <Demonstration wide={wide} />
        <Discovery wide={wide} />
        <Closing wide={wide} inset={bottom} />
      </ScrollView>
      {!mobile && <SiteHeader illustrated={illustratedHeader} overlay />}
    </View>
  );
}

const styles = StyleSheet.create({
  page: { flex: 1, backgroundColor: C.bg },
  hero: { backgroundColor: C.sky, overflow: 'hidden' },
  openingArt: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  heroStage: { width: '100%', maxWidth: 1440, alignSelf: 'center', paddingHorizontal: 54, paddingBottom: 84 },
  mobileHeaderBackdrop: { backgroundColor: phoneSkyTop },
  mobileHeroStage: { paddingHorizontal: 22, paddingBottom: 26 },
  mobileLandscape: { backgroundColor: phoneSkyAtCrop, overflow: 'hidden' },
  mobileArtwork: { position: 'absolute', bottom: 0, left: 0, width: '100%' },
  heroCopy: { maxWidth: 570 },
  heroEyebrow: { color: '#ffffffe3', marginBottom: 16 },
  compactEyebrow: { fontSize: 10, lineHeight: 15, letterSpacing: 1.05 },
  heroTitle: { ...T.heading, color: C.white, fontSize: 46, lineHeight: 50 },
  mobileHeroTitle: { fontSize: 35, lineHeight: 39 },
  compactTitle: { fontSize: 32, lineHeight: 36 },
  heroSupport: { color: '#ffffffe6', fontSize: 16, lineHeight: 23, marginTop: 20, maxWidth: 465 },
  compactSupport: { fontSize: 15, lineHeight: 21 },
  heroActions: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginTop: 24 },
  compactActions: { gap: 8 },
  compactHeroKey: { minHeight: 41, paddingHorizontal: 10 },
  mobileGlass: { backgroundColor: '#15568d96' },
  notices: { gap: 7, alignItems: 'flex-start' },
  desktopNotices: { position: 'absolute', top: '47.8%', left: '66%' },
  tabletNotices: { alignSelf: 'flex-end', marginTop: 22 },
  mobileNotices: { alignSelf: 'center', marginHorizontal: 22, gap: 5 },
  notice: {
    flexDirection: 'row', alignItems: 'center', gap: 7, paddingHorizontal: 9, paddingVertical: 6,
    borderRadius: 8, borderWidth: 1, borderColor: '#d1e4c95c', backgroundColor: '#254e40ee',
  },
  noticeDot: { height: 6, width: 6, backgroundColor: '#b5db90' },
  noticeCopy: { ...T.label, color: '#f1f4e6', fontSize: 12, lineHeight: 16, flexShrink: 1 },
  overview: { maxWidth: 1128, width: '100%', alignSelf: 'center', paddingHorizontal: 24, paddingTop: 90, paddingBottom: 56, gap: 32 },
  narrowOverview: { paddingTop: 54, paddingBottom: 38 },
  overviewCopy: { alignItems: 'center', gap: 14, marginBottom: 7 },
  centerHeading: { textAlign: 'center' },
  faint: { color: C.faint },
  steps: { gap: 18 },
  wideSteps: { flexDirection: 'row', gap: 32 },
  step: { flex: 1, borderTopWidth: 1, borderTopColor: C.line, paddingTop: 12, gap: 5 },
});
