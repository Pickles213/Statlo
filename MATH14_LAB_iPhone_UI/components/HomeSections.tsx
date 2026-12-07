import { Ionicons } from '@expo/vector-icons';
import { Link } from 'expo-router';
import React, { useState } from 'react';
import { Image, Platform, Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import Svg, { Defs, Path, Pattern, Rect } from 'react-native-svg';
import { StudyPreview, TopicPreview, type PreviewMode } from '@/components/StudyPreview';
import { ActionButton, Eyebrow, Frame, Heading, Muted } from '@/components/ui';
import { C, T } from '@/constants/theme';
import { activities, presets, type Activity } from '@/lib/activities';

const chapters = [
  { lecture: 'LECTURE 06', topic: 'probability', title: 'Start with a table.', continuation: 'Find what the counts tell you.', description: 'Work from counts or joint probabilities to compare categories, read marginals, and check independence.' },
  { lecture: 'LECTURE 07', topic: 'sampling', title: 'Look at more than one sample.', continuation: 'See the pattern across them.', description: 'List the possible samples or use the Central Limit Theorem to look at the distribution of a sample mean.' },
  { lecture: 'LECTURE 08', topic: 'estimation', title: 'Estimate what you need.', continuation: 'Show the uncertainty with it.', description: 'Use sample statistics to estimate a mean or proportion, find a margin of error, and build confidence intervals.' },
] as const;

export function PaperEdge({ top = false, compact = false }: { top?: boolean; compact?: boolean }) {
  return (
    <Image
      accessible={false}
      source={top ? require('@/assets/scenes/paper-edge-top.png') : require('@/assets/scenes/paper-edge.png')}
      resizeMode="stretch"
      style={[styles.edge, compact && { height: 37 }, top ? { top: -1 } : { bottom: -1 }]}
    />
  );
}

function ActivityDisclosure({ activity }: { activity: Activity }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <View style={styles.disclosure}>
      <Pressable
        accessibilityRole="button"
        accessibilityState={{ expanded }}
        onPress={() => setExpanded(value => !value)}
        style={({ pressed }) => [styles.disclosureKey, pressed && { backgroundColor: C.white }]}
      >
        <Text style={styles.index}>0{activity.id}</Text>
        <Text style={styles.disclosureLabel}>{activity.short}</Text>
        <Ionicons name={expanded ? 'remove-outline' : 'add-outline'} color={C.subdued} size={17} />
      </Pressable>
      {expanded && (
        <View style={styles.disclosureBody}>
          <Muted style={styles.smallCopy}>{activity.detail}</Muted>
          <ActionButton href={`/activity/${activity.id}`} title="Open activity" icon="arrow-forward" compact variant="light" style={styles.start} />
        </View>
      )}
    </View>
  );
}

export function CapabilityChapters({ wide }: { wide: boolean }) {
  return (
    <View style={styles.container}>
      {chapters.map((chapter, index) => (
        <View key={chapter.lecture} style={[
          styles.chapter, wide && styles.wideChapter, wide && index % 2 === 1 && styles.reverseChapter,
        ]}>
          <View style={[styles.chapterCopy, wide && styles.wideChapterCopy]}>
            <Eyebrow>{chapter.lecture}</Eyebrow>
            <Heading style={wide ? styles.capabilityTitle : styles.narrowCapabilityTitle}>
              {chapter.title}{' '}<Text style={styles.continuation}>{chapter.continuation}</Text>
            </Heading>
            <Muted>{chapter.description}</Muted>
            <View style={styles.disclosures}>
              {activities.filter(activity => activity.chip === chapter.lecture).map(activity => (
                <ActivityDisclosure key={activity.id} activity={activity} />
              ))}
            </View>
          </View>
          <View style={wide ? styles.chapterMedia : undefined}><TopicPreview topic={chapter.topic} /></View>
        </View>
      ))}
    </View>
  );
}

function GridBackdrop() {
  return (
    <Svg width="100%" height="100%" style={StyleSheet.absoluteFill} aria-hidden>
      <Defs>
        <Pattern id="paper-square" width="80" height="80" patternUnits="userSpaceOnUse">
          <Path d="M80 0H0V80" fill="none" stroke="#d8d8d0" strokeWidth="1" strokeOpacity={0.48} />
        </Pattern>
      </Defs>
      <Rect width="100%" height="100%" fill="url(#paper-square)" />
    </Svg>
  );
}

