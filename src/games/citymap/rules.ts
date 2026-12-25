import type { Rng } from '../../game/rng';
import type { GameRules, Verdict } from '../../game/types';

/**
 * City Map: the player runs breadth-first search by hand, one ripple at a time.
 * Home is ripple 0. Each turn the player taps every place one road from the ripple just finished,
 * then presses "Ripple out". Mistakes (spec §8): tapping a place two or more roads out, tapping a
 * place that was already reached, or rippling out while a new neighbor is still missing.
 */

export type Place = { name: string; icon: string };

export const PLACES: Place[] = [
  { name: 'Park', icon: '🌳' },
  { name: 'School', icon: '🏫' },
  { name: 'Bakery', icon: '🥐' },
  { name: 'Library', icon: '📚' },
  { name: 'Pond', icon: '🦆' },
  { name: 'Clinic', icon: '🏥' },
  { name: 'Field', icon: '⚽' },
  { name: 'Zoo', icon: '🦒' },
  { name: 'Market', icon: '🍎' },
  { name: 'Pool', icon: '🏊' },
  { name: 'Firehouse', icon: '🚒' },
  { name: 'Museum', icon: '🏛️' },
];

export const HOME: Place = { name: 'Home', icon: '🏠' };

/** The map is a 4 × 3 grid of lots. Home sits on the left middle lot. */
export const COLS = 4;
export const ROWS = 3;
const HOME_SLOT = 1 * COLS + 0;

export type CityNode = Place & {
  /** Position on the board, 0..1 each way. */
  x: number;
  y: number;
};

export type CityState = {
  /** Node 0 is Home. */
  nodes: CityNode[];
  roads: [number, number][];
  /** Roads from Home, the answer key. Never shown until a place is reached. */
  dist: number[];
  /** The ripple just finished. The player is tapping ripple `ring + 1`. */
  ring: number;
  /** Places reached so far, in the order they joined the line (Home first). */
  order: number[];
  /** Places tapped for the next ripple, in tap order (the back of the line). */
  tapped: number[];
  /** The place BFS first reached each place from. -1 for Home and places not reached yet. */
  from: number[];
  /** A place in the deepest ripple, for the "fewest roads" trace at the end. */
  goal: number;
  finished: boolean;
};

export type CityMove = { kind: 'tap'; i: number } | { kind: 'done' };

const bad = (why: string): Verdict<CityState> => ({ ok: false, why });

/** Neighbors of node i. */
export function near(roads: [number, number][], i: number): number[] {
  return roads.flatMap(([a, b]) => (a === i ? [b] : b === i ? [a] : []));
}

