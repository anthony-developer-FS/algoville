import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Animated, BackHandler, ScrollView, StyleSheet, View } from 'react-native';
import { Bit } from '../components/Bit';
import { CodeSample } from '../components/CodeSample';
import { Explainer } from '../components/Explainer';
import { Icon, Stars } from '../components/Icon';
import { Notebook } from '../components/Notebook';
import { Chip, InkButton, InkCard, T } from '../components/Ink';
import { Controls, PaceProvider, ReadingFuse, usePlayer } from '../components/Player';
import { Reveal } from '../components/Reveal';
import { SpeedPanel } from '../components/SpeedPanel';
import { Lesson } from '../lessons';
import { PRIMERS } from '../primers';
import { MAX_FAILS, useProgress } from '../progress';
import { C, NATIVE_DRIVER, S } from '../theme';
import { textOn } from '../contrast';
import { Quiz } from './Quiz';

export function LessonScreen({ lesson, onBack }: { lesson: Lesson; onBack: () => void }) {
  const steps = useMemo(() => lesson.build(), [lesson]);
  const captions = useMemo(() => steps.map((s) => s.caption), [steps]);
  const p = usePlayer(captions);
  const { markWatched, markCleared, progress, starsFor } = useProgress();
  const [w, setW] = useState(0);
  const [mode, setMode] = useState<'learn' | 'play' | 'quiz'>('learn');
  // Each visit to play mode gets a fresh game session.
  const [play, setPlay] = useState({ key: 0, firstTime: true, clearedGain: null as number | null, which: null as string | null });
  // Practice games clear on their own (this visit only); they never clear the stop.
  const [practiced, setPracticed] = useState<string[]>([]);
  const [toast, setToast] = useState<string | null>(null);
  const scroll = useRef<any>(null);
  const step = steps[p.i];
  const Scene = lesson.Scene;
  const practice = lesson.practice?.find((x) => x.id === play.which) ?? null;
  const Game = practice ? practice.Game : lesson.Game;
  const cleared = !!progress.stops[lesson.id]?.cleared;

  // caption pops whenever the step changes
  const pop = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    pop.setValue(0);
    // a gentle settle (not a snap) so the new caption arrives calmly and is easy to start reading
    Animated.spring(pop, { toValue: 1, friction: 8, tension: 40, useNativeDriver: NATIVE_DRIVER }).start();
  }, [p.i]);

  useEffect(() => {
    if (p.atEnd) {
      const wasLocked = (progress.stops[lesson.id]?.fails ?? 0) >= MAX_FAILS;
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

  // Android hardware back: play and the quiz go back to the scene first, the same as the Scene
  // button. From the scene it goes back to where the lesson was opened from.
  const backRef = useRef(onBack);
  backRef.current = onBack;
  useEffect(() => {
    const sub = BackHandler.addEventListener('hardwareBackPress', () => {
      if (mode !== 'learn') setMode('learn');
      else backRef.current();
      return true;
    });
    return () => sub.remove();
  }, [mode]);

  const toTop = (animated: boolean) => scroll.current?.scrollTo({ y: 0, animated });
  const startQuiz = () => {
    setMode('quiz');
    toTop(true);
  };
  const startPlay = (which: string | null = null) => {
    setPlay((g) => ({ key: g.key + 1, firstTime: which ? !practiced.includes(which) : !cleared, clearedGain: null, which }));
    setMode('play');
    toTop(false);
  };
  const watchAgain = () => {
    p.reset();
    setMode('learn');
    toTop(false);
  };
  const onCleared = () => {
    if (practice) {
      setPracticed((xs) => (xs.includes(practice.id) ? xs : [...xs, practice.id]));
      setPlay((g) => ({ ...g, clearedGain: 0 }));
      return;
    }
    const gain = markCleared(lesson.id);
    if (gain) setToast(`+${gain} XP for clearing with no mistakes`);
    setPlay((g) => ({ ...g, clearedGain: gain }));
  };

  // The "More practice" list, shown under the play button or the challenge button.
  const practiceList = lesson.practice ? (
    <View style={{ marginTop: 22, gap: 10 }}>
      <T v="title" accessibilityRole="header">
        More practice
      </T>
      <T v="small" color={C.shade}>
        {lesson.practice.length === 3 ? 'Three' : lesson.practice.length === 2 ? 'Two' : 'More'} different games on the same idea. They don't change your stars, they just make it stick.
      </T>
      {lesson.practice.map((x) => (
        <InkButton key={x.id} onPress={() => startPlay(x.id)} label={`Practice: ${x.name}. ${x.blurb}`} innerStyle={{ padding: 12, justifyContent: 'flex-start', gap: 12 }}>
          <T style={{ fontSize: 28, lineHeight: 34 }}>{x.icon}</T>
          <View style={{ flex: 1 }}>
            <T v="title" style={{ fontSize: 18, lineHeight: 22 }}>
              {x.name}
            </T>
            <T v="body">{x.blurb}</T>
          </View>
          {practiced.includes(x.id) ? <Icon name="check" size={22} /> : <T v="title">→</T>}
        </InkButton>
      ))}
    </View>
  ) : null;

  return (
    <View style={{ flex: 1 }}>
      <ScrollView ref={scroll} contentContainerStyle={styles.scroll}>
        <View style={styles.column}>
          <Reveal delay={0}>
            <View style={styles.topbar}>
              <InkButton onPress={mode !== 'learn' ? () => setMode('learn') : onBack} label={mode !== 'learn' ? 'Back to scene' : 'Back to map'} innerStyle={{ paddingHorizontal: 10, paddingVertical: 8 }}>
                <Icon name="back" size={18} />
                <T v="bodyBold">{mode !== 'learn' ? 'Scene' : 'Map'}</T>
              </InkButton>
              <View style={{ flex: 1 }}>
                <T v="display" accessibilityRole="header" style={{ fontSize: S.xxl }}>
                  {mode === 'play' ? (practice ? practice.name : 'Your turn') : lesson.place}
                </T>
              </View>
              <View style={styles.xpPill}>
                <T v="small" color={C.paper}>
                  {progress.xp} XP
                </T>
              </View>
            </View>
            {mode === 'play' ? (
              <View style={{ height: 14 }} />
            ) : (
              <View style={{ flexDirection: 'row', gap: 8, alignItems: 'center', marginTop: 6, marginBottom: 14, flexWrap: 'wrap' }}>
                <Chip bg={lesson.accent}>
                  {lesson.topic}
                </Chip>
                <T v="body">{lesson.hook}</T>
              </View>
            )}
          </Reveal>

          {mode === 'quiz' ? (
            <Quiz lesson={lesson} onBack={onBack} onReplay={watchAgain} />
          ) : mode === 'play' && Game ? (
            <>
              <Game key={play.key} firstTime={play.firstTime} onCleared={onCleared} onWatchAgain={watchAgain} />
              {play.clearedGain !== null && practice && (
                <Reveal>
                  <InkCard style={{ marginTop: 14 }}>
                    <View style={{ padding: 16, gap: 12 }}>
                      <T v="bodyBold">
                        {practice.icon} {practice.name}: practice cleared!
                      </T>
                      {(() => {
                        const next = lesson.practice?.find((x) => !practiced.includes(x.id) && x.id !== practice.id);
                        return next ? (
                          <InkButton onPress={() => startPlay(next.id)} bg={C.tomato} label={`Next practice: ${next.name}`} innerStyle={{ minHeight: 56 }}>
                            <T v="title" color={C.paper}>
                              Next: {next.name}
                            </T>
                          </InkButton>
                        ) : null;
                      })()}
                      <InkButton onPress={() => startPlay(practice.id)} label="Play this one again" innerStyle={{ minHeight: 48 }}>
                        <T v="bodyBold">Play again</T>
                      </InkButton>
                      <InkButton onPress={() => setMode('learn')} label="Back to scene" innerStyle={{ minHeight: 48 }}>
                        <T v="bodyBold">Back to scene</T>
                      </InkButton>
                    </View>
                  </InkCard>
                </Reveal>
              )}
              {play.clearedGain !== null && !practice && (
                <Reveal>
                  <InkCard style={{ marginTop: 14 }}>
                    <View style={{ padding: 16, gap: 12 }}>
                      <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                        <T v="bodyBold">
                          {play.clearedGain ? `+${play.clearedGain} XP · ` : ''}
                          {lesson.place}
                        </T>
                        <View style={{ flexDirection: 'row' }}>
                          <Stars count={starsFor(lesson.id, lesson.rounds[0].length)} />
                        </View>
                      </View>
                      <InkButton onPress={startQuiz} bg={C.tomato} label="Take the check" innerStyle={{ minHeight: 56 }}>
                        <T v="title" color={C.paper}>
                          Take the check
                        </T>
                      </InkButton>
                      <InkButton onPress={onBack} label="Back to map" innerStyle={{ minHeight: 56 }}>
                        <T v="bodyBold">Back to map</T>
                      </InkButton>
                    </View>
                  </InkCard>
                </Reveal>
              )}
            </>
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

              {lesson.pages && (
                <Reveal delay={400}>
                  <Explainer title={lesson.pages.title} pages={lesson.pages.list} accent={lesson.accent} />
                </Reveal>
              )}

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

              {PRIMERS[lesson.id] && (
                <Reveal delay={460}>
                  <Notebook primer={PRIMERS[lesson.id]} topic={lesson.topic} accent={lesson.accent} />
                </Reveal>
              )}

              <Reveal delay={480}>
                <CodeSample lessonId={lesson.id} accent={lesson.accent} />
              </Reveal>

              {lesson.speed && (
                <Reveal delay={500}>
                  <SpeedPanel speed={lesson.speed} />
                </Reveal>
              )}

              {Game ? (
                <Reveal delay={540}>
                  <InkButton onPress={() => startPlay()} bg={C.tomato} style={{ marginTop: 18 }} innerStyle={{ padding: 16, justifyContent: 'space-between' }} label="Your turn: play it">
                    <View style={{ flex: 1, gap: 2 }}>
                      <T v="title" color={C.paper} style={{ fontSize: 24, lineHeight: 28 }}>
                        Your turn: play it
                      </T>
                      <T v="body" color={textOn(C.tomato)}>
                        {lesson.playBlurb ?? 'Play it yourself. One clean round clears the stop.'}
                      </T>
                    </View>
                    <T v="display" color={C.paper} style={{ fontSize: 30 }}>
                      →
                    </T>
                  </InkButton>
                  {cleared ? (
                    <InkButton onPress={startQuiz} style={{ marginTop: 12, alignSelf: 'center' }} innerStyle={{ minHeight: 44, paddingHorizontal: 22 }} label="Take the check">
                      <T v="bodyBold">Take the check</T>
                    </InkButton>
                  ) : (
                    <T v="small" style={{ textAlign: 'center', marginTop: 10 }}>
                      After you clear it: a {lesson.rounds[0].length}-question check for the third star.
                    </T>
                  )}
                  {practiceList}
                </Reveal>
              ) : (
                <Reveal delay={540}>
                  <InkButton onPress={startQuiz} bg={C.tomato} style={{ marginTop: 18, alignSelf: 'center' }} innerStyle={{ paddingVertical: 14, paddingHorizontal: 26 }} label="Take the challenge">
                    <T v="title" color={C.paper}>
                      Take the challenge
                    </T>
                  </InkButton>
                  {practiceList}
                </Reveal>
              )}
            </>
          )}
          <View style={{ height: 120 }} />
        </View>
      </ScrollView>
      {toast && (
        <Reveal style={styles.toast}>
          <InkCard bg={C.pool} radius={14} drop={4}>
            <T v="bodyBold" color={textOn(C.pool)} style={{ paddingHorizontal: 16, paddingVertical: 10 }}>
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
