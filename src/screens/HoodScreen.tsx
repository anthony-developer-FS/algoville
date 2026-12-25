import React from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { Icon, Stars } from '../components/Icon';
import { Chip, InkButton, InkCard, T } from '../components/Ink';
import { Reveal } from '../components/Reveal';
import { BADGE, StopBadge } from '../components/StopBadge';
import { HOODS, isBuilt, nextSuggested, stopsIn } from '../catalog';
import type { HoodId } from '../catalog';
import { useAccess } from '../access';
import { LESSONS } from '../lessons';
import { useProgress } from '../progress';
import { useDone } from '../useDone';
import { C, F, S } from '../theme';

const ROW = 150;

export function HoodScreen({ hood, onOpenStop, onBack }: { hood: HoodId; onOpenStop: (id: string) => void; onBack: () => void }) {
  const { starsFor } = useProgress();
  const { isUnlocked } = useAccess();
  const isDone = useDone();
  const { width: winW } = useWindowDimensions();
  const w = Math.min(winW - 36, 720);
  const h = HOODS.find((x) => x.id === hood)!;
  const stops = stopsIn(hood);
  const nextId = nextSuggested((id) => isDone(id) || !isUnlocked(id))?.id;
  const stars = stops.reduce((n, x) => n + starsFor(x.id, LESSONS.find((l) => l.id === x.id)?.rounds[0].length ?? 0), 0);
  const possible = stops.filter((x) => isBuilt(x.id)).length * 3;

  const badgeX = (i: number) => (i % 2 === 0 ? w - BADGE / 2 - 6 : BADGE / 2 + 6);
  const roadPath = () => {
    let d = '';
    stops.forEach((_, i) => {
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
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <InkButton onPress={onBack} label="Back to town" innerStyle={{ paddingHorizontal: 10, paddingVertical: 8, minHeight: 44 }}>
              <Icon name="back" size={20} />
              <T v="bodyBold">Town</T>
            </InkButton>
            <View style={{ flex: 1 }}>
              <T v="display" style={{ fontSize: 30, lineHeight: 34 }} accessibilityRole="header">
                {h.name}
              </T>
              <T v="small" style={{ fontFamily: F.body }}>
                {h.blurb}
              </T>
              <T v="small" style={{ fontFamily: F.body }}>
                {`${stars}\u00A0/\u00A0${possible}\u00A0stars`}
              </T>
            </View>
          </View>
        </Reveal>

        <View style={{ marginTop: 28, height: stops.length * ROW + 30 }}>
          {w > 0 && (
            <>
              <Svg width={w} height={stops.length * ROW} style={StyleSheet.absoluteFill}>
                <Path d={roadPath()} stroke={C.ink} strokeWidth={30} fill="none" strokeLinecap="round" />
                <Path d={roadPath()} stroke="#8E7FA3" strokeWidth={22} fill="none" strokeLinecap="round" />
                <Path d={roadPath()} stroke={C.paper} strokeWidth={3} fill="none" strokeDasharray="12 12" />
              </Svg>
              {stops.map((p, i) => {
                const left = i % 2 === 1;
                const cardW = Math.min(w - BADGE - 34, 470);
                const lesson = LESSONS.find((l) => l.id === p.id);
                const place = { position: 'absolute' as const, top: 14, width: cardW, ...(left ? { right: 0 } : { left: 0 }) };
                const unlocked = isUnlocked(p.id);
                const delay = 160 + i * 100;

                if (!lesson) {
                  return (
                    <Reveal key={p.id} delay={delay} style={{ position: 'absolute', top: i * ROW, left: 0, width: w, height: ROW }}>
                      <StopBadge x={badgeX(i) - BADGE / 2} y={ROW / 2 - BADGE / 2} icon={p.icon} n={i + 1} next={false} accent={h.color} muted />
                      <Pressable
                        disabled
                        accessibilityRole="button"
                        accessibilityState={{ disabled: true }}
                        accessibilityLabel={`${p.place}: ${p.topic}. Coming soon.`}
                        style={[place, styles.soon]}
                      >
                        <View style={{ padding: 12, gap: 6, minHeight: 64 }}>
                          <T v="title" color={C.shade} style={{ fontSize: 20, lineHeight: 24 }}>
                            {p.place}
                          </T>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                            <T v="small" color={C.shade} style={{ fontFamily: F.body }}>
                              {p.topic}
                            </T>
                            <Chip bg={C.sun}>Coming soon</Chip>
                          </View>
                        </View>
                      </Pressable>
                    </Reveal>
                  );
                }

                const count = starsFor(lesson.id, lesson.rounds[0].length);
                const body = (pressed: boolean) => (
                  <InkCard
                    drop={pressed ? 2 : 6}
                    bg={unlocked ? C.paper : '#F3EFF7'}
                    style={{ transform: [{ translateX: pressed ? 4 : 0 }, { translateY: pressed ? 4 : 0 }, { rotate: left ? '0.8deg' : '-0.8deg' }] }}
                  >
                    <View style={{ height: 8, backgroundColor: lesson.accent, borderBottomWidth: 3, borderColor: C.ink }} />
                    <View style={{ padding: 14, gap: 6, minHeight: 64 }}>
                      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
                        <T v="title" style={{ fontSize: S.xl - 4, lineHeight: (S.xl - 4) * 1.1, flexShrink: 1 }}>
                          {lesson.place}
                        </T>
                        {unlocked ? (
                          <View style={{ flexDirection: 'row' }}>
                            <Stars count={count} />
                          </View>
                        ) : (
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                            <Icon name="lock" size={22} />
                            <T v="small">Locked</T>
                          </View>
                        )}
                      </View>
                      <Chip bg={lesson.accent} color={C.paper}>
                        {lesson.topic}
                      </Chip>
                      <T v="body" color={C.shade} numberOfLines={2}>
                        {lesson.hook}
                      </T>
                    </View>
                  </InkCard>
                );

                return (
                  <Reveal key={p.id} delay={delay} style={{ position: 'absolute', top: i * ROW, left: 0, width: w, height: ROW }}>
                    <StopBadge x={badgeX(i) - BADGE / 2} y={ROW / 2 - BADGE / 2} icon={lesson.icon} n={i + 1} next={p.id === nextId && unlocked} accent={lesson.accent} muted={!unlocked} />
                    {unlocked ? (
                      <Pressable
                        onPress={() => onOpenStop(lesson.id)}
                        accessibilityRole="button"
                        accessibilityLabel={`${lesson.place}: learn ${lesson.topic}`}
                        style={({ focused }: any) => [place, focused && styles.focus]}
                      >
                        {({ pressed }) => body(pressed)}
                      </Pressable>
                    ) : (
                      <Pressable
                        disabled
                        accessibilityRole="button"
                        accessibilityState={{ disabled: true }}
                        accessibilityLabel={`${lesson.place}: ${lesson.topic}. Locked.`}
                        style={place}
                      >
                        {body(false)}
                      </Pressable>
                    )}
                  </Reveal>
                );
              })}
            </>
          )}
        </View>
        <View style={{ height: 100 }} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 18, paddingTop: 26, alignItems: 'center' },
  column: { width: '100%', maxWidth: 720 },
  soon: { backgroundColor: '#F3EFF7', borderWidth: 3, borderStyle: 'dashed', borderColor: C.ink, borderRadius: 16 },
  focus: { outlineColor: C.tomato, outlineWidth: 3, outlineStyle: 'solid', outlineOffset: 4, borderRadius: 18 } as any,
});