/** Roads from Home to every node, by BFS. Unreachable nodes get Infinity. */
export function distances(count: number, roads: [number, number][]): number[] {
  const dist = Array(count).fill(Infinity);
  dist[0] = 0;
  const queue = [0];
  while (queue.length) {
    const at = queue.shift()!;
    for (const n of near(roads, at)) {
      if (dist[n] === Infinity) {
        dist[n] = dist[at] + 1;
        queue.push(n);
      }
    }
  }
  return dist;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const slotXY = (s: number) => ({ c: s % COLS, r: Math.floor(s / COLS) });
const slotOf = (c: number, r: number) => r * COLS + c;

/**
 * Roads a lot may have: to the lot on its right, below it, and one diagonal per grid cell.
 * Only one diagonal per cell, so no two roads ever cross.
 */
function candidateRoads(rng: Rng): [number, number][] {
  const out: [number, number][] = [];
  for (let r = 0; r < ROWS; r++) {
    for (let c = 0; c < COLS; c++) {
      if (c + 1 < COLS) out.push([slotOf(c, r), slotOf(c + 1, r)]);
      if (r + 1 < ROWS) out.push([slotOf(c, r), slotOf(c, r + 1)]);
      if (c + 1 < COLS && r + 1 < ROWS) {
        out.push(rng.next() < 0.5 ? [slotOf(c, r), slotOf(c + 1, r + 1)] : [slotOf(c + 1, r), slotOf(c, r + 1)]);
      }
    }
  }
  return out;
}

const same = (a: [number, number], b: [number, number]) => (a[0] === b[0] && a[1] === b[1]) || (a[0] === b[1] && a[1] === b[0]);

/** Rounds are generated so every rule matters: at least 3 ripples, a ripple with 2+ places, and a shortcut road. */
export function validTown(dist: number[]): boolean {
  const places = dist.slice(1);
  if (places.some((d) => !Number.isFinite(d))) return false;
  const deepest = Math.max(...places);
  if (deepest < 3) return false;
  const counts = Array.from({ length: deepest + 1 }, (_, d) => places.filter((x) => x === d).length);
  return counts.slice(1).some((n) => n >= 2);
}

export const cityRules: GameRules<CityState, CityMove> = {
  newRound(rng, size) {
    for (;;) {
      const cand = candidateRoads(rng);
      // Grow a random tree of lots out from Home.
      const lots = [HOME_SLOT];
      const tree: [number, number][] = [];
      while (lots.length < size + 1) {
        const edge = rng.pick(cand.filter(([a, b]) => lots.includes(a) !== lots.includes(b)));
        tree.push(edge);
        lots.push(lots.includes(edge[0]) ? edge[1] : edge[0]);
      }
      // One or two shortcut roads, so some places can be reached two ways.
      const extras = rng.shuffle(cand.filter((e) => lots.includes(e[0]) && lots.includes(e[1]) && !tree.some((t) => same(t, e))));
      const slotRoads = [...tree, ...extras.slice(0, rng.int(1, 2))];
      if (slotRoads.length === tree.length) continue;

      const roads = slotRoads.map(([a, b]) => [lots.indexOf(a), lots.indexOf(b)] as [number, number]);
      const dist = distances(lots.length, roads);
      if (!validTown(dist)) continue;

      const names = rng.shuffle(PLACES).slice(0, size);
      const nodes: CityNode[] = lots.map((s, k) => {
        const { c, r } = slotXY(s);
        const jx = k === 0 ? 0 : (rng.next() - 0.5) * 0.12;
        const jy = k === 0 ? 0 : (rng.next() - 0.5) * 0.16;
        return { ...(k === 0 ? HOME : names[k - 1]), x: clamp01(c / (COLS - 1) + jx), y: clamp01(r / (ROWS - 1) + jy) };
      });
      const deepest = Math.max(...dist);
      const goal = rng.pick(dist.map((d, i) => (d === deepest ? i : -1)).filter((i) => i > 0));
      return { nodes, roads, dist, ring: 0, order: [0], tapped: [], from: nodes.map(() => -1), goal, finished: false };
    }
  },

  play(s, m) {
    if (s.finished) return bad('This round is over.');
    const name = (i: number) => s.nodes[i].name;
    const front = s.order.filter((i) => s.dist[i] === s.ring);
    const fromWhere = s.ring === 0 ? 'Home' : `a ripple ${s.ring} place (${front.map(name).join(', ')})`;

    if (m.kind === 'tap') {
      const i = m.i;
      if (i === 0) return bad('Home is where the ripples start. BFS never visits a place twice.');
      if (s.order.includes(i)) {
        return bad(`${name(i)} was already reached in ripple ${s.dist[i]}. BFS never visits a place twice, so it stays out of the line.`);
      }
      if (s.tapped.includes(i)) return { ok: true, done: false, state: s };
      if (s.dist[i] !== s.ring + 1) {
        return bad(`${name(i)} has no road to ${fromWhere}, so it is more than one ripple away. Finish ripple ${s.ring + 1} first.`);
      }
      // The place it is first reached from: the earliest place in the line with a road to it.
      const parent = s.order.find((p) => s.dist[p] === s.ring && near(s.roads, p).includes(i))!;
      const from = [...s.from];
      from[i] = parent;
      return { ok: true, done: false, state: { ...s, tapped: [...s.tapped, i], from } };
    }

    const missing = s.dist.map((d, i) => (d === s.ring + 1 && !s.tapped.includes(i) ? i : -1)).filter((i) => i > 0);
    if (missing.length) {
      const miss = missing[0];
      const by = front.find((p) => near(s.roads, p).includes(miss))!;
      return bad(`Not yet: ${name(miss)} has a road to ${name(by)} and hasn't joined the line. Every new neighbor belongs in ripple ${s.ring + 1}.`);
    }
    const order = [...s.order, ...s.tapped];
    const finished = order.length === s.nodes.length;
    return { ok: true, done: finished, state: { ...s, order, tapped: [], ring: s.ring + 1, finished } };
  },

  hint(s) {
    const next = s.dist.findIndex((d, i) => i > 0 && d === s.ring + 1 && !s.tapped.includes(i));
    return next > 0 ? { kind: 'tap', i: next } : { kind: 'done' };
  },

  instruction(s) {
    if (s.finished) return 'Every place is reached!';
    if (s.ring === 0) return 'Ripple 1: tap every place one road from Home. Then press Ripple out.';
    const front = s.order.filter((i) => s.dist[i] === s.ring).map((i) => s.nodes[i].name);
    return `Ripple ${s.ring + 1}: tap every new place one road from ${front.join(', ')}. Then press Ripple out.`;
  },
};

/** Home to the goal along the roads BFS first used. */
export function trail(s: CityState, to = s.goal): number[] {
  const path = [to];
  while (path[0] !== 0 && s.from[path[0]] >= 0) path.unshift(s.from[path[0]]);
  return path;
}
