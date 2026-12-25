import type { Rng } from '../../game/rng';
import type { GameRules, Verdict } from '../../game/types';
import { PLATES } from './practice';

/**
 * Pancake Diner: the player runs a stack by hand.
 * Plates come out of the kitchen in a fixed order. The ticket says the order customers want them.
 * Each turn: "stack it" (push the next plate onto the pile) or "serve top" (pop the top plate to
 * the next customer). Mistakes (spec §8): reaching under the top, or serving a flavor that isn't
 * the next one on the ticket. Burying the plate the next customer wants is a mistake too, because
 * the only way to serve it after that is to reach under.
 *
 * The ticket is always one a stack can make, so at every turn exactly one move is right.
 */
export type DinerState = {
  /** Plate flavors in the order they come out of the kitchen. */
  arrivals: string[];
  /** Index of the next plate still in the kitchen. */
  next: number;
  /** The pile, top first. */
  pile: string[];
  /** The order customers want their plates. */
  ticket: string[];
  /** How many tickets are served so far. */
  served: number;
  /** The tallest the pile got. */
  tallest: number;
  finished: boolean;
};

export type DinerMove = { kind: 'stack' } | { kind: 'serve' } | { kind: 'reach'; depth: number };

const label = (id: string) => PLATES.find((p) => p.id === id)?.label ?? id;
const nth = (k: number) => `customer ${k + 1}`;
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const bad = (why: string): Verdict<DinerState> => ({ ok: false, why });

type Op = 'push' | 'pop';

/** Runs push/pop on the arrivals and returns the serving order and the tallest pile. */
export function simulate(arrivals: string[], ops: Op[]) {
  const pile: string[] = [];
  const out: string[] = [];
  let next = 0;
  let tallest = 0;
  for (const op of ops) {
    if (op === 'push') {
      pile.unshift(arrivals[next++]);
      tallest = Math.max(tallest, pile.length);
    } else out.push(pile.shift()!);
  }
  return { out, tallest };
}

/**
 * A random push/pop order that is worth playing: the pile reaches at least 3 plates, and some
 * plates are served before the last one arrives (so it is never just "stack all, then serve all").
 */
export function randomOps(rng: Rng, n: number): Op[] {
  for (let tries = 0; tries < 500; tries++) {
    const ops: Op[] = [];
    let height = 0;
    let pushed = 0;
    while (ops.length < 2 * n) {
      const canPush = pushed < n;
      if (canPush && (height === 0 || rng.next() < 0.58)) {
        ops.push('push');
        pushed++;
        height++;
      } else {
        ops.push('pop');
        height--;
      }
    }
    let h = 0;
    let tallest = 0;
    for (const o of ops) {
      h += o === 'push' ? 1 : -1;
      tallest = Math.max(tallest, h);
    }
    const firstPop = ops.indexOf('pop');
    const lastPush = ops.lastIndexOf('push');
    if (tallest >= Math.min(3, n) && firstPop < lastPush) return ops;
  }
  // Fallback that always qualifies: push 2, pop 1, then push the rest and serve them.
  return ['push', 'push', 'pop', ...Array<Op>(n - 2).fill('push'), ...Array<Op>(n - 1).fill('pop')];
}

export function newDinerRound(rng: Rng, size: number): DinerState {
  const n = Math.max(3, Math.min(size, PLATES.length));
  const arrivals = rng.shuffle(PLATES.map((p) => p.id)).slice(0, n);
  const { out } = simulate(arrivals, randomOps(rng, n));
  return { arrivals, next: 0, pile: [], ticket: out, served: 0, tallest: 0, finished: false };
}

export const dinerRules: GameRules<DinerState, DinerMove> = {
  newRound: newDinerRound,

  play(s, m) {
    if (s.finished) return bad('Every customer is served. This round is over.');
    const want = s.ticket[s.served];
    const top = s.pile[0];

    if (m.kind === 'reach' && m.depth > 0) {
      const id = s.pile[m.depth];
      return bad(`${label(id)} is under ${plural(m.depth, 'plate', 'plates')}. In a stack you can only take the top plate. That's the whole rule.`);
    }

    if (m.kind === 'stack') {
      if (s.next >= s.arrivals.length) return bad('The kitchen is empty: every plate is out. Serve from the top of the pile.');
      if (top === want) {
        return bad(`${label(top)} on top is exactly what ${nth(s.served)} ordered. Stack another plate on it and it's buried: you'd have to reach under to serve it.`);
      }
      const pile = [s.arrivals[s.next], ...s.pile];
      return { ok: true, done: false, state: { ...s, pile, next: s.next + 1, tallest: Math.max(s.tallest, pile.length) } };
    }

    // serve, or a tap on the top plate
    if (!top) return bad(`The pile is empty, so there is nothing to serve. Stack the next plate first.`);
    if (top !== want) {
      const waiting = s.arrivals.indexOf(want) >= s.next;
      return bad(
        `Customer ${s.served + 1} ordered ${label(want)}, not ${label(top)}. ${label(top)} is for a later customer, so it waits on the pile.` +
          (waiting ? ` ${label(want)} is still in the kitchen: stack plates until it comes out.` : ''),
      );
    }
    const served = s.served + 1;
    const done = served === s.ticket.length;
    return { ok: true, done, state: { ...s, pile: s.pile.slice(1), served, finished: done } };
  },

  hint(s) {
    return s.pile[0] !== undefined && s.pile[0] === s.ticket[s.served] ? { kind: 'serve' } : { kind: 'stack' };
  },

  instruction(s) {
    if (s.finished) return 'Every customer served!';
    const want = label(s.ticket[s.served]);
    if (s.pile.length === 0) return `Next order: ${want}. The pile is empty.`;
    return `Next order: ${want}. Stack the next plate, or serve the top?`;
  },
};
