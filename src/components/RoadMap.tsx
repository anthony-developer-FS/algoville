import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import Svg, { Path } from 'react-native-svg';
import { HOODS, isBuilt, nextSuggested, stopsIn } from '../catalog';
import type { Hood, HoodId, PlannedStop } from '../catalog';
import { useAccess } from '../access';
import { BUILT_IDS, LESSONS } from '../lessons';
import { useProgress } from '../progress';
import { layoutRoad } from '../roadLayout';
import type { Placed, RoadItem } from '../roadLayout';
import { useDone } from '../useDone';
import { C, F, S } from '../theme';
import { textOn } from '../contrast';
import { Icon, Stars } from './Icon';
import { Chip, InkCard, T } from './Ink';
import { Reveal } from './Reveal';
import { BADGE, StopBadge } from './StopBadge';

/**
 * The winding road with a marker and card per stop. A neighborhood map passes just its stops;
 * the town map passes every neighborhood, each led by a sign that opens that neighborhood.
 */
export function RoadMap({
  items,
  width: w,
  onOpenStop,
  onOpenHood,
  firstDelay = 160,
}: {
  items: RoadItem[];
  width: number;
  onOpenStop: (id: string) => void;
  onOpenHood?: (id: HoodId) => void;
  firstDelay?: number;
}) {
  const { isUnlocked } = useAccess();
  const isDone = useDone();
  const nextId = nextSuggested((id) => isDone(id) || !isUnlocked(id), BUILT_IDS)?.id;
  if (w <= 0) return null;
  const { placed, height, path } = layoutRoad(items, w, BADGE);
  // The entrance stagger stops growing after the first screenful, so far stops don't wait.
  const delayFor = (i: number) => firstDelay + Math.min(i, 8) * 100;

  return (
    <View style={{ height: height + 30 }}>
      <Svg width={w} height={height} style={StyleSheet.absoluteFill}>
        <Path d={path} stroke={C.ink} strokeWidth={30} fill="none" strokeLinecap="round" />
        <Path d={path} stroke="#8E7FA3" strokeWidth={22} fill="none" strokeLinecap="round" />
        <Path d={path} stroke={C.paper} strokeWidth={3} fill="none" strokeDasharray="12 12" />
      </Svg>
      {placed.map((p, i) =>
        p.item.kind === 'sign' ? (
          <Reveal key={`sign-${p.item.hood.id}`} delay={delayFor(i)} style={{ position: 'absolute', top: p.top, left: 0, width: w, height: p.height }}>
            <HoodSign hood={p.item.hood} locked={!!p.item.locked} width={w} onOpen={onOpenHood} />
          </Reveal>
        ) : (
          <Reveal key={p.item.stop.id} delay={delayFor(i)} style={{ position: 'absolute', top: p.top, left: 0, width: w, height: p.height }}>
            <StopRow placed={p} stop={p.item.stop} n={p.item.n} width={w} isNext={p.item.stop.id === nextId} onOpenStop={onOpenStop} />
          </Reveal>
        ),
      )}
    </View>
  );
}

function StopRow({ placed, stop: p, n, width: w, isNext, onOpenStop }: { placed: Placed; stop: PlannedStop; n: number; width: number; isNext: boolean; onOpenStop: (id: string) => void }) {
  const { starsFor } = useProgress();
  const { isUnlocked } = useAccess();
  const hood = HOODS.find((x) => x.id === p.hood)!;
  const left = placed.side === 'left';
  const cardW = Math.min(w - BADGE - 34, 470);
  const lesson = LESSONS.find((l) => l.id === p.id);
  const place = { position: 'absolute' as const, top: 14, width: cardW, ...(left ? { right: 0 } : { left: 0 }) };
  const bx = placed.badgeX! - BADGE / 2;
  const by = placed.badgeY! - placed.top - BADGE / 2;
  const unlocked = isUnlocked(p.id);

  if (!lesson) {
    return (
      <>
        <StopBadge x={bx} y={by} icon={p.icon} n={n} next={false} accent={hood.color} muted />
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
      </>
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
        <Chip bg={lesson.accent}>
          {lesson.topic}
        </Chip>
        <T v="body" color={C.shade} numberOfLines={2}>
          {lesson.hook}
        </T>
      </View>
    </InkCard>
  );

  return (
    <>
      <StopBadge x={bx} y={by} icon={lesson.icon} n={n} next={isNext && unlocked} accent={lesson.accent} muted={!unlocked} />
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
        <Pressable disabled accessibilityRole="button" accessibilityState={{ disabled: true }} accessibilityLabel={`${lesson.place}: ${lesson.topic}. Locked.`} style={place}>
          {body(false)}
        </Pressable>
      )}
    </>
  );
}

