import React, { ReactNode, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import { BusArt, RiderArt, busLayout } from '../../components/BusArt';
import { Icon } from '../../components/Icon';
import { Chip, InkButton, T } from '../../components/Ink';
import { GameStage } from '../../game/GameStage';
import { useReducedMotion } from '../../game/kit/useReducedMotion';
import type { GameProps } from '../../game/types';
import { useGame } from '../../game/useGame';
import { C, F, NATIVE_DRIVER } from '../../theme';
import { aboard, busRules, copiesFor, isFull, type BusMove, type BusState, type Rider } from './rules';

export const BUS_ACCENT = '#1D5F8A';
export const BUS_STAGE = '#E4F0F6';
const SIZE = 7;
const BOARD_H = 312;
const FIRST_TIP = 'First time here: the bus has a fixed number of seats. Board riders while there is room. When every seat is taken, pick the size of the next bus.';
const MOVE_TIP = 'Tap each rider on the old bus. They keep the same seat number on the new bus.';

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const same = (a: BusMove | null, b: BusMove) => !!a && a.k === b.k && (a.k !== 'grow' || (b.k === 'grow' && a.cap === b.cap)) && (a.k !== 'move' || (b.k === 'move' && a.seat === b.seat));

/** Bus Depot: board riders, and when the bus fills, swap for one twice the size and move everyone over. */
export function BusGame({ onCleared, onWatchAgain, firstTime }: GameProps) {
  const { state, session, move, nextRound, startPractice, hint, guided } = useGame(busRules, SIZE, { firstTime });
  const reduce = useReducedMotion();
  const [w, setW] = useState(0);
  const [result, setResult] = useState<string | null>(null);

  // Turn each change into a spoken line.
  const prev = useRef(state);
  const prevPractice = useRef(session.practice);
  useEffect(() => {
    const a = prev.current;
    const wasPractice = prevPractice.current;
    prev.current = state;
    prevPractice.current = session.practice;
    if (a === state) return;
    if (state.copiesTotal === 0 && !state.next && state.curb.length === state.riders - state.startCap) {
      setResult(wasPractice && !session.practice ? 'Nice practice! Now a real round, no hints.' : null);
      return;
    }
    if (state.swaps.length > a.swaps.length) {
      const sw = state.swaps[state.swaps.length - 1];
      return setResult(`Everyone moved: ${plural(sw.copies, 'copy', 'copies')}. The ${sw.from}-seat bus drives off, and the ${sw.to}-seat bus has ${plural(sw.to - aboard(state), 'free seat', 'free seats')}.`);
    }
    if (state.next && !a.next) return setResult(`A ${state.next.cap}-seat bus pulls up. Move everyone over.`);
    if (state.copiesTotal > a.copiesTotal && state.next) {
      const seat = a.seats.findIndex((r, i) => r && !state.seats[i]);
      return setResult(`${a.seats[seat]!.name} moves to seat ${seat} on the new bus. Copies: ${state.copies}.`);
    }
    if (state.curb.length < a.curb.length) {
      const n = aboard(state);
      return setResult(`${a.curb[0].name} takes seat ${n - 1}. One move, no copying.`);
    }
  }, [state, session.practice]);

  const cleared = session.phase === 'cleared';
  useEffect(() => {
    if (cleared) onCleared();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cleared]);

  const playing = session.phase === 'playing';
  const hintM = playing ? hint : null;
  const tip = guided && !state.next && state.swaps.length === 0 && !result ? FIRST_TIP : guided && state.next && state.copies === 0 ? MOVE_TIP : null;
  const say = state.finished ? finishLine(state) : [result, tip].filter(Boolean).join(' ') || null;

  // Layout: the stop along the top, the bus in service, and the bay where the bigger bus pulls up.
  const seatW = Math.max(24, Math.min(40, (w - 34) / 9));
  const d = Math.round(seatW * 0.74);
  const busX = 12;
  const oldY = 96;
  const newY = 212;
  const curbY = 44;
  const curbX = 74;
  const Lold = busLayout(state.cap, seatW);
  const Lnew = state.next ? busLayout(state.next.cap, seatW) : null;
  const seatPos = (L: ReturnType<typeof busLayout>, y: number, i: number) => ({ x: busX + L.seatX(i) + (seatW - d) / 2, y: y + L.winTop + (L.winH - d) / 2 });

  const riders: { r: Rider; x: number; y: number; hot: boolean }[] = [];
  state.seats.forEach((r, i) => {
    if (!r) return;
    const p = seatPos(Lold, oldY, i);
    riders.push({ r, ...p, hot: false });
  });
  state.next?.seats.forEach((r, i) => {
    if (!r) return;
    const p = seatPos(Lnew!, newY, i);
    riders.push({ r, ...p, hot: false });
  });
  state.curb.forEach((r, k) => riders.push({ r, x: curbX + k * (d + 6), y: curbY, hot: k === 0 && isFull(state) && session.phase === 'mistake' }));

  const send = (m: BusMove) => move(m);
  const growOptions = [state.cap + 1, state.cap * 2];

  return (
    <View style={{ gap: 14 }}>
      <GameStage
        session={session}
        instruction={busRules.instruction(state)}
        say={say}
        accent={BUS_ACCENT}
        stage={BUS_STAGE}
        height={BOARD_H}
        onNextRound={nextRound}
        onPractice={startPractice}
        onWatchAgain={onWatchAgain}
      >
        <View style={{ flex: 1 }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
          {w > 0 && (
            <>
              <View style={{ position: 'absolute', left: 10, top: 10 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <Chip bg={C.paper}>{state.finished ? 'All aboard' : `Waiting: ${state.curb.length}`}</Chip>
              </View>
              <View style={{ position: 'absolute', right: 10, top: 10, backgroundColor: C.ink, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <T v="small" color={C.paper}>
                  Copies: {state.copiesTotal}
                </T>
              </View>

              {/* the bus stop sign and the curb */}
              <View pointerEvents="none" style={{ position: 'absolute', left: 14, top: curbY - 6, alignItems: 'center' }}>
                <View style={{ backgroundColor: C.tomato, borderWidth: 2, borderColor: C.ink, borderRadius: 6, paddingHorizontal: 5 }}>
                  <T v="small" color={C.ink} style={{ fontSize: 10, lineHeight: 13 }}>
                    BUS
                  </T>
                </View>
                <View style={{ width: 3, height: 24, backgroundColor: C.ink }} />
              </View>
              <View pointerEvents="none" style={{ position: 'absolute', left: 8, right: 8, top: curbY + d + 4, height: 6, backgroundColor: C.dim, borderWidth: 2, borderColor: C.ink, borderRadius: 3 }} />

              <View style={{ position: 'absolute', left: busX, top: oldY }}>
                <BusArt cap={state.cap} seatW={seatW} label={`${state.cap} seats${state.next ? ', old bus' : ''}`} />
              </View>
              {state.next && Lnew ? (
                <View style={{ position: 'absolute', left: busX, top: newY }}>
                  <BusArt cap={state.next.cap} seatW={seatW} dashed={state.copies === 0} label={`${state.next.cap} seats, new bus`} />
                </View>
              ) : (
                <View pointerEvents="none" style={{ position: 'absolute', left: busX, right: 12, top: newY - 4, height: 70, borderWidth: 2, borderStyle: 'dashed', borderColor: C.shade, borderRadius: 12, alignItems: 'center', justifyContent: 'center' }}>
                  <T v="small" color={C.shade}>
                    Depot bay: a bigger bus pulls up here
                  </T>
                </View>
              )}

              {riders.map(({ r, x, y, hot }) => (
                <Glide key={`${session.round}-${r.id}`} x={x} y={y} still={reduce}>
                  <RiderArt d={d} color={r.color} letter={r.name[0]} hot={hot} />
                </Glide>
              ))}

              {/* tap targets over the old bus's seats while riders move over */}
              {state.next &&
                state.seats.map((r, i) => {
                  if (!r) return null;
                  const p = seatPos(Lold, oldY, i);
                  const isHint = same(hintM, { k: 'move', seat: i });
                  return (
                    <Pressable
                      key={`tap${i}`}
                      onPress={() => send({ k: 'move', seat: i })}
                      disabled={!playing}
                      accessibilityRole="button"
                      accessibilityLabel={`Seat ${i}, ${r.name}. Move to the new bus${isHint ? ' (hint)' : ''}`}
                      style={{ position: 'absolute', left: p.x - 4, top: p.y - 6, width: d + 8, height: d + 12, borderRadius: 10 }}
                    >
                      {isHint && <HintEye />}
                    </Pressable>
                  );
                })}
            </>
          )}
        </View>
      </GameStage>

      {playing && !state.finished && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
          <InkButton
            bg={same(hintM, { k: 'board' }) ? C.mint : C.paper}
            onPress={() => send({ k: 'board' })}
            label={`Board ${state.curb[0].name}${same(hintM, { k: 'board' }) ? ' (hint)' : ''}`}
          >
            <T v="bodyBold">Board {state.curb[0].name}</T>
          </InkButton>
          {!state.next &&
            growOptions.map((n) => {
              const isHint = same(hintM, { k: 'grow', cap: n });
              return (
                <InkButton key={n} bg={isHint ? C.mint : C.sun} onPress={() => send({ k: 'grow', cap: n })} label={`Swap to a ${n}-seat bus${isHint ? ' (hint)' : ''}`}>
                  <T v="bodyBold">
                    {n}-seat bus
                  </T>
                </InkButton>
              );
            })}
        </View>
      )}
      {playing && !state.finished && (
        <T v="small" color={C.shade} style={{ textAlign: 'center', fontFamily: F.body }}>
          {state.next
            ? `${plural(state.seats.filter(Boolean).length, 'rider', 'riders')} still to move. Each move is one copy.`
            : isFull(state)
              ? `Every seat is taken. Pick the next bus: ${state.cap + 1} seats or ${state.cap * 2}?`
              : `${plural(state.cap - aboard(state), 'free seat', 'free seats')} left on this bus.`}
        </T>
      )}
    </View>
  );
}

/** What the round showed: doubling keeps the copying small next to growing one seat at a time. */
function finishLine(s: BusState): string {
  const plusOne = copiesFor(s.startCap, s.riders, (c) => c + 1);
  const route = [s.startCap, ...s.swaps.map((x) => x.to)].join(' → ');
  return `${s.riders} riders aboard with ${plural(s.copiesTotal, 'copy', 'copies')} in all (buses ${route}). Growing one seat at a time would have taken ${plusOne}.`;
}

function HintEye() {
  return (
    <View style={{ position: 'absolute', top: -14, alignSelf: 'center', backgroundColor: C.pool, borderWidth: 2, borderColor: C.ink, borderRadius: 11, width: 22, height: 22, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name="eye" size={14} color={C.paper} />
    </View>
  );
}

/** A rider who glides between the stop, the old bus and the new bus. */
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
