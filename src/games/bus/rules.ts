import type { GameRules, Verdict } from '../../game/types';

/**
 * Bus Depot: riders board a bus with a fixed number of seats, which is a dynamic array.
 * Boarding into a free seat is one move (append, O(1)). When every seat is taken, a bigger bus
 * pulls up and every rider moves over one at a time, which the copy counter tallies (O(n) for
 * that one swap). Doubling the seats keeps swaps rare, so boarding stays O(1) on average.
 * Mistakes (spec §8): picking "one seat bigger" when doubling is the rule, or boarding before
 * the bus is swapped (on a full bus, or while riders are still moving over).
 */
export type Rider = { id: string; name: string; color: string };

export type BusState = {
  /** Seats on the bus in service. */
  cap: number;
  /** Who sits in each seat, seat 0 first. null is a free seat. Riders fill from the front. */
  seats: (Rider | null)[];
  /** Riders still waiting at the stop, first in line first. */
  curb: Rider[];
  /** The bigger bus parked alongside while riders move over. */
  next: { cap: number; seats: (Rider | null)[] } | null;
  /** Copies made in the swap under way. */
  copies: number;
  /** Copies made this round, across every swap. */
  copiesTotal: number;
  /** Copies each finished swap took, and the bus size it swapped from. */
  swaps: { from: number; to: number; copies: number }[];
  /** Seats the round started with, for the finish line. */
  startCap: number;
  /** Riders in the whole round. */
  riders: number;
  finished: boolean;
};

export type BusMove = { k: 'board' } | { k: 'grow'; cap: number } | { k: 'move'; seat: number };

/** Every rider has their own first letter, drawn on them, so color is never the only way to tell them apart. */
export const RIDERS: Rider[] = [
  { id: 'ava', name: 'Ava', color: '#FFB8C6' },
  { id: 'ben', name: 'Ben', color: '#A6E1F5' },
  { id: 'cleo', name: 'Cleo', color: '#C9F0DC' },
  { id: 'dev', name: 'Dev', color: '#FFDB70' },
  { id: 'eli', name: 'Eli', color: '#D9C9F0' },
  { id: 'fay', name: 'Fay', color: '#FFD0A8' },
  { id: 'gus', name: 'Gus', color: '#B8E986' },
  { id: 'hana', name: 'Hana', color: '#F7C8E0' },
  { id: 'ivy', name: 'Ivy', color: '#BFE3D0' },
];

const bad = (why: string): Verdict<BusState> => ({ ok: false, why });
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

export const aboard = (s: BusState) => s.seats.filter(Boolean).length;
export const isFull = (s: BusState) => s.next === null && aboard(s) === s.cap;

/** Copies needed to board `riders` riders starting from `start` seats, growing by `grow` each time it fills. */
export function copiesFor(start: number, riders: number, grow: (cap: number) => number): number {
  let cap = start;
  let copies = 0;
  while (cap < riders) {
    copies += cap;
    cap = grow(cap);
  }
  return copies;
}

export const busRules: GameRules<BusState, BusMove> = {
  newRound(rng, size) {
    // The bus starts full with 2 seats, so the first choice is the swap: 2 to 4, then 4 to 8.
    const startCap = 2;
    const riders = rng.int(Math.max(5, size - 2), Math.min(7, size));
    const picked = rng.shuffle(RIDERS).slice(0, riders);
    return {
      cap: startCap,
      seats: picked.slice(0, startCap),
      curb: picked.slice(startCap),
      next: null,
      copies: 0,
      copiesTotal: 0,
      swaps: [],
      startCap,
      riders,
      finished: false,
    };
  },

  play(s, m) {
    if (s.finished) return bad('Everyone is aboard.');
    const count = aboard(s);

    if (m.k === 'board') {
      const who = s.curb[0];
      if (s.next) {
        const left = s.seats.filter(Boolean).length;
        return bad(
          `Not yet: ${plural(left, 'rider is', 'riders are')} still on the old bus. ${who.name} has to wait until everyone has moved to the ${s.next.cap}-seat bus, or the old bus drives off with a seat ${who.name} can't keep.`,
        );
      }
      if (count === s.cap) {
        return bad(`The bus is full: all ${plural(s.cap, 'seat is', 'seats are')} taken. Swap to a bigger bus before ${who.name} can board.`);
      }
      const seats = [...s.seats];
      seats[count] = who;
      const curb = s.curb.slice(1);
      if (curb.length === 0) return { ok: true, done: true, state: { ...s, seats, curb, finished: true } };
      return { ok: true, done: false, state: { ...s, seats, curb } };
    }

    if (m.k === 'grow') {
      if (s.next) return bad(`The ${s.next.cap}-seat bus is already here. Move the riders over to it.`);
      if (count < s.cap) {
        return bad(`The bus still has ${plural(s.cap - count, 'free seat', 'free seats')}. Board riders first, and swap only when every seat is taken.`);
      }
      if (m.cap === s.cap * 2) {
        return { ok: true, done: false, state: { ...s, next: { cap: m.cap, seats: Array.from({ length: m.cap }, () => null) }, copies: 0 } };
      }
      if (m.cap === s.cap + 1) {
        return bad(
          `A ${m.cap}-seat bus would be full again after one more rider, and everyone would have to move all over again. Double it: ${s.cap * 2} seats.`,
        );
      }
      return bad(`Double the seats: the ${s.cap}-seat bus swaps for a ${s.cap * 2}-seat bus.`);
    }

    // Moving a rider to the same seat number on the bigger bus: one copy.
    if (!s.next) {
      return bad(count < s.cap ? 'Riders stay in their seats. There is room on this bus, so board the next rider.' : 'There is no bigger bus to move to yet. Pick the next bus size first.');
    }
    const r = s.seats[m.seat];
    if (!Number.isInteger(m.seat) || m.seat < 0 || m.seat >= s.cap || !r) {
      return bad('That seat is empty. Tap a rider who is still on the old bus.');
    }
    const seats = [...s.seats];
    seats[m.seat] = null;
    const nextSeats = [...s.next.seats];
    nextSeats[m.seat] = r;
    const copies = s.copies + 1;
    const copiesTotal = s.copiesTotal + 1;
    if (seats.some(Boolean)) {
      return { ok: true, done: false, state: { ...s, seats, next: { ...s.next, seats: nextSeats }, copies, copiesTotal } };
    }
    // Everyone has moved: the old bus drives off and the bigger one takes over.
    return {
      ok: true,
      done: false,
      state: {
        ...s,
        cap: s.next.cap,
        seats: nextSeats,
        next: null,
        copies,
        copiesTotal,
        swaps: [...s.swaps, { from: s.cap, to: s.next.cap, copies }],
      },
    };
  },

  hint(s) {
    if (s.next) return { k: 'move', seat: s.seats.findIndex(Boolean) };
    if (isFull(s)) return { k: 'grow', cap: s.cap * 2 };
    return { k: 'board' };
  },

  instruction(s) {
    if (s.finished) return 'Everyone is aboard!';
    if (s.next) return `Move the riders to the ${s.next.cap}-seat bus, one at a time.`;
    return `${s.curb[0].name} is waiting. Seats taken: ${aboard(s)} of ${s.cap}.`;
  },
};
