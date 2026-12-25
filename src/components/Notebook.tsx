import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import Svg, { Defs, Line, Pattern, Rect } from 'react-native-svg';
import type { Primer } from '../primers';
import { C, F, INK_W, NATIVE_DRIVER, S } from '../theme';
import { textOn } from '../contrast';
import { Bit } from './Bit';
import { Icon } from './Icon';
import { InkButton, InkCard, T } from './Ink';

const PAPER = '#FFF8E6';
const RULE = '#BFD8EE';
const MARGIN = '#F2542D';
const RULE_GAP = 26;
// Victor Mono draws != and -> as symbols; show learners the characters they actually type.
const NO_LIGATURES = { fontVariant: ['no-common-ligatures', 'no-contextual'] as any };

type PageId = 'idea' | 'words' | 'when' | 'code' | 'traps';
const PAGES: { id: PageId; tab: string; title: string; color: string }[] = [
  { id: 'idea', tab: 'Idea', title: 'The big idea', color: C.sun },
  { id: 'words', tab: 'Words', title: "Words you'll hear", color: C.sky },
  { id: 'when', tab: 'When', title: 'When to use it', color: C.mint },
  { id: 'code', tab: 'Code', title: 'What it looks like in code', color: C.dim },
  { id: 'traps', tab: 'Traps', title: 'Watch out for', color: C.blush },
];

/**
 * Bit's notebook: a tabbed field guide to the stop's topic, written for players who are new to code.
 * Code is Java, the app's default language. Five short pages, flipped with index tabs or the "Next page" button.
 */
export function Notebook({ primer, topic, accent }: { primer: Primer; topic: string; accent: string }) {
  const [page, setPage] = useState(0);
  const flip = useRef(new Animated.Value(1)).current;
  const reduce = useRef(false);

  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((r) => (reduce.current = r));
  }, []);

  const go = (i: number) => {
    if (i === page) return;
    setPage(i);
    if (reduce.current) return flip.setValue(1);
    flip.setValue(0);
    Animated.spring(flip, { toValue: 1, friction: 7, tension: 70, useNativeDriver: NATIVE_DRIVER }).start();
  };

  const current = PAGES[page];
  const last = page === PAGES.length - 1;

  return (
    <InkCard style={{ marginTop: 22 }} bg={PAPER}>
      {/* cover strip */}
      <View style={[styles.cover, { backgroundColor: accent }]}>
        <Bit size={46} />
        <View style={{ flex: 1 }}>
          <T v="title" color={textOn(accent, true)} accessibilityRole="header">
            Bit's notebook
          </T>
          <T v="small" color={textOn(accent)}>
            {topic}, in plain words
          </T>
        </View>
      </View>

      {/* index tabs */}
      <View style={styles.tabs} accessibilityRole="tablist">
        <View style={styles.tabLine} />
        {PAGES.map((pg, i) => {
          const on = i === page;
          return (
            <Pressable
              key={pg.id}
              onPress={() => go(i)}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={pg.title}
              style={[styles.tab, { backgroundColor: on ? PAPER : pg.color }, on ? styles.tabOn : styles.tabOff]}
            >
              <Text style={[styles.tabText, on && { fontFamily: F.display, fontSize: 15 }]} numberOfLines={1}>
                {pg.tab}
              </Text>
            </Pressable>
          );
        })}
      </View>

      {/* the page */}
      <View>
        <RuledPaper />
        <Animated.View
          style={[
            styles.page,
            {
              opacity: flip.interpolate({ inputRange: [0, 0.5, 1], outputRange: [0, 1, 1] }),
              transform: [
                { translateX: flip.interpolate({ inputRange: [0, 1], outputRange: [22, 0] }) },
                { rotate: flip.interpolate({ inputRange: [0, 1], outputRange: ['1.2deg', '0deg'] }) },
              ],
            },
          ]}
        >
          <View style={{ alignSelf: 'flex-start', marginBottom: 12 }}>
            <View style={[styles.highlight, { backgroundColor: current.color }]} />
            <T v="title">{current.title}</T>
          </View>

          {current.id === 'idea' && <IdeaPage primer={primer} />}
          {current.id === 'words' && <WordsPage primer={primer} />}
          {current.id === 'when' && <WhenPage primer={primer} />}
          {current.id === 'code' && <CodePage primer={primer} />}
          {current.id === 'traps' && <TrapsPage primer={primer} />}

          <View style={styles.footer}>
            <T v="small" color={C.shade}>
              Page {page + 1} of {PAGES.length}
            </T>
            <InkButton
              onPress={() => go(last ? 0 : page + 1)}
              label={last ? 'Back to the first page' : 'Next page'}
              innerStyle={{ paddingVertical: 7, paddingHorizontal: 12 }}
            >
              <T v="bodyBold">{last ? 'Start over' : 'Next page'}</T>
              <Icon name={last ? 'restart' : 'next'} size={16} color={accent} />
            </InkButton>
          </View>
        </Animated.View>
      </View>
    </InkCard>
  );
}

