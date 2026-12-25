import React, { ReactNode, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import { RiderArt } from '../../components/BusArt';
import { Icon } from '../../components/Icon';
import { Chip, T } from '../../components/Ink';
import { HallLabels, SeatArt, StageArt, TicketStub, hallLayout } from '../../components/TheaterArt';
import { GameStage } from '../../game/GameStage';
import { useReducedMotion } from '../../game/kit/useReducedMotion';
import type { GameProps } from '../../game/types';
import { useGame } from '../../game/useGame';
import { C, NATIVE_DRIVER } from '../../theme';
import { numberOf, target, theaterRules, type Guest, type TheaterMove, type TheaterState } from './rules';

export const THEATER_ACCENT = '#8E1B3A';
export const THEATER_STAGE = '#FBE9EC';
const BOARD_H = 364;
const TOP = 44;
const FIRST_TIP = 'First time here: rows are numbered down the left wall, starting at 0 by the stage. Seats are numbered along the bottom, starting at 0 on the left. Row first, then seat.';
const NUMBER_TIP = 'This ticket counts seats row by row: row 0 first, then row 1, and so on. Divide by the seats in a row to get the row; the remainder is the seat.';

const same = (a: TheaterMove | null, row: number, seat: number) => !!a && a.row === row && a.seat === seat;

/** Theater: seat guests in a hall of rows and seats (a 2D grid), first by row and seat, then by a single number. */
export function TheaterGame({ onCleared, onWatchAgain, firstTime }: GameProps) {
  const { state, session, move, nextRound, startPractice, hint, guided } = useGame(theaterRules, 0, { firstTime });
  const reduce = useReducedMotion();
  const [w, setW] = useState(0);
  const [result, setResult] = useState<string | null>(null);
  const [slip, setSlip] = useState<TheaterMove | null>(null);

  const send = (m: TheaterMove) => {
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
    if (state.k === 0 && !state.finished && a.tickets !== state.tickets) {
      setResult(wasPractice && !session.practice ? 'Nice practice! Now a real round, no hints.' : null);
      return;
    }
    const t = a.tickets[a.k];
    const at = target(t, a.width);
    if (t.kind === 'rc') return setResult(`${t.guest.name} sits in row ${at.row}, seat ${at.seat}: seats[${at.row}][${at.seat}]. One jump, no walking every row.`);
    return setResult(`${t.n} ÷ ${a.width} = ${at.row} remainder ${at.seat}. ${t.guest.name} sits in row ${at.row}, seat ${at.seat}.`);
  }, [state, session.practice]);

  const cleared = session.phase === 'cleared';
  useEffect(() => {
    if (cleared) onCleared();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cleared]);

  const playing = session.phase === 'playing';
  const mistake = session.phase === 'mistake';
  const ticket = state.finished ? null : state.tickets[state.k];
  const firstNum = state.tickets.findIndex((t) => t.kind === 'num');
  const tip = guided && state.k === 0 ? FIRST_TIP : guided && state.k === firstNum ? NUMBER_TIP : null;
  const say = state.finished ? finishLine(state) : [result, tip].filter(Boolean).join(' ') || null;

  const L = hallLayout(w, state.rows, state.width, { top: TOP });
  const d = Math.round(L.s * 0.62);
  const hintM = playing ? hint : null;
  const slipM = mistake ? slip : null;
  const seatXY = (row: number, seat: number) => ({ x: L.xOf(seat) + (L.s - d) / 2, y: L.yOf(row) + L.s * 0.1 });
  const doorXY = { x: w - d - 12, y: 8 };

  const guests: { g: Guest; x: number; y: number; hot: boolean }[] = [];
  state.grid.forEach((r, row) => r.forEach((g, seat) => g && guests.push({ g, ...seatXY(row, seat), hot: same(slipM, row, seat) })));
  if (ticket) guests.push({ g: ticket.guest, ...doorXY, hot: false });

  return (
    <View style={{ gap: 14 }}>
      <GameStage
        session={session}
        instruction={theaterRules.instruction(state)}
        say={say}
        accent={THEATER_ACCENT}
        stage={THEATER_STAGE}
        height={BOARD_H}
        onNextRound={nextRound}
        onPractice={startPractice}
        onWatchAgain={onWatchAgain}
      >
        <View style={{ flex: 1 }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
          {w > 0 && (
            <>
              <View style={{ position: 'absolute', left: 10, top: 10, flexDirection: 'row', gap: 6, alignItems: 'center' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <Chip bg={C.paper}>{state.finished ? 'All seated' : `Guest ${state.k + 1} of ${state.tickets.length}`}</Chip>
                {ticket && <TicketStub text={ticket.kind === 'rc' ? `ROW ${ticket.row} · SEAT ${ticket.seat}` : `No. ${ticket.n}`} />}
              </View>

              <StageArt x={L.left - 6} y={L.stageTop} width={L.gridW + 12} height={L.stageH} />
              <HallLabels L={L} rows={state.rows} width={state.width} hotRow={slipM?.row} hotSeat={slipM?.seat} />
              {state.grid.map((r, row) =>
                r.map((_, seat) => (
                  <View key={`s${row}-${seat}`} pointerEvents="none" style={{ position: 'absolute', left: L.xOf(seat), top: L.yOf(row) }}>
                    <SeatArt s={L.s} hot={same(slipM, row, seat)} dashed={same(hintM, row, seat)} />
                  </View>
                )),
              )}

              {guests.map(({ g, x, y, hot }) => (
                <Glide key={`${session.round}-${g.id}`} x={x} y={y} still={reduce}>
                  <RiderArt d={d} color={g.color} letter={g.name[0]} hot={hot} />
                </Glide>
              ))}

              {/* tap targets over each seat, drawn last so they catch every tap */}
              {state.grid.map((r, row) =>
                r.map((g, seat) => {
                  const isHint = same(hintM, row, seat);
                  return (
                    <Pressable
                      key={`tap${row}-${seat}`}
                      onPress={() => send({ row, seat })}
                      disabled={!playing || state.finished}
                      accessibilityRole="button"
                      accessibilityLabel={`Row ${row}, seat ${seat}, ${g ? g.name : 'empty'}${isHint ? ' (hint)' : ''}`}
                      style={{ position: 'absolute', left: L.xOf(seat) - L.gap / 2, top: L.yOf(row) - L.gap / 2, width: L.s + L.gap, height: L.s + L.gap, borderRadius: 8 }}
                    >
                      {isHint && <HintEye />}
                    </Pressable>
                  );
                }),
              )}

              {mistake && slip !== null && (
                <View pointerEvents="none" style={{ position: 'absolute', bottom: 4, right: 8, alignItems: 'flex-end' }}>
                  <Chip bg={C.ink} color={C.paper}>
                    You tapped row {slip.row}, seat {slip.seat}
                  </Chip>
                </View>
              )}
            </>
          )}
        </View>
      </GameStage>

      {playing && ticket && (
        <T v="small" color={C.shade} style={{ textAlign: 'center' }}>
          {ticket.kind === 'rc'
            ? `seats[${ticket.row}][${ticket.seat}]: the row comes first, then the seat.`
            : `Each row has ${state.width} seats. Row = ${ticket.n} ÷ ${state.width}, seat = the remainder.`}
        </T>
      )}
    </View>
  );
}

/** What the round showed: the two kinds of ticket point at the same seats. */
function finishLine(s: TheaterState): string {
  const t = s.tickets.find((x) => x.kind === 'rc' && x.row > 0) ?? s.tickets[0];
  const at = target(t, s.width);
  return `Every guest found their seat in one jump. Both tickets say the same thing: row ${at.row}, seat ${at.seat} is number ${at.row} × ${s.width} + ${at.seat} = ${numberOf(at.row, at.seat, s.width)}.`;
}

function HintEye() {
  return (
    <View style={{ position: 'absolute', top: -12, alignSelf: 'center', backgroundColor: C.pool, borderWidth: 2, borderColor: C.ink, borderRadius: 11, width: 22, height: 22, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name="eye" size={14} color={C.paper} />
    </View>
  );
}

/** A guest who walks from the door to their seat. */
function Glide({ x, y, still, children }: { x: number; y: number; still: boolean; children: ReactNode }) {
  const pos = useRef(new Animated.ValueXY({ x, y })).current;
  useEffect(() => {
    if (still) {
      pos.setValue({ x, y });
      return;
    }
    Animated.timing(pos, { toValue: { x, y }, duration: 480, easing: Easing.out(Easing.back(1.2)), useNativeDriver: NATIVE_DRIVER }).start();
  }, [x, y, still, pos]);
  return (
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, transform: [{ translateX: pos.x }, { translateY: pos.y }] }}>
      {children}
    </Animated.View>
  );
}
