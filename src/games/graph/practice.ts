import type { Rng } from '../../game/rng';
import { makeOrderRules, type OrderPuzzle } from '../order/rules';
import { makePickRules, type PickQ } from '../pick/rules';

export const PLACES = [
  { id: 'park', label: '🌳 Park' },
  { id: 'school', label: '🏫 School' },
  { id: 'pond', label: '🦆 Pond' },
  { id: 'bakery', label: '🥐 Bakery' },
  { id: 'library', label: '📚 Library' },
  { id: 'clinic', label: '🏥 Clinic' },
  { id: 'field', label: '⚽ Field' },
  { id: 'zoo', label: '🦒 Zoo' },
];
const HOME = 'home';
const label = (id: string) => (id === HOME ? '🏠 Home' : PLACES.find((p) => p.id === id)!.label);
const word = (id: string) => label(id).split(' ')[1];

export type Town = { places: string[]; roads: [string, string][] };

/** BFS from Home: distance and the place each one was first reached from. */
export function ripple(town: Town) {
  const dist: Record<string, number> = { [HOME]: 0 };
  const from: Record<string, string> = {};
  const queue = [HOME];
  while (queue.length) {
    const at = queue.shift()!;
    for (const [a, b] of town.roads) {
      const next = a === at ? b : b === at ? a : null;
      if (next && dist[next] === undefined) {
        dist[next] = dist[at] + 1;
        from[next] = at;
        queue.push(next);
      }
    }
  }
  return { dist, from };
}

/** A small connected town: a random tree from Home plus one or two shortcut roads, at least 3 ripples deep. */
export function makeTown(rng: Rng, count: number): Town {
  for (;;) {
    const places = rng.shuffle(PLACES.map((p) => p.id)).slice(0, count);
    const all = [HOME, ...places];
    const roads: [string, string][] = [];
    places.forEach((p, k) => {
      // Link to one of the last few places so the town gets some depth.
      const lo = Math.max(0, k - 1);
      roads.push([all[rng.int(lo, k)], p]);
    });
    const extra = rng.int(1, 2);
    for (let i = 0; i < extra; i++) {
      const a = rng.pick(all);
      const b = rng.pick(all);
      if (a !== b && !roads.some(([x, y]) => (x === a && y === b) || (x === b && y === a))) roads.push([a, b]);
    }
    const { dist } = ripple({ places, roads });
    if (Math.max(...places.map((p) => dist[p])) >= 3) return { places, roads };
  }
}

/** The road map as one short line per place, Home first. */
export function roadLines(town: Town): string[] {
  const all = [HOME, ...town.places];
  return all
    .map((p) => {
      const near = town.roads.flatMap(([a, b]) => (a === p ? [b] : b === p ? [a] : []));
      return `${word(p)}: ${near.map(word).join(', ')}`;
    });
}

// ---------- Ripple Order: tap places nearest first ----------

export function ripplePuzzle(rng: Rng, count: number): OrderPuzzle {
  const town = makeTown(rng, count);
  const { dist } = ripple(town);
  const deepest = Math.max(...town.places.map((p) => dist[p]));
  const groups = Array.from({ length: deepest }, (_, d) => town.places.filter((p) => dist[p] === d + 1));
  return {
    prompt: 'Ripple out from Home: tap every place 1 road away, then 2, and so on.',
    note: roadLines(town),
    tiles: rng.shuffle(town.places).map((id) => ({ id, label: label(id) })),
    groups,
    why: (t, want) =>
      `${label(t)} is ${dist[t]} road${dist[t] === 1 ? '' : 's'} from Home, but ${want.map(label).join(' and ')} ${want.length === 1 ? 'is' : 'are'} only ${dist[want[0]]} away. BFS finishes a whole ripple before starting the next.`,
    right: `Yes! ${groups.map((g, d) => `Ripple ${d + 1}: ${g.map(word).join(', ')}`).join('. ')}.`,
  };
}

export const rippleRules = makeOrderRules((rng, size) => Array.from({ length: size }, (_, k) => ripplePuzzle(rng, k === 0 ? 4 : 5)));

// ---------- Fewest Roads: how many roads from Home on the shortest route? ----------

export function fewestQuestion(rng: Rng): PickQ {
  const town = makeTown(rng, 5);
  const { dist, from } = ripple(town);
  // Ask about a place 2 or more roads away: that's where the map has to be read carefully.
  const target = rng.pick(town.places.filter((p) => dist[p] >= 2));
  const path = [target];
  while (path[0] !== HOME) path.unshift(from[path[0]]);
  const d = dist[target];
  const route = path.map(word).join(' → ');
  return {
    prompt: `What is the fewest roads from Home to ${label(target)}?`,
    code: roadLines(town),
    options: [0, 1, 2, 3].map((k) => String(Math.max(1, d - 2) + k)).map((v) => ({ id: v, label: `${v} road${v === '1' ? '' : 's'}` })),
    answer: String(d),
    why: `The shortest route is ${route}: ${d} roads. BFS reaches ${word(target)} in ripple ${d}, and the first time BFS reaches a place is always the shortest way.`,
    right: `Yes, ${d}: ${route}.`,
  };
}

export const fewestRules = makePickRules((rng, size) => Array.from({ length: size }, () => fewestQuestion(rng)));
