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
import { PLATES } from './practice';
import { dinerRules, type DinerMove } from './rules';

const STAGE = '#FFE3D6';
const SIZE = 6;
const BOARD_H = 300;
const SMALL = 0.56;
const FIRST_TIP = 'First time here: plates come out of the kitchen on the left. You can only touch the top of the pile, so stack a plate when the top is not the next order.';

/** Pancake colors, one per flavor, from the town palette. */
const BATTER: Record<string, string> = {
  berry: C.blush,
  banana: C.sun,
  kiwi: C.mint,
  choc: '#C79A7A',
  lemon: '#FFF0A0',
  peach: '#FFCBA4',
  blue: C.sky,
};

const plate = (id: string) => PLATES.find((p) => p.id === id)!;
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

type Choice = 'stack' | 'serve';
const LABELS: Record<Choice, string> = { stack: '⬇ Stack it', serve: 'Serve top ➜' };

/** Pancake Diner: run a stack by hand. Stack the next plate, or serve the top one, to fill the ticket in order. */
export function DinerGame({ onCleared, onWatchAgain, firstTime }: GameProps) {
  const { state, session, move, nextRound, startPractice, hint, guided } = useGame(dinerRules, SIZE, { firstTime });
  const reduce = useReducedMotion();
  const [w, setW] = useState(0);
  const [result, setResult] = useState<string | null>(null);
  const [slip, setSlip] = useState<DinerMove | null>(null);

  const send = (m: DinerMove) => {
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
    if (state.next === 0 && state.served === 0) {
      setResult(wasPractice && !session.practice ? 'Nice practice! Now a real round, no hints.' : null);
      return;
    }
    if (state.finished) return setResult(null);
    if (state.served > a.served) {
      const id = a.pile[0];
      return setResult(`Customer ${a.served + 1} gets ${plate(id).label}. ${state.pile.length ? `${plate(state.pile[0]).label} is on top now.` : 'The pile is empty.'}`);
    }
    if (state.next > a.next) {
      const id = state.pile[0];
      return setResult(`${plate(id).label} goes on top. The pile is ${plural(state.pile.length, 'plate', 'plates')} high.`);
    }
  }, [state, session.practice]);

  const cleared = session.phase === 'cleared';
  useEffect(() => {
    if (cleared) onCleared();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cleared]);

  const playing = session.phase === 'playing';
  const mistake = session.phase === 'mistake';
  const n = state.arrivals.length;
  const tip = guided && state.next === 0 ? FIRST_TIP : null;
  const say = [result, tip].filter(Boolean).join(' ') || null;
  const doneSay = state.finished
    ? `All ${n} customers got their order. The pile got ${plural(state.tallest, 'plate', 'plates')} high, and every plate left from the top: last in, first out.`
    : null;

  // Layout: kitchen column on the left, the pile on the counter in the middle, served plates on the right.
  const pw = Math.min(128, Math.max(96, w * 0.34));
  const ph = 28;
  const floorY = BOARD_H - 36;
  const listTop = 92;
  const smallStep = ph * SMALL + 10;
  const sideW = pw * SMALL;
  const kitchenX = 10 + sideW / 2;
  const servedX = w - 10 - sideW / 2;
  const pileX = w / 2;
  const pileCy = (depth: number) => floorY - (state.pile.length - depth - 0.5) * (ph + 4);
  const hintTop = playing && hint?.kind === 'serve';
  const slipDepth = mistake && slip ? (slip.kind === 'reach' ? slip.depth : slip.kind === 'serve' ? 0 : null) : null;

  const where = (id: string): { x: number; y: number; scale: number; spot: 'kitchen' | 'pile' | 'served'; depth: number } => {
    const d = state.pile.indexOf(id);
    if (d >= 0) return { x: pileX, y: pileCy(d), scale: 1, spot: 'pile', depth: d };
    const a = state.arrivals.indexOf(id);
    if (a >= state.next) return { x: kitchenX, y: listTop + (a - state.next) * smallStep, scale: SMALL, spot: 'kitchen', depth: -1 };
    const k = state.ticket.indexOf(id);
    return { x: servedX, y: listTop + k * smallStep, scale: SMALL, spot: 'served', depth: -1 };
  };

  const slipLabel = (m: DinerMove) =>
    m.kind === 'stack' ? 'You picked: Stack it' : m.kind === 'serve' ? 'You picked: Serve top' : m.depth === 0 ? 'You tapped the top plate' : `You reached ${plural(m.depth, 'plate', 'plates')} down`;

  return (
    <View style={{ gap: 14 }}>
      <GameStage
        session={session}
        instruction={dinerRules.instruction(state)}
        say={state.finished ? doneSay : say}
        accent={C.tomato}
        stage={STAGE}
        height={BOARD_H}
        onNextRound={nextRound}
        onPractice={startPractice}
        onWatchAgain={onWatchAgain}
      >
        <View style={{ flex: 1 }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
          {w > 0 && (
            <>
              {/* The ticket: the order customers want, one stub per customer. */}
              <View
                accessible
                accessibilityLabel={`Ticket: ${state.ticket.map((id, k) => `${k + 1}, ${plate(id).label}${k < state.served ? ', served' : ''}`).join('; ')}`}
                style={{ position: 'absolute', top: 8, left: 8, right: 8, flexDirection: 'row', alignItems: 'center', gap: 5, justifyContent: 'center' }}
              >
                <View style={{ backgroundColor: C.ink, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 2, transform: [{ rotate: '-4deg' }] }}>
                  <T v="small" color={C.paper}>
                    TICKET
                  </T>
                </View>
                {state.ticket.map((id, k) => {
                  const done = k < state.served;
                  const now = k === state.served && !state.finished;
                  return (
                    <View
                      key={`${session.round}-t${k}`}
                      style={{
                        width: 30,
                        height: 40,
                        borderWidth: 2,
                        borderColor: C.ink,
                        borderStyle: now ? 'solid' : 'dashed',
                        borderRadius: 6,
                        backgroundColor: now ? C.paper : done ? C.mint : '#FFF6EF',
                        alignItems: 'center',
                        justifyContent: 'center',
                        transform: [{ translateY: now ? -3 : 0 }],
                      }}
                    >
                      <T v="small" style={{ fontSize: 18, lineHeight: 22, opacity: done ? 0.45 : 1 }}>
                        {plate(id).emoji}
                      </T>
                      <T v="small" color={C.shade} style={{ fontSize: 10, lineHeight: 12 }}>
                        {done ? '✓' : k + 1}
                      </T>
                    </View>
                  );
                })}
              </View>

              {/* Kitchen window and serving counter labels. */}
              <View pointerEvents="none" style={{ position: 'absolute', left: 6, top: 62, width: sideW + 10, alignItems: 'center' }}>
                <T v="small" color={C.shade} style={{ fontSize: 11 }}>
                  kitchen
                </T>
              </View>
              <View pointerEvents="none" style={{ position: 'absolute', right: 6, top: 62, width: sideW + 10, alignItems: 'center' }}>
                <T v="small" color={C.shade} style={{ fontSize: 11 }}>
                  served
                </T>
              </View>
              <View
                pointerEvents="none"
                style={{ position: 'absolute', left: 4, top: listTop - 16, width: sideW + 12, height: n * smallStep + 6, borderWidth: 2, borderColor: C.ink, borderStyle: 'dashed', borderRadius: 10, opacity: 0.35 }}
              />

              {/* The counter the pile sits on. */}
              <View pointerEvents="none" style={{ position: 'absolute', left: pileX - pw * 0.72, top: floorY, width: pw * 1.44, height: 40, backgroundColor: C.tomato, borderColor: C.ink, borderWidth: INK_W, borderTopLeftRadius: 10, borderTopRightRadius: 10, alignItems: 'center', paddingTop: 4 }}>
                <T v="small" color={C.paper}>
                  {state.pile.length === 0 ? 'empty pile' : `pile: ${state.pile.length}`}
                </T>
              </View>

              {state.arrivals.map((id) => {
                const p = where(id);
                const isTop = p.spot === 'pile' && p.depth === 0;
                const isNext = p.spot === 'kitchen' && state.arrivals.indexOf(id) === state.next;
                const isSlip = p.spot === 'pile' && slipDepth === p.depth;
                const isHint = isTop && hintTop;
                const tappable = p.spot === 'pile' && playing && !state.finished;
                const where1 =
                  p.spot === 'pile' ? (isTop ? 'top of the pile' : `in the pile, ${plural(p.depth, 'plate', 'plates')} under the top`) : p.spot === 'kitchen' ? (isNext ? 'next out of the kitchen' : 'waiting in the kitchen') : 'served';
                return (
                  <Glide key={`${session.round}-${id}`} x={p.x - pw / 2} y={p.y - ph / 2} scale={p.scale} from={{ x: kitchenX - pw / 2, y: -40 }} still={reduce}>
                    <Pressable
                      onPress={() => send({ kind: 'reach', depth: p.depth })}
                      disabled={!tappable}
                      accessibilityRole={tappable ? 'button' : 'image'}
                      accessibilityLabel={`${plate(id).label}, ${where1}${isHint ? ' (hint)' : ''}`}
                      style={({ focused }: any) => [
                        {
                          width: pw,
                          height: ph,
                          borderRadius: ph / 2,
                          backgroundColor: C.paper,
                          borderWidth: INK_W,
                          borderColor: isSlip ? C.tomato : C.ink,
                          alignItems: 'center',
                          justifyContent: 'center',
                          flexDirection: 'row',
                          gap: 4,
                          opacity: p.spot === 'served' ? 0.75 : mistake && !isSlip && p.spot === 'pile' ? 0.75 : 1,
                        },
                        isNext && { borderColor: C.tomato },
                        isHint && { borderColor: C.pool, borderStyle: 'dashed' },
                        focused && { borderColor: C.tomato },
                      ]}
                    >
                      <View style={{ position: 'absolute', left: 12, right: 12, top: 4, bottom: 4, borderRadius: 99, backgroundColor: BATTER[id] ?? C.sun, borderWidth: 2, borderColor: C.ink }} />
                      <T v="small" style={p.spot === 'pile' ? { fontSize: 15, lineHeight: 19 } : { fontSize: 22, lineHeight: 24 }}>
                        {plate(id).emoji}
                      </T>
                      {p.spot === 'pile' && (
                        <T v="small" style={{ fontSize: 12, lineHeight: 15 }}>
                          {plate(id).label.split(' ')[1]}
                        </T>
                      )}
                      {isHint && (
                        <View style={{ position: 'absolute', right: -10, top: -10, backgroundColor: C.pool, borderWidth: 2, borderColor: C.ink, borderRadius: 11, width: 22, height: 22, alignItems: 'center', justifyContent: 'center' }}>
                          <Icon name="eye" size={14} color={C.paper} />
                        </View>
                      )}
                    </Pressable>
                  </Glide>
                );
              })}

              {/* The "top" pointer and the cook. */}
              {state.pile.length > 0 && (
                <View pointerEvents="none" style={{ position: 'absolute', left: pileX + pw / 2 + 4, top: pileCy(0) - 9, flexDirection: 'row', alignItems: 'center' }}>
                  <View style={{ width: 0, height: 0, borderTopWidth: 7, borderBottomWidth: 7, borderRightWidth: 10, borderTopColor: 'transparent', borderBottomColor: 'transparent', borderRightColor: C.ink }} />
                  <View style={{ backgroundColor: C.ink, paddingHorizontal: 6, paddingVertical: 1, borderRadius: 6 }}>
                    <T v="small" color={C.paper} style={{ fontSize: 11 }}>
                      top
                    </T>
                  </View>
                </View>
              )}
              <View pointerEvents="none" style={{ position: 'absolute', left: pileX - pw / 2 - 48, top: floorY - 46 }}>
                <Bit size={42} mood={state.finished ? 'wow' : mistake ? 'sad' : 'think'} />
              </View>

              {mistake && slip && (
                <View pointerEvents="none" style={{ position: 'absolute', bottom: 4, left: 8, right: 8, alignItems: 'center' }}>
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
          <ChoiceBar
            choices={(['stack', 'serve'] as Choice[]).map((id) => ({ id, label: LABELS[id], hinted: hint?.kind === id }))}
            onChoose={(id) => send({ kind: id as Choice })}
          />
          <T v="small" color={C.shade} style={{ textAlign: 'center' }}>
            {state.next < n ? `Next out of the kitchen: ${plate(state.arrivals[state.next]).label}. ` : 'The kitchen is empty. '}
            {plural(n - state.served, 'customer', 'customers')} still waiting.
          </T>
        </>
      )}
    </View>
  );
}

/** A tappable plate that glides between the kitchen, the pile and the counter. (Mover is for scene actors and ignores taps.) */
function Glide({ x, y, scale, from, still, children }: { x: number; y: number; scale: number; from: { x: number; y: number }; still: boolean; children: ReactNode }) {
  const pos = useRef(new Animated.ValueXY(still ? { x, y } : from)).current;
  const sc = useRef(new Animated.Value(scale)).current;
  useEffect(() => {
    if (still) {
      pos.setValue({ x, y });
      sc.setValue(scale);
      return;
    }
    Animated.parallel([
      Animated.timing(pos, { toValue: { x, y }, duration: 420, easing: Easing.out(Easing.back(1.1)), useNativeDriver: NATIVE_DRIVER }),
      Animated.timing(sc, { toValue: scale, duration: 420, easing: Easing.out(Easing.quad), useNativeDriver: NATIVE_DRIVER }),
    ]).start();
  }, [x, y, scale, still, pos, sc]);
  return <Animated.View style={{ position: 'absolute', left: 0, top: 0, transform: [{ translateX: pos.x }, { translateY: pos.y }, { scale: sc }] }}>{children}</Animated.View>;
}
