import React, { ReactNode, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import { Bit } from '../../components/Bit';
import { Icon } from '../../components/Icon';
import { Chip, T } from '../../components/Ink';
import { GameStage } from '../../game/GameStage';
import { ChoiceBar } from '../../game/kit/ChoiceBar';
import { useReducedMotion } from '../../game/kit/useReducedMotion';
import type { GameProps } from '../../game/types';
import { useGame } from '../../game/useGame';
import { C, INK_W, NATIVE_DRIVER } from '../../theme';
import { lockerRules, type LockerMove, type LockerState } from './rules';

export const LOCKER_ACCENT = '#7A5C00';
export const LOCKER_STAGE = '#FFF1C2';
const SIZE = 9;
const BOARD_H = 270;
const GAP = 4;
const FIRST_TIP = 'First time here: the numbers are hidden but sorted, smallest on the left. Tap the middle locker to peek inside.';

type Decide = 'left' | 'found' | 'right';
const LABELS: Record<Decide, string> = { left: '← Go left', found: 'Found it!', right: 'Go right →' };

const pos = (i: number) => i + 1;
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Locker Hall: run binary search by hand. Peek in the middle, then keep the half the clue points to. */
export function LockerGame({ onCleared, onWatchAgain, firstTime }: GameProps) {
  const { state, session, move, nextRound, startPractice, hint, guided } = useGame(lockerRules, SIZE, { firstTime });
  const reduce = useReducedMotion();
  const [w, setW] = useState(0);
  const [result, setResult] = useState<string | null>(null);
  const [slip, setSlip] = useState<LockerMove | null>(null);

  const send = (m: LockerMove) => {
    if (move(m)) setSlip(m);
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
    if (state.k === 0 && state.peeked.length === 0) {
      setResult(wasPractice && !session.practice ? 'Nice practice! Now a real round, no hints.' : null);
      return;
    }
    if (state.finished) return setResult(null);
    if (state.k > a.k) {
      const t = a.targets[a.k];
      return setResult(`Found ${t} in ${plural(state.peeksPer[a.k], 'peek', 'peeks')}! The hall closes up. Next number: ${state.targets[state.k]}.`);
    }
    if (state.open !== null && a.open === null) {
      return setResult(`Locker ${pos(state.open)} holds ${state.values[state.open]}.`);
    }
    if (a.open !== null && state.open === null) {
      const v = a.values[a.open];
      const t = a.targets[a.k];
      const out = state.lo > a.lo ? `lockers ${pos(a.lo)} to ${pos(a.open)}` : `lockers ${pos(a.open)} to ${pos(a.hi)}`;
      const left = state.hi - state.lo + 1;
      return setResult(`${v} is ${v < t ? 'smaller' : 'bigger'} than ${t}, so ${out} are out. ${plural(left, 'locker', 'lockers')} left.`);
    }
  }, [state, session.practice]);

  const cleared = session.phase === 'cleared';
  useEffect(() => {
    if (cleared) onCleared();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cleared]);

  const playing = session.phase === 'playing';
  const mistake = session.phase === 'mistake';
  const n = state.values.length;
  const target = state.targets[state.k];
  const tip = guided && state.k === 0 && state.peeked.length === 0 ? FIRST_TIP : null;
  const say = [result, tip].filter(Boolean).join(' ') || null;
  const doneSay = state.finished
    ? `${state.targets[0]} took ${plural(state.peeksPer[0], 'peek', 'peeks')} and ${state.targets[1]} took ${plural(state.peeksPer[1], 'peek', 'peeks')}. Opening lockers one by one from the left would have taken ${state.values.indexOf(state.targets[0]) + 1} and ${state.values.indexOf(state.targets[1]) + 1}.`
    : null;

  // Layout, like the scene: a row of lockers, a bracket under the range still in play, the detective above.
  const lw = Math.max(20, (w - 16 - GAP * (n - 1)) / n);
  const lh = 118;
  const top = BOARD_H - lh - 46;
  const xOf = (i: number) => 8 + i * (lw + GAP);
  const inRange = (i: number) => !state.finished && i >= state.lo && i <= state.hi;
  const hintI = hint?.kind === 'peek' ? hint.i : null;
  const focus = state.open ?? (state.finished ? state.values.indexOf(state.targets[1]) : Math.floor((state.lo + state.hi) / 2));
  const slipLocker = mistake && slip?.kind === 'peek' ? slip.i : null;
  const slipLabel = (m: LockerMove) => (m.kind === 'peek' ? `You tapped locker ${pos(m.i)}` : `You picked: ${LABELS[m.kind].replace(/[←→]/g, '').trim()}`);

  return (
    <View style={{ gap: 14 }}>
      <GameStage
        session={session}
        instruction={lockerRules.instruction(state)}
        say={state.finished ? doneSay : say}
        accent={LOCKER_ACCENT}
        stage={LOCKER_STAGE}
        height={BOARD_H}
        onNextRound={nextRound}
        onPractice={startPractice}
        onWatchAgain={onWatchAgain}
      >
        <View style={{ flex: 1 }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
          {w > 0 && (
            <>
              <View style={{ position: 'absolute', left: 10, top: 10, flexDirection: 'row', gap: 6 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <Chip bg={C.paper}>{state.finished ? 'All found' : `Looking for ${target}`}</Chip>
                <T v="small" color={C.shade} style={{ alignSelf: 'center' }}>
                  {state.finished ? '' : `Search ${state.k + 1} of 2`}
                </T>
              </View>
              <View style={{ position: 'absolute', right: 10, top: 10, backgroundColor: C.ink, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <T v="small" color={C.paper}>
                  Peeks: {state.finished ? state.peeksPer.reduce((x, y) => x + y, 0) : state.peeked.length}
                </T>
              </View>

              {state.values.map((v, i) => {
                const live = inRange(i);
                const isOpen = !state.finished && state.open === i;
                const shown = state.peeked.includes(i) || state.finished;
                const isFound = state.finished ? state.targets.includes(v) : false;
                const isHint = playing && hintI === i;
                const isSlip = slipLocker === i;
                const bg = isOpen ? C.tomato : isFound ? C.pool : !live ? C.dim : shown ? C.sun : C.paper;
                const y = !live && !state.finished ? top + 18 : isOpen ? top - 10 : top;
                const label = `Locker ${pos(i)}${shown ? `, shows ${v}` : ', closed'}${live ? '' : ', ruled out'}${isHint ? ' (hint)' : ''}`;
                const body = (
                  <Pressable
                    onPress={() => send({ kind: 'peek', i })}
                    disabled={!playing || state.finished}
                    accessibilityRole="button"
                    accessibilityLabel={label}
                    hitSlop={{ top: 8, bottom: 8 }}
                    style={({ focused }: any) => [
                      {
                        width: lw,
                        height: lh,
                        backgroundColor: bg,
                        borderWidth: INK_W,
                        borderColor: C.ink,
                        borderRadius: 6,
                        alignItems: 'center',
                        paddingTop: 8,
                        opacity: !live && !state.finished ? 0.5 : mistake && !isSlip && !isOpen ? 0.7 : 1,
                      },
                      isHint && { borderColor: C.pool, borderStyle: 'dashed' },
                      isSlip && { borderColor: C.tomato },
                      focused && { borderColor: C.tomato },
                    ]}
                  >
                    <View style={{ width: lw * 0.55, height: 3, backgroundColor: C.ink, marginBottom: 3, borderRadius: 2 }} />
                    <View style={{ width: lw * 0.55, height: 3, backgroundColor: C.ink, borderRadius: 2 }} />
                    <View style={{ position: 'absolute', right: 4, top: lh * 0.62, width: 4, height: 12, backgroundColor: C.ink, borderRadius: 2 }} />
                    <View style={{ position: 'absolute', top: lh * 0.38, left: 0, right: 0, alignItems: 'center' }}>
                      <T v="title" color={isOpen ? C.paper : C.ink} style={{ fontSize: lw < 30 ? 14 : 18, lineHeight: 22 }}>
                        {shown ? v : '?'}
                      </T>
                    </View>
                    <T v="small" color={isOpen ? C.paper : C.shade} style={{ position: 'absolute', bottom: 4, fontSize: 11, lineHeight: 13 }}>
                      {pos(i)}
                    </T>
                    {isHint && (
                      <View style={{ position: 'absolute', top: -12, alignSelf: 'center', backgroundColor: C.pool, borderWidth: 2, borderColor: C.ink, borderRadius: 11, width: 22, height: 22, alignItems: 'center', justifyContent: 'center' }}>
                        <Icon name="eye" size={14} color={C.paper} />
                      </View>
                    )}
                  </Pressable>
                );
                return (
                  <Slide key={`${session.round}-${i}`} x={xOf(i)} y={y} still={reduce}>
                    {body}
                  </Slide>
                );
              })}

              {!state.finished && (
                <View
                  pointerEvents="none"
                  style={{
                    position: 'absolute',
                    left: xOf(state.lo),
                    top: top + lh + 24,
                    width: Math.max(lw, xOf(state.hi) + lw - xOf(state.lo)),
                    height: 10,
                    borderLeftWidth: 3,
                    borderRightWidth: 3,
                    borderBottomWidth: 3,
                    borderColor: C.ink,
                    borderBottomLeftRadius: 4,
                    borderBottomRightRadius: 4,
                  }}
                />
              )}

              <View pointerEvents="none" style={{ position: 'absolute', left: Math.min(w - 46, Math.max(0, xOf(focus) + lw / 2 - 23)), top: top - 58 }}>
                <Bit size={46} mood={state.finished ? 'wow' : mistake ? 'sad' : 'think'} />
              </View>

              {mistake && slip && (
                <View pointerEvents="none" style={{ position: 'absolute', bottom: 6, left: 8, right: 8, alignItems: 'center' }}>
                  <Chip bg={C.ink} color={C.paper}>
                    {slipLabel(slip)}
                  </Chip>
                </View>
              )}
            </>
          )}
        </View>
      </GameStage>

      {playing && !state.finished && state.open !== null && (
        <ChoiceBar
          choices={(['left', 'found', 'right'] as Decide[]).map((id) => ({ id, label: LABELS[id], hinted: hint?.kind === id }))}
          onChoose={(id) => send({ kind: id as Decide })}
        />
      )}
      {playing && !state.finished && state.open === null && (
        <T v="small" color={C.shade} style={{ textAlign: 'center' }}>
          {plural(state.hi - state.lo + 1, 'locker', 'lockers')} left: {pos(state.lo)} to {pos(state.hi)}. Tap the one in the middle.
        </T>
      )}
    </View>
  );
}

/** A tappable locker that glides up or down. (Mover is for scene actors and ignores taps.) */
function Slide({ x, y, still, children }: { x: number; y: number; still: boolean; children: ReactNode }) {
  const ty = useRef(new Animated.Value(y)).current;
  useEffect(() => {
    if (still) {
      ty.setValue(y);
      return;
    }
    Animated.timing(ty, { toValue: y, duration: 380, easing: Easing.out(Easing.back(1.2)), useNativeDriver: NATIVE_DRIVER }).start();
  }, [y, still, ty]);
  return <Animated.View style={{ position: 'absolute', left: x, top: 0, transform: [{ translateY: ty }] }}>{children}</Animated.View>;
}

export type { LockerState };
