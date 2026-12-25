import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { CODE_LANGS, CodeLang, DEFAULT_LANG, LANG_LABEL, SAMPLES } from '../samples';
import { C, F, INK_W, NATIVE_DRIVER } from '../theme';
import { Icon } from './Icon';
import { InkButton, InkCard, T } from './Ink';

/** Code colors: the town's palette printed on a plum chalkboard. */
const K = {
  board: C.ink,
  gutter: '#8E7BA6',
  plain: '#F4EEFA',
  keyword: C.sun,
  string: C.mint,
  comment: C.blush,
  number: C.sky,
  type: '#FFA58A',
};

const KEYWORDS: Record<CodeLang, Set<string>> = {
  java: new Set('public private protected static final class new void int boolean return if else while for import true false null this String'.split(' ')),
  python: new Set('def class return if elif else while for in not and or is None True False import from print'.split(' ')),
  javascript: new Set('const let var function class new return if else while for of in this null true false constructor'.split(' ')),
};

type Tok = { text: string; kind: keyof typeof K };

/** A tiny one-line highlighter: enough for short teaching samples, no dependency. */
function tokenize(line: string, lang: CodeLang): Tok[] {
  const comment = lang === 'python' ? '#.*' : '\\/\\/.*';
  const re = new RegExp(`(f?"(?:[^"\\\\]|\\\\.)*"|'(?:[^'\\\\]|\\\\.)*')|(${comment})|(\\b\\d+\\b)|([A-Za-z_]\\w*)|(\\s+|.)`, 'g');
  const out: Tok[] = [];
  let m: RegExpExecArray | null;
  while ((m = re.exec(line))) {
    const [text, str, com, num, word] = m;
    let kind: Tok['kind'] = 'plain';
    if (str) kind = 'string';
    else if (com) kind = 'comment';
    else if (num) kind = 'number';
    else if (word) kind = KEYWORDS[lang].has(word) ? 'keyword' : /^[A-Z]/.test(word) ? 'type' : 'plain';
    const last = out[out.length - 1];
    if (last && last.kind === kind) last.text += text;
    else out.push({ text, kind });
  }
  return out;
}

const EXT: Record<CodeLang, string> = { java: '.java', python: '.py', javascript: '.js' };
const LANG_KEY = 'algoville.codeLang.v1';
let rememberedLang: CodeLang | null = null;

function useSpring(trigger: unknown) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let cancelled = false;
    v.setValue(0);
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduce) => {
        if (cancelled) return;
        if (reduce) v.setValue(1);
        else Animated.spring(v, { toValue: 1, friction: 7, tension: 70, useNativeDriver: NATIVE_DRIVER }).start();
      });
    return () => {
      cancelled = true;
    };
  }, [trigger]);
  return v;
}

/** "Show the code" button and the sample program panel for one stop. Java opens first; the last tab picked is remembered. */
export function CodeSample({ lessonId, accent }: { lessonId: string; accent: string }) {
  const sample = SAMPLES[lessonId];
  const [open, setOpen] = useState(false);
  const [lang, setLangState] = useState<CodeLang>(rememberedLang ?? DEFAULT_LANG);

  useEffect(() => {
    if (rememberedLang) return;
    AsyncStorage.getItem(LANG_KEY)
      .then((saved) => {
        if (saved && (CODE_LANGS as readonly string[]).includes(saved)) {
          rememberedLang = saved as CodeLang;
          setLangState(saved as CodeLang);
        }
      })
      .catch(() => {});
  }, []);

  const setLang = (l: CodeLang) => {
    rememberedLang = l;
    setLangState(l);
    AsyncStorage.setItem(LANG_KEY, l).catch(() => {});
  };

  if (!sample) return null;

  return (
    <View style={{ marginTop: 18 }}>
      <InkButton
        onPress={() => setOpen((o) => !o)}
        bg={open ? C.ink : C.sun}
        style={{ alignSelf: 'flex-start' }}
        innerStyle={{ paddingVertical: 12, paddingHorizontal: 18 }}
        label={open ? 'Hide the code' : 'Show the code'}
      >
        <Icon name="code" size={22} color={open ? C.sun : C.ink} />
        <T v="title" color={open ? C.sun : C.ink}>
          {open ? 'Hide the code' : 'Show the code'}
        </T>
      </InkButton>
      {open && <Panel lessonId={lessonId} lang={lang} setLang={setLang} accent={accent} />}
    </View>
  );
}