export function WorkedExamples({ wide }: { wide: boolean }) {
  return (
    <View style={[styles.container, styles.examples]}>
      <View style={styles.centerCopy}>
        <Heading style={styles.centerHeading}>Work through an example.</Heading>
        <Muted style={styles.centerText}>Start with a class dataset and see how the Central Limit Theorem applies to it.</Muted>
      </View>
      <View style={styles.coverGrid}>
        <GridBackdrop />
        <View style={[styles.covers, wide && styles.wideCovers]}>
          {(['electricity', 'jeepney'] as const).map(example => (
            <Link href={{ pathname: '/activity/[id]', params: { id: '4', example } }} key={example} asChild>
              <Pressable accessibilityRole="link" style={styles.coverLink}>
                <Frame style={styles.coverFrame}>
                  <View style={styles.coverPaper}>
                    <Eyebrow>LECTURE 07</Eyebrow>
                    <Text style={[styles.coverTitle, wide && styles.wideCoverTitle]}>{presets[4][example].label}</Text>
                    <View style={styles.coverArt}>
                      <Image
                        accessible={false}
                        source={example === 'electricity' ? require('@/assets/scenes/electricity.png') : require('@/assets/scenes/travel.png')}
                        resizeMode="cover"
                        style={styles.scene}
                      />
                    </View>
                    <View style={styles.coverFoot}>
                      <Text style={styles.smallLabel}>Open example</Text>
                      <Ionicons name="arrow-forward" color={C.text} size={16} />
                    </View>
                  </View>
                </Frame>
              </Pressable>
            </Link>
          ))}
        </View>
      </View>
    </View>
  );
}

const demoModes: { mode: PreviewMode; label: string }[] = [
  { mode: 'inputs', label: 'Enter data' }, { mode: 'chart', label: 'Read the chart' }, { mode: 'formula', label: 'Check the formula' },
];

export function Demonstration({ wide }: { wide: boolean }) {
  const [mode, setMode] = useState<PreviewMode>('inputs');
  return (
    <View style={styles.demo}>
      <Image accessible={false} source={require('@/assets/scenes/demonstration.png')} resizeMode="cover" style={styles.scene} />
      <PaperEdge top compact={!wide} />
      <View style={[styles.container, styles.demoContent]}>
        <View style={styles.centerCopy}>
          <Heading style={styles.white}>Follow the calculation.{'\n'}<Text style={styles.whiteSoft}>Then try your own data.</Text></Heading>
          <Muted style={[styles.centerText, styles.whiteSoft]}>See how Activity 01 turns a table of device counts into a joint probability.</Muted>
        </View>
        <View accessibilityRole="tablist" style={styles.demoTabs}>
          {demoModes.map(item => (
            <Pressable
              key={item.mode}
              accessibilityRole="tab"
              accessibilityState={{ selected: item.mode === mode }}
              onPress={() => setMode(item.mode)}
              style={[styles.demoTab, item.mode === mode && styles.activeDemoTab]}
            >
              <Text style={[styles.demoTabText, item.mode !== mode && styles.whiteSoft]}>{item.label}</Text>
            </Pressable>
          ))}
        </View>
        <StudyPreview wide={wide} mode={mode} />
      </View>
      <PaperEdge compact={!wide} />
    </View>
  );
}

const puzzle = [
  ['KMLQWXUTVBNJSGRDHFEACPZ', '', ''],
  ['LDS', 'PROBABILITY', 'TEGXQPFH'],
  ['MQYNRGSCZTBVKEWPLHAXJUO', '', ''],
  ['KVZWELN', 'SAMPLING', 'XDNQTVL'],
  ['FQNLACURYVGHTPEZJMXSKWR', '', ''],
  ['MXJWH', 'ESTIMATION', 'GNZKFBQ'],
  ['TLDRYCWGFBEQKHSZPVUNMA', '', ''],
  ['PXVMRKB', 'CONFIDENCE', 'GQZHT'],
];

const words = puzzle.flatMap(([, word]) => word ? [word] : []);
const pixel = Platform.select({ web: '"Departure Mono", "Courier New", monospace', default: 'Departure Mono' });

