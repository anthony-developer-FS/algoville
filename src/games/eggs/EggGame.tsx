import React, { ReactNode, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import { CartonCup, EggArt } from '../../components/EggArt';
import { Icon } from '../../components/Icon';
import { Chip, T } from '../../components/Ink';
import { GameStage } from '../../game/GameStage';
import { useReducedMotion } from '../../game/kit/useReducedMotion';
import type { GameProps } from '../../game/types';
import { useGame } from '../../game/useGame';
import { C, F, NATIVE_DRIVER } from '../../theme';
import { eggRules, type Egg, type EggState } from './rules';

export const EGG_ACCENT = '#B5651D';
export const EGG_STAGE = '#FFF4DC';
const SIZE = 8;
const BOARD_H = 240;
const GAP = 4;
const FIRST_TIP = 'First time here: the numbers under the carton are slot numbers, and they start at 0. Tap the slot the order names.';
const SQUEEZE_TIP = 'Eggs can only slide into an empty slot. Make room from the end of the carton.';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Egg Market: fill orders from a carton (an array). Grabbing is one reach; squeezing in slides eggs from the end. */
export function EggGame({ onCleared, onWatchAgain, firstTime }: GameProps) {
  const { state, session, move, nextRound, startPractice, hint, guided } = useGame(eggRules, SIZE, { firstTime });
  const reduce = useReducedMotion();
  const [w, setW] = useState(0);
  const [result, setResult] = useState<string | null>(null);
  const [slip, setSlip] = useState<number | null>(null);

  const send = (i: number) => {
    if (move(i)) setSlip(i);
  };

  // Turn each change into a spoken line.
  const prev = useRef(state);
  const prevPractice = useRef(session.practice);
  useEffect(() => {
    const a = prev.current;
    const wasPractice = prevPractice.current;
    prev.current = state;
    prevPractice.current = session.practice;
    if (a === state) return;
    if (state.k === 0 && state.served.length === 0) {
      setResult(wasPractice && !session.practice ? 'Nice practice! Now a real round, no hints.' : null);
      return;
    }
    if (state.served.length > a.served.length) {
      const o = a.orders[a.k];
      const egg = state.served[state.served.length - 1];
      return setResult(`Slot ${o.slot}: the ${egg.name} egg. One reach, no counting along the carton.`);
    }
    if (state.slidesPer.length > a.slidesPer.length) {
      const o = a.orders[a.k];
      if (o.kind === 'insert') {
        return setResult(`The ${o.egg.name} egg is in slot ${o.slot}. That took ${plural(state.slidesPer[state.slidesPer.length - 1], 'slide', 'slides')}.`);
      }
    }
    if (state.slides > a.slides && state.hole !== null) {
      const egg = state.slots[state.hole + 1]!;
      const o = state.orders[state.k];
      const open = o.kind === 'insert' && state.hole === o.slot ? ` Slot ${o.slot} is open.` : '';
      return setResult(`The ${egg.name} egg slides from slot ${state.hole} to slot ${state.hole + 1}.${open}`);
    }
  }, [state, session.practice]);

  const cleared = session.phase === 'cleared';
  useEffect(() => {
    if (cleared) onCleared();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cleared]);

  const playing = session.phase === 'playing';
  const mistake = session.phase === 'mistake';
  const order = state.orders[state.k];
  const squeezing = !state.finished && order.kind === 'insert';
  const tip =
    guided && state.k === 0 && state.served.length === 0 ? FIRST_TIP : guided && squeezing && state.slides === 0 ? SQUEEZE_TIP : null;
  const say = [result, tip].filter(Boolean).join(' ') || null;
  const doneSay = state.finished ? finishLine(state) : null;

  // Layout: the carton across the board, slot numbers under it, the new egg hovering over its slot.
  const cw = Math.max(26, Math.min(60, (w - 16 - GAP * (SIZE - 1)) / SIZE));
  const ch = cw * 0.9;
  const left = (w - (cw * SIZE + GAP * (SIZE - 1))) / 2;
  const xOf = (i: number) => left + i * (cw + GAP);
  const cupTop = BOARD_H - ch - 62;
  const ew = cw * 0.76;
  const eh = ew * 1.3;
  const eggY = cupTop - eh * 0.45;
  const floatY = cupTop - eh - 46;
  const hintI = playing ? hint : null;
  const slipSlot = mistake ? slip : null;

  const eggs: { egg: Egg; slot: number; floating: boolean }[] = [];
  state.slots.forEach((e, i) => e && eggs.push({ egg: e, slot: i, floating: false }));
  if (squeezing && order.kind === 'insert') eggs.push({ egg: order.egg, slot: order.slot, floating: true });

  return (
    <View style={{ gap: 14 }}>
      <GameStage
        session={session}
        instruction={eggRules.instruction(state)}
        say={state.finished ? doneSay : say}
        accent={EGG_ACCENT}
        stage={EGG_STAGE}
        height={BOARD_H}
        onNextRound={nextRound}
        onPractice={startPractice}
        onWatchAgain={onWatchAgain}
      >
        <View style={{ flex: 1 }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
          {w > 0 && (
            <>
              <View style={{ position: 'absolute', left: 10, top: 10, flexDirection: 'row', gap: 6 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <Chip bg={C.paper}>{state.finished ? 'All filled' : `Order ${state.k + 1} of ${state.orders.length}`}</Chip>
              </View>
              <View style={{ position: 'absolute', right: 10, top: 10, backgroundColor: C.ink, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <T v="small" color={C.paper}>
                  Slides: {state.finished ? state.slidesPer.reduce((x, y) => x + y, 0) : squeezing ? state.slides : state.slidesPer.reduce((x, y) => x + y, 0)}
                </T>
              </View>

              {/* the tray under the cups */}
              <View
                pointerEvents="none"
                style={{ position: 'absolute', left: left - 8, top: cupTop + ch * 0.35, width: cw * SIZE + GAP * (SIZE - 1) + 16, height: ch * 0.65 + 6, backgroundColor: '#D9BE8F', borderWidth: 3, borderColor: C.ink, borderRadius: 10 }}
              />
              {state.slots.map((_, i) => (
                <View key={`cup${i}`} pointerEvents="none" style={{ position: 'absolute', left: xOf(i), top: cupTop }}>
                  <CartonCup w={cw} h={ch} hot={slipSlot === i} dashed={hintI === i} />
                </View>
              ))}
              {state.slots.map((_, i) => (
                <T
                  key={`num${i}`}
                  v="title"
                  color={slipSlot === i ? C.tomato : C.ink}
                  style={{ position: 'absolute', left: xOf(i), width: cw, textAlign: 'center', top: cupTop + ch + 6, fontFamily: F.mono, fontSize: cw < 34 ? 16 : 20 }}
                >
                  {i}
                </T>
              ))}

              {eggs.map(({ egg, slot, floating }) => (
                <Glide key={`${session.round}-${egg.id}`} x={xOf(slot) + (cw - ew) / 2} y={floating ? floatY : eggY} still={reduce}>
                  <EggArt w={ew} color={egg.color} speckled={egg.speckled} hot={slipSlot === slot && !floating} />
                  <T v="title" color={C.ink} style={{ position: 'absolute', top: eh * 0.3, left: 0, right: 0, textAlign: 'center', fontSize: Math.round(ew * 0.5), lineHeight: Math.round(ew * 0.62) }}>
                    {egg.name[0]}
                  </T>
                </Glide>
              ))}
              {squeezing && order.kind === 'insert' && (
                <View pointerEvents="none" style={{ position: 'absolute', left: Math.min(w - 52, xOf(order.slot) + cw - 4), top: floatY - 4 }}>
                  <Chip bg={C.sun}>new</Chip>
                </View>
              )}

              {/* tap targets over each slot, drawn last so they catch every tap */}
              {state.slots.map((e, i) => {
                const isHint = hintI === i;
                const label = `Slot ${i}, ${e ? `${e.name} egg` : 'empty'}${isHint ? ' (hint)' : ''}`;
                return (
                  <Pressable
                    key={`tap${i}`}
                    onPress={() => send(i)}
                    disabled={!playing || state.finished}
                    accessibilityRole="button"
                    accessibilityLabel={label}
                    style={{ position: 'absolute', left: xOf(i) - GAP / 2, top: eggY - 6, width: cw + GAP, height: cupTop + ch + 34 - eggY, borderRadius: 10 }}
                  >
                    {isHint && (
                      <View style={{ position: 'absolute', top: -14, alignSelf: 'center', backgroundColor: C.pool, borderWidth: 2, borderColor: C.ink, borderRadius: 11, width: 22, height: 22, alignItems: 'center', justifyContent: 'center' }}>
                        <Icon name="eye" size={14} color={C.paper} />
                      </View>
                    )}
                  </Pressable>
                );
              })}

              {mistake && slip !== null && (
                <View pointerEvents="none" style={{ position: 'absolute', bottom: 6, left: 8, right: 8, alignItems: 'center' }}>
                  <Chip bg={C.ink} color={C.paper}>
                    You tapped slot {slip}
                  </Chip>
                </View>
              )}
            </>
          )}
        </View>
      </GameStage>

      {playing && !state.finished && (
        <T v="small" color={C.shade} style={{ textAlign: 'center' }}>
          {order.kind === 'get'
            ? `eggs[${order.slot}]: the slot numbers start at 0 on the left.`
            : state.hole !== null && state.hole > order.slot
              ? `${plural(state.hole - order.slot, 'egg still needs', 'eggs still need')} to slide right. The empty slot is ${state.hole}.`
              : `Slot ${order.slot} is empty and ready.`}
        </T>
      )}
    </View>
  );
}

/** What the round showed: a grab is one reach, a squeeze is one slide per egg after the slot. */
function finishLine(s: EggState): string {
  const ins = s.orders.find((o) => o.kind === 'insert');
  const last = s.orders[s.orders.length - 1];
  const slides = s.slidesPer[0] ?? 0;
  const moved = s.served[s.served.length - 1];
  const was = ins && last.kind === 'get' && last.slot > ins.slot ? ` The ${moved.name} egg had slid from slot ${last.slot - 1} to slot ${last.slot}.` : '';
  return `Each grab took one reach. Squeezing into slot ${ins?.slot ?? 0} took ${plural(slides, 'slide', 'slides')}, one for every egg from that slot on.${was}`;
}

/** An egg that glides to its slot. (Mover is for scene actors and replays its entrance.) */
function Glide({ x, y, still, children }: { x: number; y: number; still: boolean; children: ReactNode }) {
  const pos = useRef(new Animated.ValueXY({ x, y })).current;
  useEffect(() => {
    if (still) {
      pos.setValue({ x, y });
      return;
    }
    Animated.timing(pos, { toValue: { x, y }, duration: 420, easing: Easing.out(Easing.back(1.4)), useNativeDriver: NATIVE_DRIVER }).start();
  }, [x, y, still, pos]);
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, transform: [{ translateX: pos.x }, { translateY: pos.y }] }}>
      {children}
    </Animated.View>
  );
}
