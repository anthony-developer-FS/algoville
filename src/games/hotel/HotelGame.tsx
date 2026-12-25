import React, { ReactNode, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import { RiderArt } from '../../components/BusArt';
import { DeskMachine, HOTEL_GREEN, HotelSign, RoomArt, hotelLayout } from '../../components/HotelArt';
import { Icon } from '../../components/Icon';
import { Chip, T } from '../../components/Ink';
import { GameStage } from '../../game/GameStage';
import { ChoiceBar } from '../../game/kit/ChoiceBar';
import { useReducedMotion } from '../../game/kit/useReducedMotion';
import type { GameProps } from '../../game/types';
import { useGame } from '../../game/useGame';
import { C, NATIVE_DRIVER } from '../../theme';
import { hotelRules, letterSum, roomFor, sumText, type Guest, type HotelMove, type HotelState } from './rules';

export const HOTEL_ACCENT = HOTEL_GREEN;
export const HOTEL_STAGE = '#E7F2EC';
const BOARD_H = 360;
const ROOMS_TOP = 150;
const FIRST_TIP = 'First time here: the machine has added up the letters (A = 1, B = 2 … Z = 26). Divide by the number of rooms. The remainder is the room.';
const BUNK_TIP = 'This guest\'s room already has someone in it. That\'s fine: they share it, on the bunk bed.';
const FIND_TIP = 'Now the desk gets questions. Run the machine and open only that one room. No walking the halls.';

const names = (gs: Guest[]) => gs.map((g) => g.name).join(' and ');

/** Hash Hotel: a hash table with chaining. Run the machine to check guests in, share rooms on bunks, then find anyone in one look. */
export function HotelGame({ onCleared, onWatchAgain, firstTime }: GameProps) {
  const { state, session, move, nextRound, startPractice, hint, guided } = useGame(hotelRules, 0, { firstTime });
  const reduce = useReducedMotion();
  const [w, setW] = useState(0);
  const [result, setResult] = useState<string | null>(null);
  const [slip, setSlip] = useState<HotelMove | null>(null);

  const send = (m: HotelMove) => {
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
    if (a.tasks !== state.tasks) {
      setResult(wasPractice && !session.practice ? 'Nice practice! Now a real round, no hints.' : null);
      return;
    }
    const t = a.tasks[a.k];
    const r = roomFor(a);
    const who = t.guest.name;
    if (state.opened !== null && a.opened === null) return setResult(`Room ${r}: ${names(a.beds[r])}. No ${who} in here.`);
    if (t.kind === 'in') {
      const below = a.beds[r];
      return setResult(below.length ? `Collision! ${who} shares room ${r} with ${names(below)}, on the bunk bed. Room ${r} now holds a little list.` : `${who} gets room ${r}.`);
    }
    if (t.here) {
      const bunk = a.beds[r].findIndex((g) => g.id === t.guest.id);
      return setResult(`Room ${r}: there's ${who}${bunk > 0 ? ', on the top bunk' : ''}. One room checked, not ${a.rooms}.`);
    }
    return setResult(`${who} isn't staying here. We checked one room, not all ${a.rooms}.`);
  }, [state, session.practice]);

  const cleared = session.phase === 'cleared';
  useEffect(() => {
    if (cleared) onCleared();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cleared]);

  const playing = session.phase === 'playing';
  const mistake = session.phase === 'mistake';
  const task = state.finished ? null : state.tasks[state.k];
  const want = task ? roomFor(state) : null;
  const isBunk = task?.kind === 'in' && want !== null && state.beds[want].length > 0;
  const firstFind = state.tasks.findIndex((t) => t.kind === 'find');
  const tip = !guided ? null : state.k === 0 ? FIRST_TIP : isBunk ? BUNK_TIP : state.k === firstFind ? FIND_TIP : null;
  const say = state.finished ? finishLine(state) : [result, tip].filter(Boolean).join(' ') || null;

  const L = hotelLayout(w, state.rooms, { top: ROOMS_TOP, height: BOARD_H - ROOMS_TOP - 4 });
  const hintRoom = playing && hint?.kind === 'room' ? hint.room : null;
  const slipRoom = mistake && slip?.kind === 'room' ? slip.room : null;
  const deskXY = { x: 12, y: 58 };
  const finding = task?.kind === 'find';

  const guests: { g: Guest; x: number; y: number; hot: boolean }[] = [];
  state.beds.forEach((b, room) => b.forEach((g, bunk) => guests.push({ g, ...L.bunkXY(room, bunk), hot: slipRoom === room })));
  if (task?.kind === 'in') guests.push({ g: task.guest, ...deskXY, hot: false });

  const n = task ? letterSum(task.guest.name) : 0;
  const lines = task ? [sumText(task.guest.name), `${n} mod ${state.rooms} = ${state.opened !== null ? state.opened : '?'}`] : ['All done for tonight.', 'The machine is switched off.'];
  const counter = !task ? 'All done' : task.kind === 'in' ? `Check-in ${state.k + 1} of ${firstFind}` : `Lookup ${state.k - firstFind + 1} of ${state.tasks.length - firstFind}`;

  return (
    <View style={{ gap: 14 }}>
      <GameStage
        session={session}
        instruction={hotelRules.instruction(state)}
        say={say}
        accent={HOTEL_ACCENT}
        stage={HOTEL_STAGE}
        height={BOARD_H}
        onNextRound={nextRound}
        onPractice={startPractice}
        onWatchAgain={onWatchAgain}
      >
        <View style={{ flex: 1 }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
          {w > 0 && (
            <>
              <View style={{ position: 'absolute', left: 10, top: 10, right: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <Chip bg={C.paper}>{counter}</Chip>
                <Chip bg={C.ink} color={C.paper}>
                  {state.rooms} rooms
                </Chip>
              </View>

              {/* the desk: the guest (or the name being asked for) and the machine */}
              {finding && task && (
                <View pointerEvents="none" style={{ position: 'absolute', left: 8, top: deskXY.y - 4, width: L.d + 14, alignItems: 'center', gap: 2 }}>
                  <View style={{ width: L.d, height: L.d, borderRadius: 8, backgroundColor: C.paper, borderWidth: 2, borderColor: C.ink, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' }}>
                    <T v="title" style={{ fontSize: 18, lineHeight: 22 }}>
                      ?
                    </T>
                  </View>
                  <T v="small" style={{ fontSize: 11, lineHeight: 13 }}>
                    {task.guest.name}
                  </T>
                </View>
              )}
              <View pointerEvents="none" style={{ position: 'absolute', left: L.d + 28, top: 46 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <DeskMachine lines={lines} width={Math.min(300, w - L.d - 38)} hot={mistake} />
              </View>

              <View style={{ position: 'absolute', left: 0, top: ROOMS_TOP - 26 }}>
                <HotelSign width={w} />
              </View>
              {state.beds.map((b, room) => (
                <RoomArt
                  key={`r${room}`}
                  L={L}
                  room={room}
                  bunks={b.length}
                  hot={slipRoom === room}
                  dashed={hintRoom === room}
                  open={state.opened === room}
                  dimmed={state.opened !== null && state.opened !== room}
                />
              ))}

              {guests.map(({ g, x, y, hot }) => (
                <Glide key={`${session.round}-${g.id}`} x={x} y={y} still={reduce}>
                  <RiderArt d={L.d} color={g.color} letter={g.name[0]} hot={hot} />
                </Glide>
              ))}

              {/* tap targets over each room, drawn last so they catch every tap */}
              {state.beds.map((b, room) => (
                <Pressable
                  key={`tap${room}`}
                  onPress={() => send({ kind: 'room', room })}
                  disabled={!playing || state.finished}
                  accessibilityRole="button"
                  accessibilityLabel={`Room ${room}, ${b.length ? names(b) : 'empty'}${hintRoom === room ? ' (hint)' : ''}`}
                  style={{ position: 'absolute', left: L.xOf(room) - L.gap / 2, top: L.top, width: L.rw + L.gap, height: L.height, borderRadius: 8 }}
                >
                  {hintRoom === room && <HintEye />}
                </Pressable>
              ))}

              {mistake && slip && (
                <View pointerEvents="none" style={{ position: 'absolute', top: ROOMS_TOP - 26, left: 8, right: 8, alignItems: 'center' }}>
                  <Chip bg={C.ink} color={C.paper}>
                    {slip.kind === 'room' ? `You tapped room ${slip.room}` : 'You picked: Not staying here'}
                  </Chip>
                </View>
              )}
            </>
          )}
        </View>
      </GameStage>

      {playing && task && (
        <>
          {finding && <ChoiceBar choices={[{ id: 'none', label: 'Not staying here', hinted: hint?.kind === 'none' }]} onChoose={() => send({ kind: 'none' })} />}
          <T v="small" color={C.shade} style={{ textAlign: 'center' }}>
            {task.kind === 'in'
              ? `${n} ÷ ${state.rooms}: the remainder is the room.`
              : state.opened !== null
                ? `Only room ${state.opened} could hold ${task.guest.name}.`
                : 'Run the machine, then open only that room.'}
          </T>
        </>
      )}
    </View>
  );
}

/** What the round showed: one machine run, one room, every time. */
function finishLine(s: HotelState): string {
  const shared = s.beds.findIndex((b) => b.length > 1);
  const bunk = shared >= 0 ? ` Room ${shared} holds a list of ${s.beds[shared].length}, ${names(s.beds[shared])}: that's chaining.` : '';
  return `Every check-in and every lookup took one machine run and one room.${bunk} Even "not staying here" took one room, not ${s.rooms}. That's O(1) on average.`;
}

function HintEye() {
  return (
    <View style={{ position: 'absolute', top: -14, alignSelf: 'center', backgroundColor: C.pool, borderWidth: 2, borderColor: C.ink, borderRadius: 11, width: 22, height: 22, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name="eye" size={14} color={C.paper} />
    </View>
  );
}

/** A guest who walks from the desk to their bunk. */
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
    <Animated.View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0, transform: [{ translateY: pos.y }, { translateX: pos.x }] }}>
      {children}
    </Animated.View>
  );
}
