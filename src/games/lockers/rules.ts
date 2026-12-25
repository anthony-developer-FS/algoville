import type { GameRules, Verdict } from '../../game/types';

/**
 * Locker Hall: the player runs binary search by hand. Locker numbers are hidden until peeked.
 * Each turn: tap the middle locker of what's left, it opens, then say go left, go right or found it.
 * A round is two searches in the same hall. Mistakes (spec §8): not the middle, or the wrong half.
 */
export type LockerState = {
  /** Sorted, distinct locker numbers. */
  values: number[];
  /** The numbers to find, one search each. */
  targets: number[];
  /** Which search we're on. */
  k: number;
  lo: number;
  hi: number;
  /** The locker peeked this turn, waiting for a decision. */
  open: number | null;
  /** Every locker peeked in this search (they stay open). */
  peeked: number[];
  /** Peeks used in each finished search. */
  peeksPer: number[];
  finished: boolean;
};

export type LockerMove = { kind: 'peek'; i: number } | { kind: 'left' } | { kind: 'right' } | { kind: 'found' };

/** The middle of lo..hi. An even-sized range has two middles, and either one counts. */
export function middles(lo: number, hi: number): number[] {
  const a = Math.floor((lo + hi) / 2);
  const b = Math.ceil((lo + hi) / 2);
  return a === b ? [a] : [a, b];
}

/** Locker positions are shown to the player counting from 1. */
const pos = (i: number) => i + 1;

const bad = (why: string): Verdict<LockerState> => ({ ok: false, why });

export const lockerRules: GameRules<LockerState, LockerMove> = {
  newRound(rng, size) {
    const pool = rng.shuffle(Array.from({ length: 98 }, (_, i) => i + 2));
    const values = pool.slice(0, size).sort((a, b) => a - b);
    // Two different targets, never the very first middle, so every search needs a real decision.
    const firstMid = Math.floor((size - 1) / 2);
    const choices = values.filter((_, i) => i !== firstMid);
    const [t1, t2] = rng.shuffle(choices);
    return { values, targets: [t1, t2], k: 0, lo: 0, hi: size - 1, open: null, peeked: [], peeksPer: [], finished: false };
  },

  play(s, m) {
    if (s.finished) return bad('This round is over.');
    const target = s.targets[s.k];

    if (s.open === null) {
      if (m.kind !== 'peek') return bad('Peek first: tap the middle locker so you have a clue.');
      const i = m.i;
      if (i < s.lo || i > s.hi) {
        return bad(`Locker ${pos(i)} is already ruled out. Only lockers ${pos(s.lo)} to ${pos(s.hi)} could still hold ${target}.`);
      }
      const mid = middles(s.lo, s.hi);
      if (!mid.includes(i)) {
        const which = mid.length === 1 ? `locker ${pos(mid[0])}` : `locker ${pos(mid[0])} or ${pos(mid[1])}`;
        return bad(`That's not the middle. Lockers ${pos(s.lo)} to ${pos(s.hi)} are left, so the middle is ${which}. Peeking in the middle is what throws away half.`);
      }
      return { ok: true, done: false, state: { ...s, open: i, peeked: [...s.peeked, i] } };
    }

    const v = s.values[s.open];
    if (m.kind === 'peek') return bad(`Locker ${pos(s.open)} is open and shows ${v}. Use that clue first: left, right, or found it?`);
    if (v === target) {
      if (m.kind !== 'found') return bad(`Look again: locker ${pos(s.open)} shows ${v}. That's the number you're after!`);
      const peeksPer = [...s.peeksPer, s.peeked.length];
      if (s.k + 1 === s.targets.length) {
        return { ok: true, done: true, state: { ...s, peeksPer, finished: true } };
      }
      return {
        ok: true,
        done: false,
        state: { ...s, k: s.k + 1, lo: 0, hi: s.values.length - 1, open: null, peeked: [], peeksPer },
      };
    }
    if (m.kind === 'found') return bad(`Locker ${pos(s.open)} shows ${v}, not ${target}. Keep looking.`);
    const want = v < target ? 'right' : 'left';
    if (m.kind !== want) {
      return v < target
        ? bad(`${v} is smaller than ${target}. The numbers grow to the right, so ${target} can only be on the right.`)
        : bad(`${v} is bigger than ${target}. The numbers grow to the right, so ${target} can only be on the left.`);
    }
    const lo = want === 'right' ? s.open + 1 : s.lo;
    const hi = want === 'left' ? s.open - 1 : s.hi;
    return { ok: true, done: false, state: { ...s, lo, hi, open: null } };
  },

  hint(s) {
    if (s.open === null) return { kind: 'peek', i: middles(s.lo, s.hi)[0] };
    const v = s.values[s.open];
    const target = s.targets[s.k];
    return v === target ? { kind: 'found' } : v < target ? { kind: 'right' } : { kind: 'left' };
  },

  instruction(s) {
    if (s.finished) return 'Both found!';
    const target = s.targets[s.k];
    if (s.open === null) return `Find ${target}. Tap the middle locker of the ones left.`;
    return `Locker ${pos(s.open)} shows ${s.values[s.open]}. Where is ${target}?`;
  },
};
