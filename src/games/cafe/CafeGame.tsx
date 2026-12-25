import React, { ReactNode, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import { Bit } from '../../components/Bit';
import { Icon } from '../../components/Icon';
import { Chip, T } from '../../components/Ink';
import { GameStage } from '../../game/GameStage';
import { useReducedMotion } from '../../game/kit/useReducedMotion';
import type { GameProps } from '../../game/types';
import { useGame } from '../../game/useGame';
import { Person } from '../../scenes/QueueScene';
import { C, INK_W, NATIVE_DRIVER } from '../../theme';
import { CUSTOMERS } from '../queue/practice';
import { cafeRules, current, MAX_LINE, names, type CafeMove } from './rules';

export const CAFE_ACCENT = C.pool;
export const CAFE_STAGE = '#D9F4EE';
const SIZE = 9;
const BOARD_H = 290;
const PW = 54; // a customer's width
const PAD = 30; // a drop spot
const FIRST_TIP = "First time here: you run the counter. When a coffee is ready, tap who gets it. When someone walks in, tap the + spot where they should wait.";

const COLORS = [C.blush, C.sky, C.mint, C.sun, C.paper, '#FFD3A8', '#D8C8F2', '#BFE6FF'];
const colorOf = (who: string) => COLORS[Math.max(0, CUSTOMERS.indexOf(who)) % COLORS.length];
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Corner Café: run the queue. Serve only the front; every newcomer, friend or not, joins the back. */
export function CafeGame({ onCleared, onWatchAgain, firstTime }: GameProps) {
  const { state, session, move, nextRound, startPractice, hint, guided } = useGame(cafeRules, SIZE, { firstTime });
  const reduce = useReducedMotion();
  const [w, setW] = useState(0);
  const [result, setResult] = useState<string | null>(null);
  const [slip, setSlip] = useState<CafeMove | null>(null);

  const send = (m: CafeMove) => {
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
    if (state.at === 0) {
      setResult(wasPractice && !session.practice ? 'Nice practice! Now a real round, no hints.' : null);
      return;
    }
    if (state.finished) return setResult(null);
    const e = a.events[a.at];
    if (e.kind === 'serve') {
      const who = state.served[state.served.length - 1];
      const front = state.line[0];
      return setResult(`${who} gets the coffee. Everyone moves up${front ? `: ${front} is at the front now` : ' and the line is empty'}.`);
    }
    if (e.friend) return setResult(`Friend or not, ${e.who} waits at the back. Nobody who got here first has to wait longer.`);
    return setResult(`${e.who} joins the back of the line. That's enqueue.`);
  }, [state, session.practice]);

  const cleared = session.phase === 'cleared';
  useEffect(() => {
    if (cleared) onCleared();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cleared]);

  const playing = session.phase === 'playing';
  const mistake = session.phase === 'mistake';
  const e = current(state);
  const n = state.line.length;
  const tip = guided && state.at === 0 ? FIRST_TIP : null;
  const say = [result, tip].filter(Boolean).join(' ') || null;
  const doneSay = state.finished
    ? `Served in this order: ${names(state.served)}. That's exactly the order they arrived. You sent ${plural(state.turnedAway, 'cutter', 'cutters')} to the back. First in, first out!`
    : null;

  // Layout: the counter on the left with Bit as barista, the line stretching right, a door top right.
  const counterW = Math.max(72, Math.min(88, w * 0.2));
  const step = Math.max(PW - 4, Math.min(66, (w - counterW - 24) / MAX_LINE));
  const floorY = BOARD_H - 60;
  const personY = floorY - 96;
  const slotX = (i: number) => counterW + 10 + i * step;
  const gap = step - PW;
  const padCenter = (k: number) => (k === n ? slotX(n) + PW / 2 : slotX(k) - Math.max(gap, 8) / 2);
  const doorX = w - 78;
  const doorY = 30;
  const newcomer = e?.kind === 'join' ? e.who : null;
  const lastServed = state.served[state.served.length - 1];
  const hintWho = playing && hint?.kind === 'serve' ? hint.who : null;
  const hintSlot = playing && hint?.kind === 'place' ? hint.slot : null;
  const slipWho = mistake && slip?.kind === 'serve' ? slip.who : null;
  const slipSlot = mistake && slip?.kind === 'place' ? slip.slot : null;

  const padLabel = (k: number) =>
    k === 0 ? `Spot at the very front, before ${state.line[0]}` : k === n ? `Spot at the back, after ${state.line[n - 1]}` : `Spot between ${state.line[k - 1]} and ${state.line[k]}`;

  const slipText = (m: CafeMove) => (m.kind === 'serve' ? `You served ${m.who}` : `You picked ${padLabel(m.slot).replace('Spot', 'the spot')}`);

  return (
    <View style={{ gap: 14 }}>
      <GameStage
        session={session}
        instruction={cafeRules.instruction(state)}
        say={state.finished ? doneSay : say}
        accent={CAFE_ACCENT}
        stage={CAFE_STAGE}
        height={BOARD_H}
        onNextRound={nextRound}
        onPractice={startPractice}
        onWatchAgain={onWatchAgain}
      >
        <View style={{ flex: 1 }} onLayout={(ev) => setW(ev.nativeEvent.layout.width)}>
          {w > 0 && (
            <>
              {/* Checkerboard café floor and a menu board, for a little atmosphere. */}
              <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: floorY, bottom: 0, flexDirection: 'row', overflow: 'hidden' }}>
                {Array.from({ length: Math.ceil(w / 22) + 1 }, (_, i) => (
                  <View key={i} style={{ width: 22, height: '100%', backgroundColor: i % 2 ? '#BFE9E0' : '#E9FAF5' }} />
                ))}
              </View>
              <View pointerEvents="none" style={{ position: 'absolute', left: 0, right: 0, top: floorY, height: 3, backgroundColor: C.ink }} />

              <View style={{ position: 'absolute', left: 10, top: 8, flexDirection: 'row', gap: 6 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <Chip bg={C.paper}>{state.finished ? 'Closing time' : `Order ${state.at + 1} of ${state.events.length}`}</Chip>
              </View>
              <View style={{ position: 'absolute', left: 10, top: 36, backgroundColor: C.ink, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <T v="small" color={C.paper}>
                  Served: {state.served.length}
                </T>
              </View>

              {/* The door, top right. A newcomer waits in it. */}
              <View
                pointerEvents="none"
                style={{ position: 'absolute', left: doorX, top: doorY, width: 68, height: 84, borderWidth: INK_W, borderColor: C.ink, borderBottomWidth: 0, borderTopLeftRadius: 34, borderTopRightRadius: 34, backgroundColor: newcomer ? '#FFF6D6' : '#BFE9E0' }}
              />
              <View pointerEvents="none" style={{ position: 'absolute', left: doorX - 4, top: doorY + 84, width: 76, height: 4, backgroundColor: C.ink, borderRadius: 2 }} />
              {e?.kind === 'join' && e.friend && !mistake && (
                <View pointerEvents="none" style={{ position: 'absolute', right: 84, top: doorY + 6, maxWidth: Math.max(120, w - counterW - 120), backgroundColor: C.paper, borderWidth: 2, borderColor: C.ink, borderRadius: 12, paddingHorizontal: 8, paddingVertical: 4 }}>
                  <T v="small">Hi {e.friend}! Can I stand with you?</T>
                </View>
              )}

              {/* The counter, with Bit as the barista and a cup when a coffee is ready. */}
              <View pointerEvents="none" style={{ position: 'absolute', left: 4, top: floorY - 62, width: counterW - 8, height: 62, backgroundColor: C.pool, borderWidth: INK_W, borderColor: C.ink, borderTopLeftRadius: 8, borderTopRightRadius: 8, alignItems: 'center', justifyContent: 'flex-end', paddingBottom: 6 }}>
                <T v="small" color={C.paper} style={{ fontSize: 11, lineHeight: 13 }}>
                  COUNTER
                </T>
              </View>
              <View pointerEvents="none" style={{ position: 'absolute', left: 2, top: floorY - 62 - 38 }}>
                <Bit size={40} mood={state.finished ? 'wow' : mistake ? 'sad' : e?.kind === 'serve' ? 'happy' : 'think'} />
              </View>
              {e?.kind === 'serve' && playing && (
                <Pop key={`cup-${session.round}-${state.at}`} still={reduce} style={{ position: 'absolute', left: counterW - 34, top: floorY - 62 - 30 }}>
                  <Cup />
                </Pop>
              )}

              {/* The customer who was just served heads off. */}
              {lastServed && !state.finished && (
                <Glide key={`out-${session.round}-${lastServed}`} x={-PW} y={personY} from={{ x: slotX(0), y: personY }} opacity={0} still={reduce}>
                  <Person color={colorOf(lastServed)} name={lastServed} hot={false} />
                </Glide>
              )}

              {state.line.map((who, i) => {
                const isHint = hintWho === who;
                const isSlip = slipWho === who;
                const label = `${who}, ${i === 0 ? 'front of the line' : i === n - 1 ? 'back of the line' : `number ${i + 1} in line`}${isHint ? ' (hint)' : ''}`;
                return (
                  <Glide key={`${session.round}-${who}`} x={slotX(i)} y={personY} from={{ x: doorX + 8, y: doorY + 2 }} still={reduce}>
                    <Pressable
                      onPress={() => send({ kind: 'serve', who })}
                      disabled={!playing || state.finished}
                      accessibilityRole="button"
                      accessibilityLabel={label}
                      style={({ focused }: any) => [
                        { borderRadius: 12, borderWidth: 2, borderColor: 'transparent', opacity: mistake && !isSlip ? 0.7 : 1 },
                        isHint && { borderColor: C.pool, borderStyle: 'dashed' },
                        (isSlip || focused) && { borderColor: C.tomato },
                      ]}
                    >
                      <Person color={colorOf(who)} name={who} hot={isSlip || (e?.kind === 'join' && e.friend === who)} />
                      {isHint && (
                        <View style={{ position: 'absolute', top: -14, alignSelf: 'center', backgroundColor: C.pool, borderWidth: 2, borderColor: C.ink, borderRadius: 11, width: 22, height: 22, alignItems: 'center', justifyContent: 'center' }}>
                          <Icon name="eye" size={14} color={C.paper} />
                        </View>
                      )}
                    </Pressable>
                  </Glide>
                );
              })}

              {/* front and back flags */}
              {n > 0 && (
                <View pointerEvents="none" style={{ position: 'absolute', left: slotX(0) + PW / 2 - 22, top: personY - 26, width: 44, alignItems: 'center' }}>
                  <Tag text="front" bg={C.tomato} />
                </View>
              )}
              {n > 1 && (
                <View pointerEvents="none" style={{ position: 'absolute', left: slotX(n - 1) + PW / 2 - 22, top: personY - 26, width: 44, alignItems: 'center' }}>
                  <Tag text="back" bg={C.ink} />
                </View>
              )}

              {newcomer && (
                <Glide key={`${session.round}-${newcomer}`} x={doorX + 8} y={doorY + 2} from={{ x: w + 20, y: doorY + 2 }} still={reduce} scale={0.82}>
                  <Person color={colorOf(newcomer)} name={newcomer} hot={false} />
                </Glide>
              )}

              {/* Drop spots between customers, shown while someone waits at the door. */}
              {e?.kind === 'join' &&
                Array.from({ length: n + 1 }, (_, k) => {
                  const isHint = hintSlot === k;
                  const isSlip = slipSlot === k;
                  return (
                    <Pressable
                      key={`pad-${k}`}
                      onPress={() => send({ kind: 'place', slot: k })}
                      disabled={!playing}
                      accessibilityRole="button"
                      accessibilityLabel={`${padLabel(k)}${isHint ? ' (hint)' : ''}`}
                      hitSlop={{ top: 8, bottom: 10, left: 6, right: 6 }}
                      style={({ focused }: any) => [
                        {
                          position: 'absolute',
                          left: padCenter(k) - PAD / 2,
                          top: floorY + 12,
                          width: PAD,
                          height: PAD,
                          borderRadius: PAD / 2,
                          borderWidth: 2.5,
                          borderStyle: 'dashed',
                          borderColor: C.ink,
                          backgroundColor: isHint ? C.mint : C.paper,
                          alignItems: 'center',
                          justifyContent: 'center',
                        },
                        isHint && { borderColor: C.pool },
                        focused && { borderStyle: 'solid' },
                        isSlip && { borderColor: C.tomato, borderStyle: 'solid', backgroundColor: '#FFE1D8' },
                      ]}
                    >
                      {isHint ? <Icon name="eye" size={16} color={C.pool} /> : <T v="title" style={{ fontSize: 18, lineHeight: 20 }}>+</T>}
                    </Pressable>
                  );
                })}

              {mistake && slip && (
                <View pointerEvents="none" style={{ position: 'absolute', top: 64, left: 8, right: 90 }}>
                  <Chip bg={C.ink} color={C.paper}>
                    {slipText(slip)}
                  </Chip>
                </View>
              )}
            </>
          )}
        </View>
      </GameStage>

      {playing && !state.finished && (
        <T v="small" color={C.shade} style={{ textAlign: 'center' }}>
          {e?.kind === 'serve'
            ? `The line, front first: ${state.line.join(', ')}. Tap who gets the coffee.`
            : `${n === 0 ? 'Nobody is waiting.' : `The line, front first: ${state.line.join(', ')}.`} Tap a + spot for ${newcomer}.`}
        </T>
      )}
    </View>
  );
}

function Cup() {
  return (
    <View style={{ alignItems: 'center' }}>
      <T v="small" style={{ fontSize: 12, lineHeight: 12, color: C.shade }}>~ ~</T>
      <View style={{ flexDirection: 'row', alignItems: 'center' }}>
        <View style={{ width: 22, height: 20, backgroundColor: C.paper, borderWidth: INK_W - 0.5, borderColor: C.ink, borderBottomLeftRadius: 8, borderBottomRightRadius: 8, alignItems: 'center', justifyContent: 'center' }}>
          <View style={{ width: 12, height: 4, backgroundColor: C.tomato, borderRadius: 2 }} />
        </View>
        <View style={{ width: 8, height: 10, borderWidth: 2.5, borderColor: C.ink, borderLeftWidth: 0, borderTopRightRadius: 5, borderBottomRightRadius: 5, marginLeft: -1 }} />
      </View>
    </View>
  );
}

function Tag({ text, bg }: { text: string; bg: string }) {
  return (
    <View style={{ backgroundColor: bg, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 1 }}>
      <T v="small" color={C.paper} style={{ fontSize: 11, lineHeight: 14 }}>
        {text}
      </T>
    </View>
  );
}

/** Pops a small thing in with a bounce. */
function Pop({ still, style, children }: { still: boolean; style: any; children: ReactNode }) {
  const s = useRef(new Animated.Value(still ? 1 : 0.2)).current;
  useEffect(() => {
    if (still) return;
    Animated.spring(s, { toValue: 1, friction: 4, tension: 140, useNativeDriver: NATIVE_DRIVER }).start();
  }, [still, s]);
  return (
    <Animated.View pointerEvents="none" style={[style, { transform: [{ scale: s }] }]}>
      {children}
    </Animated.View>
  );
}

/** A tappable customer that walks to a new spot. (Mover is for scene actors and ignores taps.) */
function Glide({
  x,
  y,
  from,
  opacity = 1,
  scale = 1,
  still,
  children,
}: {
  x: number;
  y: number;
  from?: { x: number; y: number };
  opacity?: number;
  scale?: number;
  still: boolean;
  children: ReactNode;
}) {
  const start = still || !from ? { x, y } : from;
  const tx = useRef(new Animated.Value(start.x)).current;
  const ty = useRef(new Animated.Value(start.y)).current;
  const op = useRef(new Animated.Value(still ? opacity : 1)).current;
  const sc = useRef(new Animated.Value(scale)).current;
  useEffect(() => {
    if (still) {
      tx.setValue(x);
      ty.setValue(y);
      op.setValue(opacity);
      sc.setValue(scale);
      return;
    }
    const ease = Easing.out(Easing.cubic);
    Animated.parallel([
      Animated.timing(tx, { toValue: x, duration: 420, easing: ease, useNativeDriver: NATIVE_DRIVER }),
      Animated.timing(ty, { toValue: y, duration: 420, easing: ease, useNativeDriver: NATIVE_DRIVER }),
      Animated.timing(op, { toValue: opacity, duration: 420, useNativeDriver: NATIVE_DRIVER }),
      Animated.timing(sc, { toValue: scale, duration: 420, useNativeDriver: NATIVE_DRIVER }),
    ]).start();
  }, [x, y, opacity, scale, still, tx, ty, op, sc]);
  return (
    <Animated.View
      pointerEvents={opacity === 0 ? 'none' : 'box-none'}
      style={{ position: 'absolute', left: 0, top: 0, opacity: op, transform: [{ translateX: tx }, { translateY: ty }, { scale: sc }] }}
    >
      {children}
    </Animated.View>
  );
}
