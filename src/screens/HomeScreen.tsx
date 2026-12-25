import React, { useEffect, useRef } from 'react';
import { Animated, Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Bit } from '../components/Bit';
import { Stars } from '../components/Icon';
import { Chip, InkCard, T } from '../components/Ink';
import { Reveal } from '../components/Reveal';
import { LESSONS } from '../lessons';
import { useProgress, XP_PER_LEVEL } from '../progress';
import { C, F, NATIVE_DRIVER, S } from '../theme';

const ROW = 168;
const BADGE = 78;

export function HomeScreen({ onOpen }: { onOpen: (id: string) => void }) {
  const { progress, starsFor } = useProgress();
  const { width: winW } = useWindowDimensions();
  const w = Math.min(winW - 36, 720);
  const level = Math.floor(progress.xp / XP_PER_LEVEL) + 1;
  const into = progress.xp % XP_PER_LEVEL;
  const visited = LESSONS.filter((l) => progress.lessons[l.id]?.watched).length;
  const nextIdx = Math.max(0, LESSONS.findIndex((l) => !progress.lessons[l.id]?.watched));

  const badgeX = (i: number) => (i % 2 === 0 ? w - BADGE / 2 - 6 : BADGE / 2 + 6);
  const roadPath = () => {
    let d = '';
    LESSONS.forEach((_, i) => {
      const x = badgeX(i);
      const y = i * ROW + ROW / 2;
      if (i === 0) d += `M ${x} ${y - ROW / 2} L ${x} ${y}`;
      else {
        const px = badgeX(i - 1);
        const py = (i - 1) * ROW + ROW / 2;
        d += ` C ${px} ${py + ROW * 0.6}, ${x} ${y - ROW * 0.6}, ${x} ${y}`;
      }
    });
    return d;
  };

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <View style={styles.column}>
        <Reveal delay={0}>
          <View style={styles.header}>
            <Bit size={86} mood="happy" />
            <View style={{ flex: 1 }}>
              <T v="hero" style={styles.wordmark} accessibilityRole="header">
                Algoville
              </T>
              <T v="body" style={{ maxWidth: 440 }}>
                A little town that runs on data structures. Visit each stop, watch it work, then prove you've got it.
              </T>
            </View>
          </View>
        </Reveal>

        <Reveal delay={140}>
          <InkCard style={{ marginTop: 18 }}>
            <View style={{ padding: 16, flexDirection: 'row', alignItems: 'center', gap: 16 }}>
              <View style={styles.levelBadge}>
                <T v="small" color={C.paper} style={{ fontSize: 11, lineHeight: 12 }}>
                  level
                </T>
                <T v="display" color={C.paper} style={{ fontSize: 30, lineHeight: 32 }}>
                  {level}
                </T>
              </View>
              <View style={{ flex: 1, gap: 6 }}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', flexWrap: 'wrap' }}>
                  <T v="bodyBold">{progress.xp} XP</T>
                  <T v="small" color={C.shade}>
                    {visited} of {LESSONS.length} stops visited
                  </T>
                </View>
                <View style={styles.track}>
                  <View style={[styles.fill, { width: `${Math.max(4, into)}%` }]} />
                </View>
                <T v="small" color={C.shade}>
                  {XP_PER_LEVEL - into} XP until level {level + 1}
                </T>
              </View>
            </View>
          </InkCard>
        </Reveal>

        <View style={{ marginTop: 28, height: LESSONS.length * ROW + 30 }}>
          {w > 0 && (
            <>
              <Svg width={w} height={LESSONS.length * ROW} style={StyleSheet.absoluteFill}>
                <Path d={roadPath()} stroke={C.ink} strokeWidth={30} fill="none" strokeLinecap="round" />
                <Path d={roadPath()} stroke="#8E7FA3" strokeWidth={22} fill="none" strokeLinecap="round" />
                <Path d={roadPath()} stroke={C.paper} strokeWidth={3} fill="none" strokeDasharray="12 12" />
              </Svg>
              {LESSONS.map((l, i) => {
                const left = i % 2 === 1;
                const cardW = Math.min(w - BADGE - 34, 470);
                const stars = starsFor(l.id, l.rounds[0].length);
                return (
                  <Reveal key={l.id} delay={300 + i * 110} style={{ position: 'absolute', top: i * ROW, left: 0, width: w, height: ROW }}>
                    <StopBadge x={badgeX(i) - BADGE / 2} y={ROW / 2 - BADGE / 2} icon={l.icon} n={i + 1} next={i === nextIdx} accent={l.accent} />
                    <Pressable
                      onPress={() => onOpen(l.id)}
                      accessibilityRole="button"
                      accessibilityLabel={`${l.place}: learn ${l.topic}`}
                      style={({ focused }: any) => [{ position: 'absolute', top: 14, width: cardW, ...(left ? { right: 0 } : { left: 0 }) }, focused && styles.focus]}
                    >
                      {({ pressed }) => (
                        <InkCard drop={pressed ? 2 : 6} style={{ transform: [{ translateX: pressed ? 4 : 0 }, { translateY: pressed ? 4 : 0 }, { rotate: left ? '0.8deg' : '-0.8deg' }] }}>
                          <View style={{ height: 8, backgroundColor: l.accent, borderBottomWidth: 3, borderColor: C.ink }} />
                          <View style={{ padding: 14, gap: 6 }}>
                            <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                              <T v="title" style={{ fontSize: S.xl, lineHeight: S.xl * 1.1, flexShrink: 1 }}>
                                {l.place}
                              </T>
                              <View style={{ flexDirection: 'row' }}>
                                <Stars count={stars} />
                              </View>
                            </View>
                            <Chip bg={l.accent} color={C.paper}>
                              {l.topic}
                            </Chip>
                            <T v="body" color={C.shade} numberOfLines={2}>
                              {l.hook}
                            </T>
                          </View>
                        </InkCard>
                      )}
                    </Pressable>
                  </Reveal>
                );
              })}
            </>
          )}
        </View>

        <Reveal delay={300 + LESSONS.length * 110}>
          <T v="small" style={{ textAlign: 'center', marginTop: 4, marginBottom: 120 }} color={C.ink}>
            More stops coming soon: Hash Hotel, Tree House, and Heap Harbor.
          </T>
        </Reveal>
      </View>
    </ScrollView>
  );
}

