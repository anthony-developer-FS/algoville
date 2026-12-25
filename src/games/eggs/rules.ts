import type { GameRules, Verdict } from '../../game/types';

/**
 * Egg Market: the player fills orders from an egg carton, which is an array.
 * "The egg in slot 3" is one tap: reach straight into the slot (instant access, O(1)).
 * "Squeeze a new egg into slot 2" means sliding every egg from slot 2 on one slot right,
 * starting from the end, before the new egg goes in (O(n)).
 * Mistakes (spec §8): the wrong index, or sliding in an order that would crush an egg.
 * A round is three orders: grab, squeeze in, grab again (an egg that moved, so its slot changed).
 */
export type Egg = { id: string; name: string; color: string; speckled?: boolean };

export type EggOrder = { kind: 'get'; slot: number } | { kind: 'insert'; slot: number; egg: Egg };

export type EggState = {
  /** The carton, slot 0 first. null is an empty slot. */
  slots: (Egg | null)[];
  orders: EggOrder[];
  /** Which order we're on. */
  k: number;
  /** While squeezing in: the empty slot the next egg slides into. */
  hole: number | null;
  /** Slides made in the current squeeze. */
  slides: number;
  /** The egg handed over for each finished "get" order. */
  served: Egg[];
  /** Slides each finished squeeze took. */
  slidesPer: number[];
  finished: boolean;
};

/** The player taps a slot by its index. */
export type EggMove = number;

/** Every egg has its own first letter, drawn on the egg, so color is never the only way to tell them apart. */
export const EGGS: Egg[] = [
  { id: 'brown', name: 'Brown', color: '#C98A4B' },
  { id: 'white', name: 'White', color: '#FFFFFF' },
  { id: 'aqua', name: 'Aqua', color: '#A6E1F5' },
  { id: 'gold', name: 'Gold', color: '#FFC233' },
  { id: 'mint', name: 'Mint', color: '#C9F0DC' },
  { id: 'pink', name: 'Pink', color: '#FFB8C6' },
  { id: 'dotty', name: 'Dotty', color: '#F3E2C7', speckled: true },
  { id: 'cream', name: 'Cream', color: '#FFF1C2' },
  { id: 'lilac', name: 'Lilac', color: '#D9C9F0' },
];

const bad = (why: string): Verdict<EggState> => ({ ok: false, why });

const ORD = ['first', 'second', 'third', 'fourth', 'fifth', 'sixth', 'seventh', 'eighth', 'ninth', 'tenth'];
/** "the third slot" for index 2. */
export const nth = (i: number) => ORD[i] ?? `number ${i + 1}`;

/** The first empty slot: where the last egg will slide to. */
const firstEmpty = (slots: (Egg | null)[]) => slots.indexOf(null);

/** Moves on to the next order, setting up the squeeze if that is what comes next. */
function advance(s: EggState, patch: Partial<EggState>): Verdict<EggState> {
  const next = { ...s, ...patch };
  const k = s.k + 1;
  if (k === s.orders.length) return { ok: true, done: true, state: { ...next, k: s.k, hole: null, finished: true } };
  const o = s.orders[k];
  return { ok: true, done: false, state: { ...next, k, hole: o.kind === 'insert' ? firstEmpty(next.slots) : null, slides: 0 } };
}

export const eggRules: GameRules<EggState, EggMove> = {
  newRound(rng, size) {
    // Leave room for one more egg, and make the squeeze move at least two eggs.
    const count = rng.int(Math.max(3, size - 4), size - 2);
    const picked = rng.shuffle(EGGS).slice(0, count + 1);
    const newEgg = picked[count];
    const slots: (Egg | null)[] = Array.from({ length: size }, (_, i) => (i < count ? picked[i] : null));
    const get1 = rng.int(1, count - 1);
    const at = rng.int(0, count - 2);
    // After the squeeze, ask for an egg that slid, so its slot number changed.
    const get2 = rng.int(at + 1, count);
    const orders: EggOrder[] = [
      { kind: 'get', slot: get1 },
      { kind: 'insert', slot: at, egg: newEgg },
      { kind: 'get', slot: get2 },
    ];
    return { slots, orders, k: 0, hole: null, slides: 0, served: [], slidesPer: [], finished: false };
  },

  play(s, i) {
    if (s.finished) return bad('Every order is filled.');
    if (!Number.isInteger(i) || i < 0 || i >= s.slots.length) return bad('Tap one of the slots in the carton.');
    const o = s.orders[s.k];
    const egg = s.slots[i];

    if (o.kind === 'get') {
      if (i !== o.slot) {
        if (i === o.slot - 1) {
          return bad(`That's slot ${i}. Slots count from 0, so slot ${o.slot} is the ${nth(o.slot)} slot from the left, one further along.`);
        }
        if (!egg) return bad(`Slot ${i} is empty. The order says slot ${o.slot}: read the numbers under the carton.`);
        return bad(`That's slot ${i}, the ${egg.name} egg. The order says slot ${o.slot}: read the numbers under the carton.`);
      }
      if (!egg) return bad(`Slot ${i} is empty.`);
      return advance(s, { served: [...s.served, egg] });
    }

    // Squeezing in: slide eggs right from the end until the slot is open, then place the egg.
    const hole = s.hole ?? firstEmpty(s.slots);
    if (hole > o.slot) {
      const last = hole - 1;
      if (i === last) {
        const slots = [...s.slots];
        slots[hole] = slots[last];
        slots[last] = null;
        return { ok: true, done: false, state: { ...s, slots, hole: last, slides: s.slides + 1 } };
      }
      if (i < o.slot) {
        return bad(`The ${egg!.name} egg in slot ${i} is left of slot ${o.slot}, so it stays put. Only the eggs from slot ${o.slot} on have to move.`);
      }
      if (i < last) {
        const blocker = s.slots[i + 1]!;
        return bad(
          `Sliding the ${egg!.name} egg right now would crush the ${blocker.name} egg in slot ${i + 1}. Start from the end: slide the ${s.slots[last]!.name} egg in slot ${last} into the empty slot first.`,
        );
      }
      return bad(`Slot ${i} is empty. Tap the egg in slot ${last} to slide it into the empty slot next to it.`);
    }
    if (i !== o.slot) {
      return bad(`Slot ${o.slot} is open now. Put the ${o.egg.name} egg there, not in slot ${i}.`);
    }
    const slots = [...s.slots];
    slots[o.slot] = o.egg;
    return advance(s, { slots, slidesPer: [...s.slidesPer, s.slides] });
  },

  hint(s) {
    const o = s.orders[s.k];
    if (o.kind === 'get') return o.slot;
    const hole = s.hole ?? firstEmpty(s.slots);
    return hole > o.slot ? hole - 1 : o.slot;
  },

  instruction(s) {
    if (s.finished) return 'Every order filled!';
    const o = s.orders[s.k];
    if (o.kind === 'get') return `Order: the egg in slot ${o.slot}. Tap it.`;
    const hole = s.hole ?? firstEmpty(s.slots);
    if (hole > o.slot) return `Squeeze the ${o.egg.name} egg into slot ${o.slot}. Slide eggs right to make room, one at a time.`;
    return `Slot ${o.slot} is open. Tap it to place the ${o.egg.name} egg.`;
  },
};
