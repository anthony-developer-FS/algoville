import React from 'react';
import { Pressable, ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Bit } from '../components/Bit';
import { Icon } from '../components/Icon';
import { Chip, InkCard, T } from '../components/Ink';
import { Reveal } from '../components/Reveal';
import { RoadMap } from '../components/RoadMap';
import { Tape } from '../components/Tape';
import { ViewSwitch } from '../components/ViewSwitch';
import { bonusOpen, Hood, HOODS, isBuilt, nextSuggested, STOPS, stopsIn } from '../catalog';
import { BUILT_IDS, LESSONS } from '../lessons';
import { useProgress, XP_PER_LEVEL } from '../progress';
import { useAccess } from '../access';
import { townItems } from '../roadLayout';
import { useTownView } from '../townView';
import { useDone } from '../useDone';
import { C, F } from '../theme';
import { textOn } from '../contrast';
import type { HoodId } from '../catalog';

/** The 30 main stops. The racetrack intro and Bonus Island stops sit outside the count. */
const MAIN_STOPS = STOPS.filter((x) => x.hood !== 'bonus' && x.kind !== 'intro');

export function TownScreen({ onOpenHood, onOpenStop }: { onOpenHood: (id: HoodId) => void; onOpenStop: (id: string) => void }) {
  const { progress, starsFor } = useProgress();
  const isDone = useDone();
  const { isUnlocked } = useAccess();
  const level = Math.floor(progress.xp / XP_PER_LEVEL) + 1;
  const into = progress.xp % XP_PER_LEVEL;
  const cleared = MAIN_STOPS.filter((x) => isDone(x.id)).length;
  const next = nextSuggested((id) => isDone(id) || !isUnlocked(id), BUILT_IDS);
  const nextHood = next ? HOODS.find((h) => h.id === next.hood) : null;
  const nextLesson = next ? LESSONS.find((l) => l.id === next.id) : null;
  const open = bonusOpen(isDone);
  const { view, ready, setView } = useTownView();
  const { width: winW } = useWindowDimensions();
  const mapW = Math.min(winW - 36, 720);

  const hoodStats = (h: Hood) => {
    const all = stopsIn(h.id);
    const built = all.filter((x) => isBuilt(x.id, BUILT_IDS));
    const stars = built.reduce((n, x) => n + starsFor(x.id, LESSONS.find((l) => l.id === x.id)?.rounds[0].length ?? 0), 0);
    return { all, built, stars, possible: built.length * 3, cleared: built.filter((x) => isDone(x.id)).length };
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
                A town that runs on data structures. Pick a neighborhood.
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
                    {cleared} of {MAIN_STOPS.length} stops cleared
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

        {next && nextLesson && (
          <Reveal delay={220}>
            <Pressable
              onPress={() => onOpenStop(next.id)}
              accessibilityRole="button"
              accessibilityLabel={`Next stop: ${next.place}, ${next.topic}, in ${nextHood?.name}`}
              style={({ focused }: any) => [{ marginTop: 18 }, focused && styles.focus]}
            >
              {({ pressed }) => (
                <InkCard bg={C.tomato} drop={pressed ? 2 : 5} style={pressed ? { transform: [{ translateX: 3 }, { translateY: 3 }] } : undefined}>
                  <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, paddingVertical: 12, paddingHorizontal: 14, minHeight: 64 }}>
                    <T style={{ fontSize: 30, lineHeight: 38 }}>{next.icon}</T>
                    <View style={{ flex: 1 }}>
                      <T v="small" color={textOn(C.tomato)}>
                        Next stop
                      </T>
                      <T v="title" color={C.paper} style={{ fontSize: 22, lineHeight: 25 }}>
                        {next.place}
                      </T>
                      <T v="small" color={textOn(C.tomato)} style={{ fontFamily: F.body }}>
                        {next.topic} · {nextHood?.name}
                      </T>
                    </View>
                    <T v="display" color={C.paper} style={{ fontSize: 26 }} accessible={false}>
                      →
                    </T>
                  </View>
                </InkCard>
              )}
            </Pressable>
          </Reveal>
        )}

        {ready && (
          <Reveal delay={260}>
            <View style={styles.switchRow}>
              <T v="title" style={{ fontSize: 20, flexShrink: 1 }} accessibilityRole="header">
                {view === 'map' ? 'Town map' : 'Neighborhoods'}
              </T>
              <ViewSwitch value={view} onChange={setView} />
            </View>
          </Reveal>
        )}

        {ready && view === 'map' && (
          <View key="map" style={{ marginTop: 18, marginBottom: 90 }}>
            <RoadMap items={townItems(isDone)} width={mapW} onOpenStop={onOpenStop} onOpenHood={onOpenHood} firstDelay={300} />
          </View>
        )}

        {ready && view === 'list' && (
        <View key="list" style={{ marginTop: 6, marginBottom: 120 }}>
          {HOODS.map((h, i) => {
            const st = hoodStats(h);
            const soon = st.all.length - st.built.length;
            const delay = 300 + i * 90;

            if (h.bonus && !open) {
              return (
                <Reveal key={h.id} delay={delay}>
                  <InkCard bg={C.ink} style={{ marginTop: 18 }}>
                    <Pressable
                      disabled
                      accessibilityRole="button"
                      accessibilityState={{ disabled: true }}
                      accessibilityLabel={`${h.name}, locked. Clear all ${MAIN_STOPS.length} stops to sail here.`}
                      style={{ padding: 14, flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 64 }}
                    >
                      <View style={{ width: 48, height: 48, borderRadius: 24, backgroundColor: C.paper, alignItems: 'center', justifyContent: 'center' }}>
                        <Icon name="lock" size={30} color={C.marigold} />
                      </View>
                      <View style={{ flex: 1 }}>
                        <T v="title" color={C.paper} style={{ fontSize: 22 }}>
                          {h.name}
                        </T>
                        <T v="body" color={C.paper} style={{ fontSize: 14 }}>
                          Clear all {MAIN_STOPS.length} stops to sail here.
                        </T>
                      </View>
                    </Pressable>
                  </InkCard>
                </Reveal>
              );
            }

            if (st.built.length === 0) {
              return (
                <Reveal key={h.id} delay={delay}>
                  <Pressable
                    disabled
                    accessibilityRole="button"
                    accessibilityState={{ disabled: true }}
                    accessibilityLabel={`${h.name}, coming soon. Stops: ${st.all.map((x) => (x.place === h.name ? x.topic : x.place)).join(', ')}.`}
                    style={[styles.site, { marginTop: 18 }]}
                  >
                    <Tape />
                    <View style={{ padding: 14, gap: 8, minHeight: 64 }}>
                      <View style={styles.row}>
                        <T v="title" color={C.shade} style={{ fontSize: 22, flexShrink: 1 }}>
                          {h.name}
                        </T>
                        <Chip bg={C.sun}>Coming soon</Chip>
                      </View>
                      <T v="small" color={C.shade} style={{ fontFamily: F.body }}>
                        {st.all.map((x) => (x.place === h.name ? x.topic : x.place)).join(' · ')}
                      </T>
                    </View>
                  </Pressable>
                </Reveal>
              );
            }

            return (
              <Reveal key={h.id} delay={delay}>
                <Pressable
                  onPress={() => onOpenHood(h.id)}
                  accessibilityRole="button"
                  accessibilityLabel={`${h.name}. ${st.built.length} ${st.built.length === 1 ? 'stop' : 'stops'} open, ${st.cleared} cleared, ${st.stars} of ${st.possible} stars. ${soon} coming soon.`}
                  style={({ focused }: any) => [{ marginTop: 18 }, focused && styles.focus]}
                >
                  {({ pressed }) => (
                    <InkCard drop={pressed ? 2 : 5} style={pressed ? { transform: [{ translateX: 3 }, { translateY: 3 }] } : undefined}>
                      <View style={{ height: 10, backgroundColor: h.color, borderBottomWidth: 3, borderColor: C.ink }} />
                      <View style={{ padding: 14, gap: 4, minHeight: 64 }}>
                        <View style={styles.row}>
                          <T v="title" style={{ fontSize: 22, flexShrink: 1 }}>
                            {h.name}
                          </T>
                          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 4 }}>
                            <Icon name="star" size={16} color={C.marigoldDeep} />
                            <T v="small">
                              {st.stars} / {st.possible}
                            </T>
                          </View>
                        </View>
                        <T v="body" color={C.shade} style={{ fontSize: 14, lineHeight: 20 }}>
                          {h.blurb}
                        </T>
                        <T v="small" style={{ fontFamily: F.body }}>
                          <T v="small">
                            {st.cleared} of {st.built.length} cleared
                          </T>
                          {soon > 0 ? ` · ${soon} coming soon` : ''}
                        </T>
                      </View>
                    </InkCard>
                  )}
                </Pressable>
              </Reveal>
            );
          })}
        </View>
        )}
      </View>
    </ScrollView>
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
  switchRow: { marginTop: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 12 },
  row: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  site: { backgroundColor: '#F3EFF7', borderWidth: 3, borderStyle: 'dashed', borderColor: C.ink, borderRadius: 18, overflow: 'hidden', marginRight: 5, marginBottom: 5 },
  focus: { outlineColor: C.tomato, outlineWidth: 3, outlineStyle: 'solid', outlineOffset: 4, borderRadius: 18 } as any,
});