function RuledPaper() {
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%">
        <Defs>
          <Pattern id="rules" x={0} y={8} width={8} height={RULE_GAP} patternUnits="userSpaceOnUse">
            <Line x1={0} y1={RULE_GAP - 1} x2={8} y2={RULE_GAP - 1} stroke={RULE} strokeWidth={1.2} />
          </Pattern>
        </Defs>
        <Rect x={0} y={0} width="100%" height="100%" fill="url(#rules)" />
      </Svg>
      <View style={styles.margin} />
    </View>
  );
}

function IdeaPage({ primer }: { primer: Primer }) {
  return (
    <View style={{ gap: 10 }}>
      {primer.what.map((p, i) => (
        <T key={i} v={i === 0 ? 'bodyBold' : 'body'} style={i === 0 ? { fontSize: 18, lineHeight: 26 } : undefined}>
          {p}
        </T>
      ))}
    </View>
  );
}

function WordsPage({ primer }: { primer: Primer }) {
  return (
    <View style={{ gap: 10 }}>
      {primer.words.map(([term, plain]) => (
        <View key={term} style={styles.wordRow}>
          <View style={styles.term}>
            <Text style={styles.termText}>{term}</Text>
          </View>
          <T v="body" style={{ flex: 1, minWidth: 180 }}>
            {plain}
          </T>
        </View>
      ))}
    </View>
  );
}

function WhenPage({ primer }: { primer: Primer }) {
  return (
    <View style={{ gap: 10 }}>
      {primer.use.map((u) => (
        <View key={u} style={styles.bullet}>
          <View style={[styles.dot, { backgroundColor: C.pool }]}>
            <Icon name="check" size={14} color={C.paper} />
          </View>
          <T v="body" style={{ flex: 1 }}>
            {u}
          </T>
        </View>
      ))}
      <View style={[styles.bullet, styles.skip]}>
        <View style={[styles.dot, { backgroundColor: C.tomato }]}>
          <Icon name="cross" size={14} color={C.paper} />
        </View>
        <T v="body" style={{ flex: 1 }}>
          <T v="bodyBold">Not the best fit when: </T>
          {primer.skip}
        </T>
      </View>
    </View>
  );
}

const KEYWORDS = /^(class|void|int|boolean|while|for|if|else|return|new|break|continue|null|true|false)$/;

/** A tiny highlighter: keywords, strings, numbers and comments. Enough for the notebook's snippets. */
function CodeLine({ line }: { line: string }) {
  const cut = line.indexOf('//');
  const code = cut >= 0 ? line.slice(0, cut) : line;
  const comment = cut >= 0 ? line.slice(cut) : '';
  const parts = code.split(/("[^"]*"|\b\d+\b|\b[a-z]+\b|\b[A-Z]\w*\b)/g).filter((s) => s !== '');
  return (
    <Text style={styles.codeText}>
      {parts.map((s, i) => {
        const color = s.startsWith('"') ? C.mint : /^\d+$/.test(s) ? C.blush : KEYWORDS.test(s) ? '#FF9E7A' : /^[A-Z]/.test(s) ? C.sky : C.paper;
        return (
          <Text key={i} style={{ color }}>
            {s}
          </Text>
        );
      })}
      {comment ? <Text style={{ color: C.sun, fontFamily: 'VictorMono_400Regular_Italic' }}>{comment}</Text> : null}
      {line === '' ? ' ' : null}
    </Text>
  );
}

function CodePage({ primer }: { primer: Primer }) {
  return (
    <View style={{ gap: 10 }}>
      <View style={styles.board}>
        <View style={styles.boardBar}>
          {[C.tomato, C.sun, C.pool].map((c) => (
            <View key={c} style={[styles.light, { backgroundColor: c }]} />
          ))}
          <Text style={[styles.codeText, { color: C.dim, fontSize: 12, marginLeft: 6 }]}>java</Text>
        </View>
        <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ padding: 12 }}>
          <View>
            {primer.code.map((line, i) => (
              <View key={i} style={{ flexDirection: 'row' }}>
                <Text style={[styles.codeText, styles.lineNo]}>{i + 1}</Text>
                <CodeLine line={line} />
              </View>
            ))}
          </View>
        </ScrollView>
      </View>
      <T v="body">{primer.codeNote}</T>
    </View>
  );
}