function Panel({ lessonId, lang, setLang, accent }: { lessonId: string; lang: CodeLang; setLang: (l: CodeLang) => void; accent: string }) {
  const sample = SAMPLES[lessonId];
  const { code, output } = sample[lang];
  const lines = code.split('\n');
  const pop = useSpring('open');
  const swap = useSpring(lang);

  return (
    <Animated.View
      style={{
        marginTop: 14,
        opacity: pop.interpolate({ inputRange: [0, 0.35, 1], outputRange: [0, 1, 1] }),
        transform: [
          { translateY: pop.interpolate({ inputRange: [0, 1], outputRange: [-14, 0] }) },
          { rotate: pop.interpolate({ inputRange: [0, 1], outputRange: ['1.5deg', '0deg'] }) },
        ],
      }}
    >
      <T v="body" style={{ marginBottom: 10 }}>
        {sample.blurb}
      </T>

      {/* folder tabs sit on the board's top edge */}
      <View style={styles.tabs} accessibilityRole="tablist">
        {CODE_LANGS.map((l) => {
          const on = l === lang;
          return (
            <Pressable
              key={l}
              onPress={() => setLang(l)}
              accessibilityRole="tab"
              accessibilityState={{ selected: on }}
              accessibilityLabel={`${LANG_LABEL[l]} code`}
              style={({ focused }: any) => [styles.tab, on ? styles.tabOn : styles.tabOff, focused && styles.focus]}
            >
              <T v="small" color={on ? C.sun : C.ink}>
                {LANG_LABEL[l]}
              </T>
            </Pressable>
          );
        })}
      </View>

      <InkCard bg={K.board} radius={16} style={{ marginTop: -INK_W }}>
        <View style={styles.fileBar}>
          <View style={[styles.fileDot, { backgroundColor: accent }]} />
          <Text style={styles.fileName}>
            {sample.file}
            {EXT[lang]}
          </Text>
        </View>
        <Animated.View style={{ flexDirection: 'row', paddingVertical: 12, opacity: swap.interpolate({ inputRange: [0, 1], outputRange: [0.15, 1] }) }}>
          <View style={styles.gutter} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {lines.map((_, i) => (
              <Text key={i} style={[styles.code, { color: K.gutter, textAlign: 'right' }]}>
                {i + 1}
              </Text>
            ))}
          </View>
          <ScrollView horizontal showsHorizontalScrollIndicator contentContainerStyle={{ paddingRight: 18 }}>
            <Text selectable style={styles.code} accessibilityLabel={`${LANG_LABEL[lang]} sample code`}>
              {lines.map((line, i) => (
                <Text key={i}>
                  {tokenize(line, lang).map((t, j) => (
                    <Text key={j} style={t.kind === 'comment' ? styles.comment : { color: K[t.kind] }}>
                      {t.text}
                    </Text>
                  ))}
                  {i < lines.length - 1 ? '\n' : ''}
                </Text>
              ))}
            </Text>
          </ScrollView>
        </Animated.View>
      </InkCard>

      {/* the program's output, printed like a diner receipt */}
      <View style={styles.receiptWrap}>
        <View style={styles.receipt}>
          <T v="small" color={C.shade} style={{ marginBottom: 4 }}>
            Run it and it prints
          </T>
          <Text selectable style={[styles.code, { color: C.ink }]}>
            {output}
          </Text>
        </View>
      </View>
    </Animated.View>
  );
}

const MONO = 'VictorMono_500Medium';
const MONO_ITALIC = 'VictorMono_400Regular_Italic';
// Victor Mono draws -> and != as arrows and ≠; learners should see the characters they type.
const NO_LIGATURES = { fontVariant: ['no-common-ligatures', 'no-contextual'] as any };

const styles = StyleSheet.create({
  tabs: { flexDirection: 'row', gap: 6, paddingLeft: 14, zIndex: 1 },
  tab: { borderWidth: INK_W, borderColor: C.ink, borderBottomWidth: 0, borderTopLeftRadius: 12, borderTopRightRadius: 12, paddingHorizontal: 14, paddingTop: 7, paddingBottom: 8 },
  tabOn: { backgroundColor: C.ink },
  tabOff: { backgroundColor: C.paper, marginTop: 5, paddingBottom: 5 },
  focus: { outlineColor: C.tomato, outlineWidth: 3, outlineStyle: 'solid', outlineOffset: 2 } as any,
  fileBar: { flexDirection: 'row', alignItems: 'center', gap: 8, paddingHorizontal: 14, paddingVertical: 8, borderBottomWidth: 2, borderColor: '#4A3863' },
  fileDot: { width: 10, height: 10, borderRadius: 5, borderWidth: 2, borderColor: C.paper },
  fileName: { fontFamily: MONO_ITALIC, fontSize: 13, color: '#CBB9E0', ...NO_LIGATURES },
  gutter: { paddingLeft: 10, paddingRight: 12, minWidth: 38 },
  code: { fontFamily: MONO, fontSize: 13, lineHeight: 20, color: K.plain, ...NO_LIGATURES },
  comment: { fontFamily: MONO_ITALIC, color: K.comment, ...NO_LIGATURES },
  receiptWrap: { alignSelf: 'flex-start', marginTop: -6, marginLeft: 18, transform: [{ rotate: '-1deg' }] },
  receipt: {
    backgroundColor: C.paper,
    borderWidth: 2.5,
    borderColor: C.ink,
    borderTopWidth: 0,
    borderStyle: 'solid',
    borderBottomLeftRadius: 6,
    borderBottomRightRadius: 6,
    paddingHorizontal: 14,
    paddingTop: 14,
    paddingBottom: 12,
    minWidth: 220,
  },
});
