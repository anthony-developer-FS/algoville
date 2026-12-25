import React from 'react';
import { View } from 'react-native';
import { BusArt, RiderArt, busLayout } from '../components/BusArt';
import { T } from '../components/Ink';
import { Mover } from '../components/Mover';
import { C } from '../theme';
import type { SceneProps, Step } from './types';

/** The scene's riders. Kept in step with the sample code in samples.ts (bus-depot). */
const RIDER: Record<string, { name: string; color: string }> = {
  ava: { name: 'Ava', color: '#FFB8C6' },
  ben: { name: 'Ben', color: '#A6E1F5' },
  cleo: { name: 'Cleo', color: '#C9F0DC' },
  dev: { name: 'Dev', color: '#FFDB70' },
  eli: { name: 'Eli', color: '#D9C9F0' },
};

type Bus = { cap: number; at: 'top' | 'bay'; seats: (string | null)[] };
type S = {
  buses: Bus[];
  /** Riders waiting at the stop, first in line first. */
  curb: string[];
  copies: number;
  /** The seat window to outline: which bus (by size) and which seat. */
  hot?: { cap: number; seat: number };
};

export function buildDynamicArraySteps(): Step<S>[] {
  const all = ['ava', 'ben', 'cleo', 'dev', 'eli'];
  const steps: Step<S>[] = [];
  let curb = [...all];
  let copies = 0;
  let bus: Bus = { cap: 2, at: 'top', seats: [null, null] };
  const snap = (extra: Partial<S> = {}, buses: Bus[] = [bus]): S => ({
    buses: buses.map((b) => ({ ...b, seats: [...b.seats] })),
    curb: [...curb],
    copies,
    ...extra,
  });
  const board = () => {
    const i = bus.seats.indexOf(null);
    bus.seats[i] = curb.shift()!;
    return i;
  };

  steps.push({ caption: 'Welcome to the Bus Depot! This bus is a dynamic array: numbered seats in a row, like the egg carton, plus a plan for when it fills up. It has 2 seats.', state: snap(), mood: 'happy' });
  let i = board();
  steps.push({ caption: 'Ava boards and takes seat 0. Adding at the end is one move: O(1).', state: snap({ hot: { cap: 2, seat: i } }) });
  i = board();
  steps.push({ caption: 'Ben takes seat 1. Now every seat is taken: 2 riders, 2 seats.', state: snap({ hot: { cap: 2, seat: i } }) });

  let big: Bus = { cap: 4, at: 'bay', seats: [null, null, null, null] };
  steps.push({ caption: 'Cleo is waiting, but seats can\'t stretch. The depot sends a bigger bus, and the rule is: double it. 2 seats become 4.', state: snap({}, [bus, big]), mood: 'think' });
  for (const seat of [0, 1]) {
    big.seats[seat] = bus.seats[seat];
    bus.seats[seat] = null;
    copies++;
    steps.push({
      caption: seat === 0 ? 'Everyone moves over, one at a time. Ava goes to seat 0 on the new bus: that is one copy.' : 'Ben goes to seat 1. 2 copies. Riders keep their seat numbers.',
      state: snap({ hot: { cap: 4, seat } }, [bus, big]),
    });
  }
  bus = { ...big, at: 'top' };
  i = board();
  steps.push({ caption: 'The old bus drives off. Now Cleo boards straight into seat 2: one move again.', state: snap({ hot: { cap: 4, seat: i } }), mood: 'happy' });
  i = board();
  steps.push({ caption: 'Dev takes seat 3, and the bus is full again: 4 of 4.', state: snap({ hot: { cap: 4, seat: i } }) });

  big = { cap: 8, at: 'bay', seats: Array.from({ length: 8 }, () => null) };
  steps.push({ caption: 'Eli is waiting. Double again: an 8-seat bus pulls up.', state: snap({}, [bus, big]), mood: 'think' });
  for (let s = 0; s < 4; s++) {
    big.seats[s] = bus.seats[s];
    bus.seats[s] = null;
    copies++;
  }
  steps.push({ caption: 'Ava, Ben, Cleo and Dev move over, one copy each. That is 4 more copies, 6 in all. A swap costs one copy per rider: O(n).', state: snap({}, [bus, big]) });
  bus = { ...big, at: 'top' };
  i = board();
  steps.push({ caption: 'Eli boards seat 4. And the next 3 riders will board with no copying at all: those empty seats are room to grow.', state: snap({ hot: { cap: 8, seat: i } }), mood: 'happy' });
  steps.push({
    caption: '5 riders, 6 copies. Growing one seat at a time would have copied 2 + 3 + 4 = 9, and for 1,000 riders almost 500,000. Doubling keeps it near 1,000: boarding is O(1) on average.',
    state: snap(),
    mood: 'wow',
  });
  return steps;
}

export function DynamicArrayScene({ state, w, h }: SceneProps<S>) {
  const seatW = Math.max(22, Math.min(40, (w - 34) / 9));
  const d = Math.round(seatW * 0.74);
  const busX = 12;
  const topY = 92;
  const bayY = h - 100;
  const curbY = 40;
  const curbX = 70;

  const yOf = (b: Bus) => (b.at === 'top' ? topY : bayY);
  const riders: { id: string; x: number; y: number }[] = [];
  for (const b of state.buses) {
    const L = busLayout(b.cap, seatW);
    b.seats.forEach((id, i) => id && riders.push({ id, x: busX + L.seatX(i) + (seatW - d) / 2, y: yOf(b) + L.winTop + (L.winH - d) / 2 }));
  }
  state.curb.forEach((id, k) => riders.push({ id, x: curbX + k * (d + 6), y: curbY }));

  return (
    <View style={{ width: w, height: h }}>
      <View style={{ position: 'absolute', right: 10, top: 10, backgroundColor: C.ink, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 }}>
        <T v="small" color={C.paper}>
          Copies: {state.copies}
        </T>
      </View>

      <View style={{ position: 'absolute', left: 14, top: curbY - 6, alignItems: 'center' }}>
        <View style={{ backgroundColor: C.tomato, borderWidth: 2, borderColor: C.ink, borderRadius: 6, paddingHorizontal: 5 }}>
          <T v="small" style={{ fontSize: 10, lineHeight: 13 }}>
            BUS
          </T>
        </View>
        <View style={{ width: 3, height: 24, backgroundColor: C.ink }} />
      </View>
      <View style={{ position: 'absolute', left: 8, right: 8, top: curbY + d + 4, height: 6, backgroundColor: C.dim, borderWidth: 2, borderColor: C.ink, borderRadius: 3 }} />

      {state.buses.map((b) => (
        <Mover key={`bus${b.cap}`} x={busX} y={yOf(b)} from={{ x: w, y: yOf(b) }}>
          <BusArt cap={b.cap} seatW={seatW} hot={state.hot?.cap === b.cap ? state.hot.seat : null} label={`${b.cap} seats${state.buses.length > 1 ? (b.at === 'top' ? ', old bus' : ', new bus') : ''}`} />
        </Mover>
      ))}

      {riders.map(({ id, x, y }) => (
        <Mover key={id} x={x} y={y} from={{ x: w, y: curbY }} bouncy>
          <RiderArt d={d} color={RIDER[id].color} letter={RIDER[id].name[0]} />
        </Mover>
      ))}
    </View>
  );
}
