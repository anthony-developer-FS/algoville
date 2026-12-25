import React, { useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, ScrollView, View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { Bit } from '../../components/Bit';
import { Icon } from '../../components/Icon';
import { Chip, T } from '../../components/Ink';
import { GameStage } from '../../game/GameStage';
import { ChoiceBar } from '../../game/kit/ChoiceBar';
import { useReducedMotion } from '../../game/kit/useReducedMotion';
import type { GameProps } from '../../game/types';
import { useGame } from '../../game/useGame';
import { C, INK_W, NATIVE_DRIVER } from '../../theme';
import { cityRules, near, trail, type CityMove } from './rules';

export const CITY_ACCENT = '#2F8F3A';
export const CITY_STAGE = '#E3F5D8';
const SIZE = 6;
const BOARD_H = 360;
const R = 22;
const LINE_H = 44;
/** One color per ripple, like the scene: Home, then 1, 2, 3, 4… */
const RING = [C.tomato, C.sun, C.mint, C.sky, C.blush, C.dim];
const ringColor = (d: number) => RING[Math.min(d, RING.length - 1)];
const FIRST_TIP = 'First time here: tap every place that has a road straight to Home. They join the line. Then press Ripple out.';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** City Map: run breadth-first search by hand. Tap every place in the next ripple, then ripple out. */
export function CityMapGame({ onCleared, onWatchAgain, firstTime }: GameProps) {
  const { state, session, move, nextRound, startPractice, hint, guided } = useGame(cityRules, SIZE, { firstTime });
  const reduce = useReducedMotion();
  const [w, setW] = useState(0);
  const [result, setResult] = useState<string | null>(null);
  const [slip, setSlip] = useState<CityMove | null>(null);

  const send = (m: CityMove) => {
    if (move(m)) setSlip(m);
  };

  const name = (i: number) => state.nodes[i].name;

  // Turn each change into a spoken line.
  const prev = useRef(state);
  const prevPractice = useRef(session.practice);
  useEffect(() => {
    const a = prev.current;
    const wasPractice = prevPractice.current;
    prev.current = state;
    prevPractice.current = session.practice;
    if (a === state) return;
    if (state.ring === 0 && state.tapped.length === 0) {
      setResult(wasPractice && !session.practice ? 'Nice practice! Now a real round, no hints.' : null);
      return;
    }
    if (state.finished) return setResult(null);
    if (state.ring > a.ring) {
      const got = a.tapped.map((i) => a.nodes[i].name);
      return setResult(`Ripple ${state.ring} done: ${got.join(', ')}. They move to the front of the line, and their roads are next.`);
    }
    if (state.tapped.length > a.tapped.length) {
      const i = state.tapped[state.tapped.length - 1];
      return setResult(`${state.nodes[i].name} joins the back of the line, reached from ${state.nodes[state.from[i]].name}.`);
    }
  }, [state, session.practice]);

  const cleared = session.phase === 'cleared';
  useEffect(() => {
    if (cleared) onCleared();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cleared]);

  const playing = session.phase === 'playing';
  const mistake = session.phase === 'mistake';
  const tip = guided && state.ring === 0 && state.tapped.length === 0 ? FIRST_TIP : null;
  const say = [result, tip].filter(Boolean).join(' ') || null;
  const path = state.finished ? trail(state) : [];
  const doneSay = state.finished
    ? `The fewest roads from Home to the ${name(state.goal)}: ${path.length - 1}, by ${path.map(name).join(' → ')}. ${plural(state.ring, 'ripple', 'ripples')} reached all ${state.nodes.length - 1} places, and every place joined the line exactly once.`
    : null;

  // Layout: Home on the left, the town spreading right, the line along the bottom.
  // Node centers stay clear of the chips above and keep room for their name tags above the line.
  const mapTop = 44 + R + 4;
  const mapH = BOARD_H - 6 - LINE_H - 8 - 20 - R - mapTop;
  // Center the town on the board when a round leaves a row or column of lots empty.
  const ys = state.nodes.map((n) => n.y);
  const xs = state.nodes.map((n) => n.x);
  const dy = 0.5 - (Math.min(...ys) + Math.max(...ys)) / 2;
  const dx = 0.5 - (Math.min(...xs) + Math.max(...xs)) / 2;
  const P = (i: number) => ({ x: R + 16 + (state.nodes[i].x + dx) * (w - 2 * R - 32), y: mapTop + (state.nodes[i].y + dy) * mapH });
  const reached = (i: number) => state.order.includes(i);
  const onTrail = (a: number, b: number) => {
    const k = path.indexOf(a);
    const j = path.indexOf(b);
    return k >= 0 && j >= 0 && Math.abs(k - j) === 1;
  };
  const isTree = (a: number, b: number) => state.from[a] === b || state.from[b] === a;
  const hintI = hint?.kind === 'tap' ? hint.i : null;
  const slipI = mistake && slip?.kind === 'tap' ? slip.i : null;
  const front = state.order.filter((i) => state.dist[i] === state.ring);
  const bitAt = state.finished ? P(state.goal) : P(front[0] ?? 0);
  const slipLabel = (m: CityMove) => (m.kind === 'tap' ? `You tapped ${name(m.i)}` : 'You pressed Ripple out');

  return (
    <View style={{ gap: 14 }}>
      <GameStage
        session={session}
        instruction={cityRules.instruction(state)}
        say={state.finished ? doneSay : say}
        accent={CITY_ACCENT}
        stage={CITY_STAGE}
        height={BOARD_H}
        onNextRound={nextRound}
        onPractice={startPractice}
        onWatchAgain={onWatchAgain}
      >
        <View style={{ flex: 1, overflow: 'hidden' }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
          {w > 0 && (
            <>
              <View style={{ position: 'absolute', left: 10, top: 10, flexDirection: 'row', gap: 6 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <Chip bg={ringColor(state.finished ? state.ring : state.ring + 1)}>{state.finished ? 'All reached' : `Ripple ${state.ring + 1}`}</Chip>
              </View>
              <View style={{ position: 'absolute', right: 10, top: 10, backgroundColor: C.ink, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <T v="small" color={C.paper}>
                  Reached: {state.order.length - 1} of {state.nodes.length - 1}
                </T>
              </View>

              <Svg width={w} height={BOARD_H} style={{ position: 'absolute', left: 0, top: 0 }} pointerEvents="none">
                {state.roads.map(([a, b]) => {
                  const pa = P(a);
                  const pb = P(b);
                  const t = onTrail(a, b);
                  const tree = isTree(a, b);
                  return (
                    <React.Fragment key={`${a}-${b}`}>
                      <Line x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y} stroke={C.ink} strokeWidth={t ? 13 : 9} strokeLinecap="round" />
                      <Line
                        x1={pa.x}
                        y1={pa.y}
                        x2={pb.x}
                        y2={pb.y}
                        stroke={t ? C.tomato : tree ? C.paper : '#CFE3C4'}
                        strokeWidth={t ? 7 : 4}
                        strokeLinecap="round"
                        strokeDasharray={t || tree ? undefined : '6 6'}
                      />
                    </React.Fragment>
                  );
                })}
              </Svg>

              {state.nodes.map((n, i) => {
                const p = P(i);
                const d = state.dist[i];
                const isReached = reached(i);
                const isTapped = state.tapped.includes(i);
                const isFront = !state.finished && front.includes(i);
                const isHint = playing && hintI === i;
                const isSlip = slipI === i;
                const bg = isReached ? ringColor(d) : C.paper;
                const roads = near(state.roads, i).map(name).join(', ');
                const label = `${n.name}${i === 0 ? ', the start' : isReached ? `, reached in ripple ${d}` : isTapped ? ', joined the line' : ', not reached yet'}. Roads to ${roads}${isHint ? ' (hint)' : ''}`;
                return (
                  <View key={`${session.round}-${i}`} style={{ position: 'absolute', left: p.x - R - 14, top: p.y - R, width: R * 2 + 28, alignItems: 'center' }}>
                    {isReached && i > 0 && d === state.ring && !state.finished && <Pulse color={ringColor(d)} still={reduce} />}
                    <Pressable
                      onPress={() => send({ kind: 'tap', i })}
                      disabled={!playing || state.finished}
                      accessibilityRole="button"
                      accessibilityLabel={label}
                      hitSlop={8}
                      style={({ focused }: any) => [
                        {
                          width: R * 2,
                          height: R * 2,
                          borderRadius: R,
                          backgroundColor: bg,
                          borderWidth: isFront ? INK_W + 1 : INK_W,
                          borderColor: C.ink,
                          alignItems: 'center',
                          justifyContent: 'center',
                          opacity: mistake && !isSlip && !isReached ? 0.75 : 1,
                        },
                        isTapped && { borderColor: C.pool, borderStyle: 'dashed', borderWidth: INK_W + 1 },
                        isHint && { borderColor: C.pool, borderStyle: 'dashed' },
                        isSlip && { borderColor: C.tomato, borderWidth: INK_W + 2 },
                        focused && { borderColor: C.tomato },
                      ]}
                    >
                      <T style={{ fontSize: 20, lineHeight: 26 }}>{n.icon}</T>
                      {(isReached || isTapped) && (
                        <View style={{ position: 'absolute', right: -8, top: -8, minWidth: 20, height: 20, paddingHorizontal: 4, borderRadius: 10, backgroundColor: isTapped ? C.pool : C.ink, alignItems: 'center', justifyContent: 'center' }}>
                          <T v="small" color={C.paper} style={{ fontSize: 11, lineHeight: 14 }}>
                            {isTapped ? '+' : d}
                          </T>
                        </View>
                      )}
                      {isHint && (
                        <View style={{ position: 'absolute', top: -12, left: -10, backgroundColor: C.pool, borderWidth: 2, borderColor: C.ink, borderRadius: 11, width: 22, height: 22, alignItems: 'center', justifyContent: 'center' }}>
                          <Icon name="eye" size={14} color={C.paper} />
                        </View>
                      )}
                    </Pressable>
                    <View style={{ marginTop: 2, backgroundColor: 'rgba(255,255,255,0.85)', borderRadius: 6, paddingHorizontal: 4 }}>
                      <T v="small" style={{ fontSize: 12, lineHeight: 15 }}>
                        {n.name}
                      </T>
                    </View>
                  </View>
                );
              })}

              <View pointerEvents="none" style={{ position: 'absolute', left: Math.min(w - 40, Math.max(0, bitAt.x + R - 6)), top: Math.max(30, bitAt.y - R - 34) }}>
                <Bit size={36} mood={state.finished ? 'wow' : mistake ? 'sad' : 'think'} />
              </View>

              <QueueStrip state={state} names={name} />

              {mistake && slip && (
                <View pointerEvents="none" style={{ position: 'absolute', bottom: LINE_H + 12, left: 8, right: 8, alignItems: 'center' }}>
                  <Chip bg={C.ink} color={C.paper}>
                    {slipLabel(slip)}
                  </Chip>
                </View>
              )}
            </>
          )}
        </View>
      </GameStage>

      {playing && !state.finished && (
        <>
          <ChoiceBar choices={[{ id: 'done', label: '🌊 Ripple out', hinted: hint?.kind === 'done' }]} onChoose={() => send({ kind: 'done' })} />
          <T v="small" color={C.shade} style={{ textAlign: 'center' }}>
            {state.tapped.length === 0
              ? `Nobody has joined ripple ${state.ring + 1} yet. Follow each road out from the front of the line.`
              : `${plural(state.tapped.length, 'place has', 'places have')} joined ripple ${state.ring + 1}. Missed any? Press Ripple out only when every new neighbor is in.`}
          </T>
        </>
      )}
    </View>
  );
}

/** The queue BFS keeps: the ripple being explored at the front, newly found places joining at the back. */
function QueueStrip({ state, names }: { state: ReturnType<typeof cityRules.newRound>; names: (i: number) => string }) {
  const front = state.finished ? [] : state.order.filter((i) => state.dist[i] === state.ring);
  const back = state.tapped;
  const chip = (i: number, kind: 'front' | 'back') => (
    <View
      key={`${kind}-${i}`}
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        gap: 3,
        backgroundColor: kind === 'front' ? ringColor(state.dist[i]) : C.paper,
        borderWidth: 2,
        borderColor: C.ink,
        borderStyle: kind === 'back' ? 'dashed' : 'solid',
        borderRadius: 8,
        paddingHorizontal: 6,
        paddingVertical: 1,
      }}
    >
      <T style={{ fontSize: 13, lineHeight: 17 }}>{state.nodes[i].icon}</T>
      <T v="small" style={{ fontSize: 12, lineHeight: 16 }}>
        {names(i)}
      </T>
    </View>
  );
  return (
    <View
      style={{ position: 'absolute', left: 6, right: 6, bottom: 6, height: LINE_H, borderRadius: 12, borderWidth: 2, borderColor: C.ink, backgroundColor: 'rgba(255,255,255,0.7)', flexDirection: 'row', alignItems: 'center', paddingLeft: 8 }}
      accessible
      accessibilityLabel={
        state.finished
          ? 'The line is empty. Every place was visited.'
          : `The line. Front: ${front.map(names).join(', ')}.${back.length ? ` Joined at the back: ${back.map(names).join(', ')}.` : ''}`
      }
    >
      <T v="small" style={{ fontWeight: '700', marginRight: 6 }}>
        Line
      </T>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={{ alignItems: 'center', gap: 5, paddingRight: 8 }}>
        {state.finished ? (
          <T v="small" color={C.shade}>
            empty: everyone visited
          </T>
        ) : (
          <>
            <T v="small" color={C.shade} style={{ fontSize: 11 }}>
              front ▸
            </T>
            {front.map((i) => chip(i, 'front'))}
            {back.length > 0 && <T v="small">←</T>}
            {back.map((i) => chip(i, 'back'))}
            <T v="small" color={C.shade} style={{ fontSize: 11 }}>
              ◂ back
            </T>
          </>
        )}
      </ScrollView>
    </View>
  );
}

/** A ring of water that spreads out once from a place the ripple just reached. */
function Pulse({ color, still }: { color: string; still: boolean }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (still) return;
    const loop = Animated.loop(Animated.timing(t, { toValue: 1, duration: 1600, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE_DRIVER }));
    loop.start();
    return () => loop.stop();
  }, [still, t]);
  if (still) return null;
  return (
    <Animated.View
      pointerEvents="none"
      style={{
        position: 'absolute',
        top: 0,
        width: R * 2,
        height: R * 2,
        borderRadius: R,
        borderWidth: 3,
        borderColor: color,
        opacity: t.interpolate({ inputRange: [0, 1], outputRange: [0.9, 0] }),
        transform: [{ scale: t.interpolate({ inputRange: [0, 1], outputRange: [1, 2.1] }) }],
      }}
    />
  );
}