/** A neighborhood's welcome sign, hung across the road. Taps through to that neighborhood's own map. */
function HoodSign({ hood, locked, width: w, onOpen }: { hood: Hood; locked: boolean; width: number; onOpen?: (id: HoodId) => void }) {
  const { starsFor } = useProgress();
  const isDone = useDone();
  const all = stopsIn(hood.id);
  const built = all.filter((x) => isBuilt(x.id, BUILT_IDS));
  const stars = built.reduce((n, x) => n + starsFor(x.id, LESSONS.find((l) => l.id === x.id)?.rounds[0].length ?? 0), 0);
  const cleared = built.filter((x) => isDone(x.id)).length;
  const signW = Math.min(w - 40, 400);
  const tilt = HOODS.indexOf(hood) % 2 === 0 ? '-1.5deg' : '1.5deg';
  const box = { position: 'absolute' as const, top: 16, left: (w - signW) / 2, width: signW };
  const canOpen = !!onOpen && !locked && built.length > 0;
  const signBg = locked ? C.ink : hood.color;
  const signText = textOn(signBg);
  const signTitle = textOn(signBg, true);

  const face = (pressed: boolean) => (
    <InkCard
      bg={signBg}
      drop={pressed ? 2 : 5}
      style={{ transform: [{ translateX: pressed ? 3 : 0 }, { translateY: pressed ? 3 : 0 }, { rotate: tilt }] }}
    >
      <View style={{ paddingVertical: 10, paddingHorizontal: 14, flexDirection: 'row', alignItems: 'center', gap: 10, minHeight: 64 }}>
        {locked && (
          <View style={styles.lockDisc}>
            <Icon name="lock" size={26} color={C.marigold} />
          </View>
        )}
        <View style={{ flex: 1 }}>
          <T v="small" color={signText}>
            {locked ? 'Ferry closed' : 'Welcome to'}
          </T>
          <T v="title" color={signTitle} style={{ fontSize: 22, lineHeight: 26 }} numberOfLines={1}>
            {hood.name}
          </T>
          <T v="small" color={signText} style={{ fontFamily: F.body }}>
            {locked
              ? 'Clear every stop in town to sail here.'
              : built.length === 0
                ? 'Coming soon'
                : `${cleared} of ${built.length} cleared · ${stars}\u00A0/\u00A0${built.length * 3}\u00A0stars`}
          </T>
        </View>
        {canOpen && (
          <T v="display" color={signTitle} style={{ fontSize: 22 }} accessible={false}>
            →
          </T>
        )}
      </View>
    </InkCard>
  );

  const label = locked
    ? `${hood.name}, locked. Clear every stop in town to sail here.`
    : built.length === 0
      ? `${hood.name}, coming soon.`
      : `${hood.name}. ${cleared} of ${built.length} cleared, ${stars} of ${built.length * 3} stars. Open the neighborhood.`;

  return (
    <>
      {canOpen ? (
        <Pressable onPress={() => onOpen!(hood.id)} accessibilityRole="button" accessibilityLabel={label} style={({ focused }: any) => [box, focused && styles.focus]}>
          {({ pressed }) => face(pressed)}
        </Pressable>
      ) : (
        <View accessible accessibilityRole="header" accessibilityLabel={label} style={box}>
          {face(false)}
        </View>
      )}
    </>
  );
}

const styles = StyleSheet.create({
  soon: { backgroundColor: '#F3EFF7', borderWidth: 3, borderStyle: 'dashed', borderColor: C.ink, borderRadius: 16 },
  lockDisc: { width: 44, height: 44, borderRadius: 22, backgroundColor: C.paper, alignItems: 'center', justifyContent: 'center' },
  focus: { outlineColor: C.tomato, outlineWidth: 3, outlineStyle: 'solid', outlineOffset: 4, borderRadius: 18 } as any,
});