function TrapsPage({ primer }: { primer: Primer }) {
  return (
    <View style={{ gap: 14, paddingTop: 2 }}>
      {primer.traps.map((t, i) => (
        <View key={t} style={[styles.sticky, { transform: [{ rotate: i % 2 ? '0.8deg' : '-0.8deg' }] }]}>
          <View style={styles.tape} />
          <T v="body">
            <T v="bodyBold">{i === 0 ? 'Oops #1: ' : `Oops #${i + 1}: `}</T>
            {t}
          </T>
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  cover: { flexDirection: 'row', alignItems: 'center', gap: 10, paddingHorizontal: 14, paddingVertical: 8, borderBottomWidth: INK_W, borderColor: C.ink },
  tabs: { flexDirection: 'row', alignItems: 'flex-end', gap: 4, paddingHorizontal: 10, paddingTop: 10, backgroundColor: C.ink + '14' },
  tabLine: { position: 'absolute', left: 0, right: 0, bottom: 0, height: INK_W, backgroundColor: C.ink },
  tab: {
    flex: 1,
    alignItems: 'center',
    borderWidth: INK_W,
    borderColor: C.ink,
    borderTopLeftRadius: 12,
    borderTopRightRadius: 12,
    paddingHorizontal: 2,
  },
  tabOn: { paddingTop: 9, paddingBottom: 9 + INK_W, borderBottomWidth: 0 },
  tabOff: { paddingTop: 6, paddingBottom: 5, marginBottom: INK_W },
  tabText: { fontFamily: F.bold, fontSize: S.sm, color: C.ink },
  margin: { position: 'absolute', left: 30, top: 0, bottom: 0, width: 2, backgroundColor: MARGIN, opacity: 0.55 },
  page: { paddingLeft: 44, paddingRight: 16, paddingTop: 16, paddingBottom: 14 },
  highlight: { position: 'absolute', left: -6, right: -8, bottom: 2, height: 12, borderRadius: 4, transform: [{ skewX: '-12deg' }] },
  footer: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 18, gap: 10 },
  wordRow: { flexDirection: 'row', flexWrap: 'wrap', alignItems: 'flex-start', columnGap: 10, rowGap: 4 },
  term: { backgroundColor: C.ink, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 3, minWidth: 86, alignItems: 'center' },
  termText: { fontFamily: F.mono, fontSize: 14, color: C.sun, ...NO_LIGATURES },
  bullet: { flexDirection: 'row', gap: 10, alignItems: 'flex-start' },
  dot: { width: 24, height: 24, borderRadius: 12, borderWidth: 2, borderColor: C.ink, alignItems: 'center', justifyContent: 'center', marginTop: 1 },
  skip: { marginTop: 4, padding: 10, borderWidth: 2, borderColor: C.ink, borderStyle: 'dashed', borderRadius: 12, backgroundColor: C.paper },
  board: { marginLeft: -28, backgroundColor: C.ink, borderRadius: 14, borderWidth: INK_W, borderColor: C.ink, overflow: 'hidden' },
  boardBar: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 7, backgroundColor: '#3A2952' },
  light: { width: 10, height: 10, borderRadius: 5 },
  codeText: { fontFamily: F.mono, fontSize: 13, lineHeight: 21, color: C.paper, ...NO_LIGATURES },
  lineNo: { color: C.shade, width: 20, textAlign: 'right', marginRight: 10 },
  sticky: { backgroundColor: '#FFE9A8', borderWidth: 2.5, borderColor: C.ink, borderRadius: 6, padding: 12, paddingTop: 16 },
  tape: { position: 'absolute', top: -9, alignSelf: 'center', width: 60, height: 16, backgroundColor: C.blush, opacity: 0.85, borderWidth: 1.5, borderColor: C.ink, transform: [{ rotate: '-3deg' }] },
});