function StopBadge({ x, y, icon, n, next, accent }: { x: number; y: number; icon: string; n: number; next: boolean; accent: string }) {
  const bob = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (!next) return;
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: 600, useNativeDriver: NATIVE_DRIVER }),
        Animated.timing(bob, { toValue: 0, duration: 600, useNativeDriver: NATIVE_DRIVER }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [next]);
  return (
    <Animated.View style={{ position: 'absolute', left: x, top: y, transform: [{ translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -8] }) }] }}>
      <View style={[styles.badge, { borderColor: C.ink, backgroundColor: next ? C.sun : C.paper }]}>
        <T style={{ fontSize: 34, lineHeight: 42 }}>{icon}</T>
      </View>
      <View style={[styles.stopNo, { backgroundColor: accent }]}>
        <T v="small" color={C.paper} style={{ fontSize: 12, lineHeight: 14 }}>
          {n}
        </T>
      </View>
      {next && (
        <View style={styles.nextTag}>
          <T v="small" color={C.paper} style={{ fontSize: 12 }}>
            next stop
          </T>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 18, paddingTop: 26, alignItems: 'center' },
  column: { width: '100%', maxWidth: 720 },
  header: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  wordmark: { textShadowColor: C.tomato, textShadowOffset: { width: 4, height: 4 }, textShadowRadius: 0.1, fontFamily: F.display },
  levelBadge: { width: 64, height: 64, borderRadius: 32, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center', transform: [{ rotate: '-8deg' }] },
  track: { height: 18, borderRadius: 9, borderWidth: 3, borderColor: C.ink, backgroundColor: C.mint, overflow: 'hidden' },
  fill: { height: '100%', backgroundColor: C.tomato, borderRightWidth: 3, borderColor: C.ink },
  badge: { width: BADGE, height: BADGE, borderRadius: BADGE / 2, borderWidth: 4, alignItems: 'center', justifyContent: 'center' },
  stopNo: { position: 'absolute', right: -4, top: -4, width: 26, height: 26, borderRadius: 13, borderWidth: 3, borderColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  nextTag: { position: 'absolute', top: BADGE + 4, left: -4, right: -4, alignItems: 'center', backgroundColor: C.ink, borderRadius: 8, paddingVertical: 1 },
  focus: { outlineColor: C.tomato, outlineWidth: 3, outlineStyle: 'solid', outlineOffset: 4, borderRadius: 18 } as any,
});
