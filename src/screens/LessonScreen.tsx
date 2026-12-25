import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, ScrollView, StyleSheet, View } from 'react-native';
import { Bit } from '../components/Bit';
import { CodeSample } from '../components/CodeSample';
import { Icon } from '../components/Icon';
import { Chip, InkButton, InkCard, T } from '../components/Ink';
import { Controls, PaceProvider, ReadingFuse, usePlayer } from '../components/Player';
import { Reveal } from '../components/Reveal';
import { Lesson } from '../lessons';
import { MAX_FAILS, useProgress } from '../progress';
import { C, NATIVE_DRIVER, S } from '../theme';
import { Quiz } from './Quiz';

export function LessonScreen({ lesson, onBack }: { lesson: Lesson; onBack: () => void }) {
  const steps = useMemo(() => lesson.build(), [lesson]);
  const captions = useMemo(() => steps.map((s) => s.caption), [steps]);
  const p = usePlayer(captions);
  const { markWatched, progress } = useProgress();
  const [w, setW] = useState(0);
  const [mode, setMode] = useState<'learn' | 'quiz'>('learn');
  const [toast, setToast] = useState<string | null>(null);
  const scroll = useRef<any>(null);
  const step = steps[p.i];
  const Scene = lesson.Scene;

  // caption pops whenever the step changes
  const pop = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    pop.setValue(0);
    // a gentle settle (not a snap) so the new caption arrives calmly and is easy to start reading
    Animated.spring(pop, { toValue: 1, friction: 8, tension: 40, useNativeDriver: NATIVE_DRIVER }).start();
  }, [p.i]);

  useEffect(() => {
    if (p.atEnd) {
      const wasLocked = (progress.lessons[lesson.id]?.fails ?? 0) >= MAX_FAILS;
      const gain = markWatched(lesson.id);
      const unlocked = wasLocked ? 'Fresh questions unlocked!' : '';
      if (gain) setToast(`+${gain} XP for finishing the scene. ${unlocked}`.trim());
      else if (unlocked) setToast(`${unlocked} Take the challenge again.`);
    }
  }, [p.atEnd]);
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 4500);
    return () => clearTimeout(t);
  }, [toast]);

  // from the quiz: rewind the scene so watching it to the end again counts as a replay
  const replayScene = () => {
    p.reset();
    setMode('learn');
    scroll.current?.scrollTo({ y: 0, animated: true });
  };

  const startQuiz = () => {
    setMode('quiz');
    scroll.current?.scrollTo({ y: 0, animated: true });
  };

  return (
    <View style={{ flex: 1 }}>
      <ScrollView ref={scroll} contentContainerStyle={styles.scroll}>
        <View style={styles.column}>
          <Reveal delay={0}>
            <View style={styles.topbar}>
              <InkButton onPress={mode === 'quiz' ? () => setMode('learn') : onBack} label={mode === 'quiz' ? 'Back to scene' : 'Back to map'} innerStyle={{ paddingHorizontal: 10, paddingVertical: 8 }}>
                <Icon name="back" size={18} />
                <T v="bodyBold">{mode === 'quiz' ? 'Scene' : 'Map'}</T>
              </InkButton>
              <View style={{ flex: 1 }}>
                <T v="display" accessibilityRole="header" style={{ fontSize: S.xxl }}>
                  {lesson.place}
                </T>
              </View>
              <View style={styles.xpPill}>
                <T v="small" color={C.paper}>
                  {progress.xp} XP
                </T>
              </View>
            </View>
            <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 6, marginBottom: 14, flexWrap: 'wrap' }}>
              <Chip bg={lesson.accent} color={C.paper}>
                {lesson.topic}
              </Chip>
              <T v="body">{lesson.hook}</T>
            </View>
          </Reveal>

          {mode === 'quiz' ? (
            <Quiz lesson={lesson} onBack={onBack} onReplay={replayScene} />
          ) : (
            <>
              <Reveal delay={120}>
                <InkCard bg={lesson.stage} radius={22}>
                  <View onLayout={(e) => setW(e.nativeEvent.layout.width)} style={{ height: lesson.stageH }}>
                    <View style={[StyleSheet.absoluteFill, styles.stageGrid]} />
                    {w > 0 && (
                      <PaceProvider value={p.speed}>
                        <Scene state={step.state} w={w} h={lesson.stageH} />
                      </PaceProvider>
                    )}
                  </View>
                  <View style={styles.stepBar}>
                    {steps.map((_, i) => (
                      <View key={i} style={{ flex: 1, height: 6, borderRadius: 3, backgroundColor: i <= p.i ? lesson.accent : C.paper, borderWidth: 1.5, borderColor: C.ink }} />
                    ))}
                  </View>
                </InkCard>
              </Reveal>

              <Reveal delay={240}>
                <View style={styles.captionRow}>
                  <Animated.View style={{ transform: [{ rotate: pop.interpolate({ inputRange: [0, 1], outputRange: ['-12deg', '0deg'] }) }] }}>
                    <Bit size={66} mood={step.mood ?? 'happy'} color={lesson.accent === C.tomato ? C.tomato : C.tomato} />
                  </Animated.View>
                  <Animated.View style={{ flex: 1, opacity: pop, transform: [{ scale: pop.interpolate({ inputRange: [0, 1], outputRange: [0.94, 1] }) }] }}>
                    <InkCard radius={16} drop={4}>
                      <View style={{ padding: 12, minHeight: 74, justifyContent: 'center' }} accessibilityLiveRegion="polite">
                        <T v="small" color={C.shade} style={{ marginBottom: 2 }}>
                          Step {p.i + 1} of {p.n}
                        </T>
                        <T v="bodyBold">{step.caption}</T>
                        <ReadingFuse p={p} color={lesson.accent} />
                      </View>
                    </InkCard>
                    <View style={styles.tail} />
                  </Animated.View>
                </View>
              </Reveal>

              <Reveal delay={340}>
                <Controls p={p} accent={lesson.accent} />
              </Reveal>

              <Reveal delay={440}>
                <InkCard style={{ marginTop: 22 }}>
                  <View style={{ padding: 18, gap: 12 }}>
                    <T v="title">How it works</T>
                    {lesson.explain.map((para, i) => (
                      <T key={i} v="body">
                        {para}
                      </T>
                    ))}
                    <T v="title" style={{ marginTop: 6 }}>
                      Town talk, code talk
                    </T>
                    <View style={{ borderWidth: 2.5, borderColor: C.ink, borderRadius: 12, overflow: 'hidden' }}>
                      {lesson.mapping.map(([a, b], i) => (
                        <View key={a} style={[styles.mapRow, i > 0 && { borderTopWidth: 2, borderColor: C.ink }]}>
                          <T v="body" style={{ flex: 1, paddingVertical: 8 }}>
                            {a}
                          </T>
                          <View style={{ flex: 1, backgroundColor: C.ink, paddingHorizontal: 10, paddingVertical: 8, justifyContent: 'center' }}>
                            <T v="bodyBold" color={C.sun}>
                              {b}
                            </T>
                          </View>
                        </View>
                      ))}
                    </View>
                    <T v="title" style={{ marginTop: 6 }}>
                      How fast?
                    </T>
                    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
                      {lesson.costs.map(([k, v]) => (
                        <View key={k} style={styles.cost}>
                          <T v="small" color={C.shade}>
                            {k}
                          </T>
                          <T v="title" style={{ fontSize: 18 }}>
                            {v}
                          </T>
                        </View>
                      ))}
                    </View>
                    <T v="body">
                      <T v="bodyBold">Where you'll meet it: </T>
                      {lesson.seenIn}
                    </T>
                  </View>
                </InkCard>
              </Reveal>

              <Reveal delay={490}>
                <CodeSample lessonId={lesson.id} accent={lesson.accent} />
              </Reveal>

              <Reveal delay={540}>
                <InkButton onPress={startQuiz} bg={C.tomato} style={{ marginTop: 18, alignSelf: 'center' }} innerStyle={{ paddingVertical: 14, paddingHorizontal: 26 }} label="Take the challenge">
                  <T v="title" color={C.paper}>
                    Take the challenge
                  </T>
                </InkButton>
              </Reveal>
            </>
          )}
          <View style={{ height: 120 }} />
        </View>
      </ScrollView>
      {toast && (
        <Reveal style={styles.toast}>
          <InkCard bg={C.pool} radius={14} drop={4}>
            <T v="bodyBold" color={C.paper} style={{ paddingHorizontal: 16, paddingVertical: 10 }}>
              {toast}
            </T>
          </InkCard>
        </Reveal>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 16, paddingTop: 18, alignItems: 'center' },
  column: { width: '100%', maxWidth: 760 },
  topbar: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  xpPill: { backgroundColor: C.ink, borderRadius: 999, paddingHorizontal: 12, paddingVertical: 6 },
  stageGrid: { opacity: 0.5, borderBottomWidth: 0 },
  stepBar: { flexDirection: 'row', gap: 3, padding: 10, borderTopWidth: 3, borderColor: C.ink, backgroundColor: C.paper },
  captionRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginTop: 16, marginBottom: 14 },
  tail: { position: 'absolute', left: -10, top: 28, width: 0, height: 0, borderTopWidth: 9, borderBottomWidth: 9, borderRightWidth: 12, borderTopColor: 'transparent', borderBottomColor: 'transparent', borderRightColor: C.ink },
  mapRow: { flexDirection: 'row', alignItems: 'stretch', paddingLeft: 12, gap: 10, alignContent: 'center' },
  cost: { borderWidth: 2.5, borderColor: C.ink, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 6, backgroundColor: C.mint },
  toast: { position: 'absolute', bottom: 28, alignSelf: 'center' },
});
