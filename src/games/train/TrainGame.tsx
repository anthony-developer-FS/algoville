import React, { ReactNode, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import Svg, { Line, Polygon } from 'react-native-svg';
import { Icon } from '../../components/Icon';
import { Chip, T } from '../../components/Ink';
import { GameStage } from '../../game/GameStage';
import { useReducedMotion } from '../../game/kit/useReducedMotion';
import type { GameProps } from '../../game/types';
import { useGame } from '../../game/useGame';
import { C, INK_W, NATIVE_DRIVER } from '../../theme';
import { carName, ENGINE, lostBy, trainOrder, trainRules, type TrainMove } from './rules';

export const TRAIN_ACCENT = '#3B7DD8';
export const TRAIN_STAGE = '#DCEBFF';
const SIZE = 4;
const BOARD_H = 290;
const GAP = 16;
const SLOTS = 6;
const CH = 52;
const SIDING_Y = 62;
const TRACK_Y = 150;
const FIRST_TIP = 'First time here: each car only knows the car hooked behind it. Start at the engine and follow the hooks.';

/** Car paint, so the same cargo keeps its colour all round. */
const PAINT: Record<string, string> = {
  engine: C.tomato,
  apples: C.blush,
  coal: C.dim,
  logs: '#F5C98B',
  mail: C.sky,
  milk: C.paper,
  toys: C.sun,
  corn: '#FFE89A',
  fish: C.mint,
};
const emoji = (id: string) => carName(id).split(' ')[0];
const word = (id: string) => carName(id).split(' ').slice(1).join(' ');
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

type Spot = { x: number; y: number; faded?: boolean; tilt?: boolean };

/** Train Yard: run a linked list by hand. Walk the hooks from the engine, then change hooks in a safe order. */
export function TrainGame({ onCleared, onWatchAgain, firstTime }: GameProps) {
  const { state, session, move, nextRound, startPractice, hint, guided, lastSay } = useGame(trainRules, SIZE, { firstTime });
  const reduce = useReducedMotion();
  const [w, setW] = useState(0);
  const [held, setHeld] = useState<string | null>(null);
  const [slip, setSlip] = useState<TrainMove | null>(null);

  // A new state (or a new round) always puts a held hook back down.
  useEffect(() => setHeld(null), [state]);

  const send = (m: TrainMove) => {
    if (move(m)) setSlip(m);
  };

  const cleared = session.phase === 'cleared';
  useEffect(() => {
    if (cleared) onCleared();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cleared]);

  const playing = session.phase === 'playing';
  const mistake = session.phase === 'mistake';
  const job = state.jobs[state.k];

  const tap = (id: string) => {
    if (!playing || state.finished) return;
    if (state.phase === 'walk') return send({ kind: 'walk', to: id });
    if (held === null) return setHeld(id);
    if (held === id) return setHeld(null);
    send({ kind: 'hook', from: held, to: id });
  };

  // After a hook mistake, show what that hook would have done: the lost cars roll back.
  const slipHook = mistake && slip?.kind === 'hook' ? slip : null;
  const lost = slipHook ? lostBy(state, slipHook) : [];
  const view = slipHook ? { ...state.next, [slipHook.from]: slipHook.to } : state.next;

  const order = trainOrder(state.next);
  const cw = Math.max(34, Math.min(76, (w - 16 - GAP * (SLOTS - 1)) / SLOTS));
  const ox = Math.max(8, (w - (cw * SLOTS + GAP * (SLOTS - 1))) / 2);
  const xOf = (i: number) => ox + i * (cw + GAP);

  const spots: Record<string, Spot> = {};
  order.forEach((id, i) => {
    spots[id] = lost.includes(id) ? { x: xOf(i) + 30, y: TRACK_Y + 4, faded: true, tilt: true } : { x: xOf(i), y: TRACK_Y };
  });
  if (state.siding && job.kind === 'insert') {
    const i = order.indexOf(job.after);
    spots[state.siding] = { x: xOf(i) + (cw + GAP) / 2, y: SIDING_Y };
  }
  const gone = state.gone && !order.includes(state.gone) ? state.gone : null;

  const hintMove = playing && hint ? hint : null;
  const hintCar = hintMove ? (hintMove.kind === 'walk' ? hintMove.to : held === hintMove.from ? hintMove.to : hintMove.from) : null;

  const tip = guided && state.k === 0 && state.walked === 0 ? FIRST_TIP : null;
  const say = [lastSay, tip].filter(Boolean).join(' ') || null;
  const doneSay = state.finished
    ? `Done: ${plural(state.walked, 'hook', 'hooks')} walked and ${plural(state.changed, 'hook', 'hooks')} changed, and no car ever moved. An array would have shifted ${plural(state.shifts, 'car', 'cars')} to make the same three changes.`
    : null;

  const slipLabel = (m: TrainMove) => (m.kind === 'walk' ? `You walked to ${word(m.to)}` : `You hooked ${word(m.from)} to ${word(m.to)}`);
  const guide = state.finished
    ? null
    : state.phase === 'walk'
      ? `Conductor at ${word(state.at)}. Tap the car its hook points to.`
      : held
        ? `Holding ${word(held)}'s hook. Tap the car it should hook to, or tap ${word(held)} again to let go.`
        : `Tap a car to pick up its hook.`;

  const condX = spots[state.at]?.x ?? -80;

  return (
    <View style={{ gap: 14 }}>
      <GameStage
        session={session}
        instruction={trainRules.instruction(state)}
        say={state.finished ? doneSay : say}
        accent={TRAIN_ACCENT}
        stage={TRAIN_STAGE}
        height={BOARD_H}
        onNextRound={nextRound}
        onPractice={startPractice}
        onWatchAgain={onWatchAgain}
      >
        <View style={{ flex: 1 }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
          {w > 0 && (
            <>
              <View style={{ position: 'absolute', left: 10, top: 10, flexDirection: 'row', gap: 6 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <Chip bg={C.paper}>{state.finished ? 'All jobs done' : job.kind === 'insert' ? `Add ${word(job.car)}` : `Remove ${word(job.car)}`}</Chip>
                <T v="small" color={C.shade} style={{ alignSelf: 'center' }}>
                  {state.finished ? '' : `Job ${state.k + 1} of ${state.jobs.length}`}
                </T>
              </View>
              <View style={{ position: 'absolute', right: 10, top: 10, backgroundColor: C.ink, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <T v="small" color={C.paper}>
                  Hooks changed: {state.changed}
                </T>
              </View>

              {/* Siding and main track. */}
              {state.siding && (
                <View pointerEvents="none" style={{ position: 'absolute', left: 8, right: 8, top: SIDING_Y + CH + 10, height: 3, backgroundColor: C.shade, opacity: 0.35, borderRadius: 2 }} />
              )}
              <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: TRACK_Y + CH + 12, height: 4, backgroundColor: C.ink }} />
              {Array.from({ length: Math.ceil(w / 22) }).map((_, i) => (
                <View key={i} pointerEvents="none" style={{ position: 'absolute', left: i * 22, top: TRACK_Y + CH + 8, width: 10, height: 12, backgroundColor: C.shade, borderRadius: 2, opacity: 0.5 }} />
              ))}

              {/* Hooks: one arrow from each car to the car it holds. */}
              <Svg width={w} height={BOARD_H} style={{ position: 'absolute', left: 0, top: 0 }} pointerEvents="none">
                {Object.keys(spots).map((a) => {
                  const b = view[a];
                  if (!b || !spots[b]) return null;
                  const changed = slipHook?.from === a;
                  return <Hook key={`${a}-${b}`} a={spots[a]} b={spots[b]} cw={cw} color={changed ? C.tomato : held === a ? C.tomato : C.ink} bold={changed || held === a} />;
                })}
              </Svg>

              {gone && <Fade key={`gone-${state.k}`} still={reduce} x={w - cw - 74} y={SIDING_Y} id={gone} cw={cw} />}

              {Object.entries(spots).map(([id, p]) => {
                const engine = id === ENGINE;
                const isHeld = held === id;
                const isHint = hintCar === id;
                const isSlipCar = mistake && slip ? (slip.kind === 'walk' ? slip.to === id : slip.from === id || slip.to === id) : false;
                const behind = state.next[id];
                const label = `${carName(id)}, ${behind ? `hooked to ${word(behind) || 'Engine'}` : 'end of the train'}${state.at === id ? ', conductor here' : ''}${state.siding === id ? ', waiting on the siding' : ''}${isHeld ? ', hook picked up' : ''}${isHint ? ' (hint)' : ''}`;
                return (
                  <Slide key={`${session.round}-${id}`} x={p.x} y={p.y} still={reduce}>
                    <Pressable
                      onPress={() => tap(id)}
                      disabled={!playing || state.finished}
                      accessibilityRole="button"
                      accessibilityLabel={label}
                      hitSlop={{ top: 8, bottom: 8 }}
                      style={({ focused }: any) => [
                        {
                          width: cw,
                          height: CH,
                          backgroundColor: PAINT[id] ?? C.paper,
                          borderWidth: INK_W,
                          borderColor: C.ink,
                          borderRadius: engine ? 14 : 7,
                          borderTopRightRadius: engine ? 24 : 7,
                          alignItems: 'center',
                          justifyContent: 'center',
                          opacity: p.faded ? 0.45 : mistake && !isSlipCar ? 0.75 : 1,
                          transform: p.tilt ? [{ rotate: '8deg' }] : [],
                        },
                        isHint && { borderColor: C.pool, borderStyle: 'dashed' },
                        (isHeld || isSlipCar) && { borderColor: C.tomato },
                        focused && { borderColor: C.tomato },
                      ]}
                    >
                      <T v="title" style={{ fontSize: cw < 46 ? 18 : 22, lineHeight: 26 }}>
                        {emoji(id)}
                      </T>
                      {cw >= 56 && (
                        <T v="small" color={engine ? C.paper : C.ink} style={{ fontSize: 11, lineHeight: 13 }}>
                          {word(id)}
                        </T>
                      )}
                      {/* The coupler: the hook at the back of the car. */}
                      <View style={{ position: 'absolute', right: -9, top: CH / 2 - 9, width: 14, height: 14, borderRadius: 7, borderWidth: 2.5, borderColor: C.ink, backgroundColor: isHeld ? C.tomato : C.paper }} />
                      {isHeld && (
                        <View style={{ position: 'absolute', top: -14, alignSelf: 'center', backgroundColor: C.tomato, borderWidth: 2, borderColor: C.ink, borderRadius: 11, paddingHorizontal: 5 }}>
                          <T v="small" color={C.paper} style={{ fontSize: 11, lineHeight: 15 }}>
                            🪝
                          </T>
                        </View>
                      )}
                      {isHint && !isHeld && (
                        <View style={{ position: 'absolute', top: -12, alignSelf: 'center', backgroundColor: C.pool, borderWidth: 2, borderColor: C.ink, borderRadius: 11, width: 22, height: 22, alignItems: 'center', justifyContent: 'center' }}>
                          <Icon name="eye" size={14} color={C.paper} />
                        </View>
                      )}
                    </Pressable>
                    <View pointerEvents="none" style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: -6, opacity: p.faded ? 0.45 : 1 }}>
                      <View style={{ width: 13, height: 13, borderRadius: 7, backgroundColor: C.ink }} />
                      <View style={{ width: 13, height: 13, borderRadius: 7, backgroundColor: C.ink }} />
                    </View>
                  </Slide>
                );
              })}

              {/* The conductor walks under the train. */}
              {!state.finished && (
                <Slide x={Math.max(2, Math.min(w - 70, condX + cw / 2 - 34))} y={TRACK_Y + CH + 24} still={reduce}>
                  <View pointerEvents="none" style={{ width: 68, alignItems: 'center' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                    <View style={{ width: 0, height: 0, borderLeftWidth: 8, borderRightWidth: 8, borderBottomWidth: 10, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: C.ink }} />
                    <View style={{ backgroundColor: C.ink, paddingHorizontal: 6, paddingVertical: 1, borderRadius: 6 }}>
                      <T v="small" color={C.paper} style={{ fontSize: 12 }}>
                        conductor
                      </T>
                    </View>
                  </View>
                </Slide>
              )}

              {mistake && slip && (
                <View pointerEvents="none" style={{ position: 'absolute', bottom: 4, right: 8, alignItems: 'flex-end' }}>
                  <Chip bg={C.ink} color={C.paper}>
                    {slipLabel(slip)}
                  </Chip>
                </View>
              )}
            </>
          )}
        </View>
      </GameStage>

      {playing && guide && (
        <T v="small" color={C.shade} style={{ textAlign: 'center' }}>
          {guide}
        </T>
      )}
    </View>
  );
}

/** An arrow from one car's coupler to the car it holds. */
function Hook({ a, b, cw, color, bold }: { a: Spot; b: Spot; cw: number; color: string; bold: boolean }) {
  const ca = { x: a.x + cw / 2, y: a.y + CH / 2 };
  const cb = { x: b.x + cw / 2, y: b.y + CH / 2 };
  const edge = (c: { x: number; y: number }, toward: { x: number; y: number }, pad: number) => {
    const dx = toward.x - c.x;
    const dy = toward.y - c.y;
    const sx = dx === 0 ? Infinity : (cw / 2 + pad) / Math.abs(dx);
    const sy = dy === 0 ? Infinity : (CH / 2 + pad) / Math.abs(dy);
    const s = Math.min(sx, sy);
    return { x: c.x + dx * s, y: c.y + dy * s };
  };
  const p1 = edge(ca, cb, 4);
  const p2 = edge(cb, ca, 3);
  const ang = Math.atan2(p2.y - p1.y, p2.x - p1.x);
  const ah = 9;
  const tip = `${p2.x},${p2.y}`;
  const l = `${p2.x - ah * Math.cos(ang - 0.5)},${p2.y - ah * Math.sin(ang - 0.5)}`;
  const r = `${p2.x - ah * Math.cos(ang + 0.5)},${p2.y - ah * Math.sin(ang + 0.5)}`;
  return (
    <>
      <Line x1={p1.x} y1={p1.y} x2={p2.x} y2={p2.y} stroke={color} strokeWidth={bold ? 5 : 3.5} strokeLinecap="round" />
      <Polygon points={`${tip} ${l} ${r}`} fill={color} />
    </>
  );
}

/** A car that glides to its spot. */
function Slide({ x, y, still, children }: { x: number; y: number; still: boolean; children: ReactNode }) {
  const pos = useRef(new Animated.ValueXY({ x, y })).current;
  useEffect(() => {
    if (still) {
      pos.setValue({ x, y });
      return;
    }
    Animated.timing(pos, { toValue: { x, y }, duration: 420, easing: Easing.out(Easing.back(1.1)), useNativeDriver: NATIVE_DRIVER }).start();
  }, [x, y, still, pos]);
  return <Animated.View style={{ position: 'absolute', left: 0, top: 0, transform: pos.getTranslateTransform() }}>{children}</Animated.View>;
}

/** The car just taken out rolls off the end and fades. */
function Fade({ x, y, id, cw, still }: { x: number; y: number; id: string; cw: number; still: boolean }) {
  const t = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    if (still) return t.setValue(1);
    Animated.timing(t, { toValue: 1, duration: 1400, easing: Easing.in(Easing.quad), useNativeDriver: NATIVE_DRIVER }).start();
  }, [still, t]);
  const opacity = t.interpolate({ inputRange: [0, 1], outputRange: [0.9, 0] });
  const translateX = t.interpolate({ inputRange: [0, 1], outputRange: [0, 60] });
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: x, top: y, opacity, transform: [{ translateX }] }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <View style={{ width: cw, height: CH, backgroundColor: PAINT[id] ?? C.paper, borderWidth: INK_W, borderColor: C.ink, borderRadius: 7, alignItems: 'center', justifyContent: 'center' }}>
        <T v="title" style={{ fontSize: 20, lineHeight: 26 }}>
          {emoji(id)}
        </T>
      </View>
    </Animated.View>
  );
}