export function Discovery({ wide }: { wide: boolean }) {
  return (
    <View style={[styles.container, styles.discovery]}>
      <View style={styles.centerCopy}>
        <Heading style={styles.discoveryTitle}>Find the terms you’ll put to work.</Heading>
        <Muted style={styles.centerText}>Probability, sampling, estimation, and confidence intervals come together across six activities.</Muted>
      </View>
      {wide ? (
        <View style={styles.puzzle} aria-hidden>
          {puzzle.map(([before, word, after]) => (
            <View key={before} style={styles.puzzleRow}>
              <Text style={styles.letters}>{before}</Text>
              {word ? (
                <View style={styles.discoveryWord}>
                  <Svg
                    viewBox={`0 0 ${30.5 * word.length + 8} 44`}
                    width="100%" height={44} style={styles.wordOutline} aria-hidden
                  >
                    <Path
                      d={`M2 11h5V6h${30.5 * word.length - 6}v5h5v22h-5v5H7v-5H2z`}
                      fill="none" stroke={C.blueLine} strokeWidth={2}
                    />
                  </Svg>
                  <Text style={[styles.letters, styles.foundLetters]}>{word}</Text>
                </View>
              ) : null}
              <Text style={styles.letters}>{after}</Text>
            </View>
          ))}
        </View>
      ) : (
        <View style={styles.mobileWords} aria-hidden>
          {words.map(word => <Text key={word} style={styles.mobileWord}>{word}</Text>)}
        </View>
      )}
    </View>
  );
}

const closingWidth = 350;

