import type { Rng } from '../../game/rng';
import { makePickRules, type PickQ } from '../pick/rules';

/** One bubble sort pass, left to right. Returns the new line and each swap made. */
export function onePass(line: number[]) {
  const a = [...line];
  const swaps: [number, number][] = [];
  for (let j = 0; j + 1 < a.length; j++) {
    if (a[j] > a[j + 1]) {
      swaps.push([a[j], a[j + 1]]);
      [a[j], a[j + 1]] = [a[j + 1], a[j]];
    }
  }
  return { line: a, swaps };
}

const show = (a: number[]) => a.join('  ');

/** A jumbled line of distinct heights that one pass does not finish sorting. */
export function jumble(rng: Rng, n: number): number[] {
  for (;;) {
    const a = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, n);
    const after = onePass(a).line;
    if (after.some((v, i) => i > 0 && after[i - 1] > v)) return a;
  }
}

// ---------- After One Pass: which line comes out of one pass? ----------

export function passQuestion(rng: Rng): PickQ {
  const start = jumble(rng, 5);
  const right = onePass(start).line;
  const sorted = [...start].sort((x, y) => x - y);
  // Common slips: sorting everything at once, only making the first swap, or bubbling the shortest forward.
  const firstSwapOnly = (() => {
    const a = [...start];
    const j = a.findIndex((v, i) => i + 1 < a.length && v > a[i + 1]);
    if (j >= 0) [a[j], a[j + 1]] = [a[j + 1], a[j]];
    return a;
  })();
  const shortestForward = (() => {
    const a = [...start];
    for (let j = a.length - 1; j > 0; j--) if (a[j - 1] > a[j]) [a[j - 1], a[j]] = [a[j], a[j - 1]];
    return a;
  })();
  const pool = [right, sorted, firstSwapOnly, shortestForward, start].map(show).filter((v, i, a) => a.indexOf(v) === i);
  const options = rng.shuffle(pool.slice(0, 4)).map((v) => ({ id: v, label: v }));
  const tallest = Math.max(...start);
  return {
    prompt: 'One pass, left to right. What does the line look like after it?',
    tiles: { items: start.map(String), dir: 'line' },
    options,
    answer: show(right),
    why: `Walk the pairs left to right and swap whenever the left one is taller. ${tallest} rides all the way to the back: ${show(right)}.`,
    right: `Yes: ${show(right)}. The tallest, ${tallest}, bubbled to the back in one pass.`,
  };
}

export const passRules = makePickRules((rng, size) => Array.from({ length: size }, () => passQuestion(rng)));

// ---------- Swap Counter: how many swaps does the first pass make? ----------

export function swapQuestion(rng: Rng, n: number): PickQ {
  const start = rng.shuffle([1, 2, 3, 4, 5, 6, 7, 8, 9]).slice(0, n);
  const { swaps } = onePass(start);
  const count = swaps.length;
  const near = [count, count - 1, count + 1, count + 2, count - 2].filter((v) => v >= 0 && v <= n - 1);
  const options = near
    .slice(0, 4)
    .sort((x, y) => x - y)
    .map((v) => ({ id: String(v), label: `${v} swap${v === 1 ? '' : 's'}` }));
  const list = swaps.length ? `It swaps ${swaps.map(([x, y]) => `${x}↔${y}`).join(', ')}` : 'No pair is out of order, so nothing swaps';
  return {
    prompt: `How many swaps does the first pass make?`,
    tiles: { items: start.map(String), dir: 'line' },
    options,
    answer: String(count),
    why: `${list}. That's ${count}. Remember the tall one keeps moving: after a swap, compare it again with its new neighbor.`,
    right: `Yes, ${count}. ${list}.`,
  };
}

export const swapRules = makePickRules((rng, size) => Array.from({ length: size }, (_, k) => swapQuestion(rng, k < 2 ? 4 : 5)));