export function Closing({ wide, inset }: { wide: boolean; inset: number }) {
  const { width } = useWindowDimensions();
  const frameHeight = Math.min(width - 48, closingWidth) * 475 / closingWidth;
  return (
    <View>
      <View style={[styles.container, styles.closing, wide && styles.wideClosing]}>
        <View style={styles.closingCopy}>
          <Heading>Bring your next problem.{'\n'}<Text style={styles.continuation}>Work through it step by step.</Text></Heading>
          <View style={styles.footerLinks}>
            <View style={styles.footerColumn}>
              <Eyebrow>STUDY</Eyebrow>
              <Link href="/explore" style={styles.footerLink}>All activities</Link>
              <Link href="/activity/4" style={styles.footerLink}>Central Limit Theorem</Link>
              <Link href="/activity/6" style={styles.footerLink}>Confidence intervals</Link>
            </View>
            <View style={styles.footerColumn}>
              <Eyebrow>WORKSPACE</Eyebrow>
              <Link href="/history" style={styles.footerLink}>Saved solutions</Link>
            </View>
          </View>
        </View>
        <Frame style={[styles.closingFrame, { minHeight: frameHeight }]}>
          <View style={styles.closingScene}>
            <Image accessible={false} source={require('@/assets/scenes/closing.png')} resizeMode="cover" style={styles.scene} />
            <View style={styles.frosted}>
              <Text style={styles.closingTitle}>Ready to solve a problem?</Text>
              <ActionButton href="/explore" title="Explore activities" icon="arrow-forward" variant="light" style={styles.start} />
            </View>
          </View>
        </Frame>
      </View>
      <View style={{ paddingBottom: inset, backgroundColor: '#b1d784' }}>
        <Image accessible={false} source={require('@/assets/scenes/grass-edge.png')} resizeMode="stretch" style={styles.grassEdge} />
        <Text style={styles.credit}>Johana Ingrid B. Calingasan · BSCpE 3-2</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { width: '100%', maxWidth: 1100, paddingHorizontal: 24, alignSelf: 'center' },
  edge: { height: 70, width: '100%', position: 'absolute', left: 0 },
  chapter: { paddingVertical: 52, gap: 28, borderTopWidth: 1, borderColor: C.line },
  wideChapter: { flexDirection: 'row', alignItems: 'center', paddingVertical: 96, gap: 78 },
  reverseChapter: { flexDirection: 'row-reverse' },
  chapterCopy: { gap: 16 },
  wideChapterCopy: { width: 340 },
  chapterMedia: { flex: 1, minWidth: 0 },
  capabilityTitle: { fontSize: 36, lineHeight: 40, letterSpacing: 0.32 },
  narrowCapabilityTitle: { fontSize: 28, lineHeight: 32 },
  continuation: { color: C.faint },
  disclosures: { marginTop: 16, gap: 8 },
  disclosure: { backgroundColor: '#ffffff99', borderWidth: 1, borderColor: '#00000019', borderRadius: 10, overflow: 'hidden' },
  disclosureKey: { minHeight: 46, paddingHorizontal: 16, flexDirection: 'row', gap: 12, alignItems: 'center' },
  index: { ...T.mono, fontSize: 10, color: C.muted },
  disclosureLabel: { ...T.label, flex: 1, fontSize: 14, lineHeight: 21 },
  disclosureBody: { paddingHorizontal: 16, paddingBottom: 13, gap: 10 },
  smallCopy: { fontSize: 13, lineHeight: 19 },
  start: { alignSelf: 'flex-start' },
  centerCopy: { gap: 14, alignItems: 'center', maxWidth: 620, alignSelf: 'center' },
  centerHeading: { textAlign: 'center' },
  centerText: { textAlign: 'center', maxWidth: 470 },
  examples: { paddingVertical: 64, alignItems: 'center', gap: 32 },
  coverGrid: { width: '100%', maxWidth: 840, padding: 12 },
  covers: { alignItems: 'center', gap: 20, paddingVertical: 20 },
  wideCovers: { flexDirection: 'row', justifyContent: 'center', alignItems: 'stretch', gap: 24 },
  coverLink: { width: '100%', maxWidth: 270 },
  coverFrame: { flex: 1, backgroundColor: '#f1f1eed9' },
  coverPaper: {
    flex: 1, borderRadius: 6, borderLeftWidth: 4, borderLeftColor: C.line,
    padding: 13, gap: 9, backgroundColor: C.paper,
  },
  coverTitle: { ...T.heading, fontSize: 22, lineHeight: 26 },
  wideCoverTitle: { minHeight: 52 },
  coverArt: { alignSelf: 'stretch', aspectRatio: 1.2, borderRadius: 3, marginVertical: 3, overflow: 'hidden' },
  coverFoot: { flexDirection: 'row', gap: 8, justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderColor: C.line, paddingTop: 8 },
  smallLabel: { ...T.label, fontSize: 12, lineHeight: 17, flexShrink: 1 },
  demo: { backgroundColor: C.sky, overflow: 'hidden' },
  scene: { position: 'absolute', top: 0, left: 0, width: '100%', height: '100%' },
  demoContent: { paddingVertical: 108, gap: 26 },
  white: { color: C.white, textAlign: 'center' },
  whiteSoft: { color: '#ffffffd9' },
  demoTabs: { flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', alignSelf: 'center', borderRadius: 8, backgroundColor: '#0f438866', padding: 3 },
  demoTab: { minHeight: 40, paddingHorizontal: 11, paddingVertical: 8, justifyContent: 'center', borderRadius: 6 },
  demoTabText: { ...T.label, fontSize: 13, lineHeight: 18, color: C.white },
  activeDemoTab: { backgroundColor: '#ffffff2e' },
  discovery: { paddingVertical: 108, alignItems: 'center', gap: 54 },
  discoveryTitle: { fontSize: 32, lineHeight: 37, textAlign: 'center', letterSpacing: 0.32 },
  puzzle: { width: '100%', maxWidth: 874, gap: 11, alignItems: 'center' },
  puzzleRow: { flexDirection: 'row', alignItems: 'center', height: 36 },
  letters: { fontFamily: pixel, color: C.faint, fontSize: 26, lineHeight: 36, letterSpacing: 7.8 },
  discoveryWord: { justifyContent: 'center', alignItems: 'center' },
  foundLetters: { color: C.text },
  wordOutline: { position: 'absolute', left: -5, width: '104%' },
  mobileWords: { flexDirection: 'row', justifyContent: 'center', flexWrap: 'wrap', gap: 9, maxWidth: 410 },
  mobileWord: {
    fontFamily: pixel, letterSpacing: 1.8, fontSize: 15, lineHeight: 22, color: C.text,
    paddingHorizontal: 10, paddingVertical: 6, borderColor: C.blueLine, borderWidth: 2, borderRadius: 5,
  },
  closing: { paddingTop: 56, paddingBottom: 94, borderTopWidth: 1, borderColor: C.line, gap: 36 },
  wideClosing: { paddingTop: 80, flexDirection: 'row', alignItems: 'center', gap: 80 },
  closingCopy: { flex: 1, gap: 36 },
  footerLinks: { flexDirection: 'row', gap: 24, flexWrap: 'wrap' },
  footerColumn: { gap: 9, minWidth: 132 },
  footerLink: { ...T.body, color: C.text, paddingVertical: 3 },
  closingFrame: { width: '100%', maxWidth: closingWidth, alignSelf: 'center', backgroundColor: C.paper },
  closingScene: { flexGrow: 1, overflow: 'hidden', borderRadius: 8, backgroundColor: C.green, justifyContent: 'flex-end' },
  frosted: {
    margin: 12, padding: 16, gap: 13, borderRadius: 8, backgroundColor: '#224f3bbb', borderTopWidth: 1, borderColor: '#ffffff3d',
    ...Platform.select({ web: { backdropFilter: 'blur(25px)' } }),
  },
  closingTitle: { ...T.heading, color: C.white, fontSize: 24, lineHeight: 28 },
  grassEdge: { position: 'absolute', top: -60, height: 61, width: '100%' },
  credit: { ...T.body, fontSize: 12, paddingHorizontal: 18, paddingVertical: 12, textAlign: 'center', color: '#345c32' },
});
