import type { Rng } from '../../game/rng';
import { makePickRules, type PickQ } from '../pick/rules';
import { EGGS } from './rules';

const names = EGGS.map((e) => e.name);
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** A carton: `count` eggs in slots 0 up, then `free` empty slots. Kept to 7 slots or fewer so it fits one row on a phone. */
function carton(rng: Rng, count: number, free: number): string[] {
  return [...rng.shuffle(names).slice(0, count), ...Array.from({ length: free }, () => '')];
}

// ---------- Slot Spotter: read eggs[i], or find which slot an egg is in ----------

/** "What is eggs[i]?" The off-by-one neighbour is always one of the wrong answers. */
export function readQuestion(rng: Rng): PickQ {
  const count = rng.int(5, 6);
  const items = carton(rng, count, 0);
  const i = rng.int(1, count - 2);
  const others = rng.shuffle(items.filter((_, k) => k !== i && k !== i - 1)).slice(0, 1);
  const options = rng.shuffle([items[i], items[i - 1], ...others]).map((x) => ({ id: x, label: x }));
  return {
    prompt: `What is eggs[${i}]?`,
    tiles: { items, dir: 'slots' },
    options,
    answer: items[i],
    why: `Slots count from 0, so eggs[${i}] is the egg above the number ${i}: ${items[i]}. ${items[i - 1]} is in slot ${i - 1}.`,
    right: `Yes, ${items[i]}. Slot ${i} is the ${['first', 'second', 'third', 'fourth', 'fifth', 'sixth'][i]} slot, because counting starts at 0.`,
  };
}

/** "Which slot holds the X egg?" */
export function findQuestion(rng: Rng): PickQ {
  const count = rng.int(5, 6);
  const items = carton(rng, count, 0);
  const i = rng.int(1, count - 1);
  const wrong = rng.shuffle([i - 1, i + 1, count].filter((v, k, a) => v !== i && a.indexOf(v) === k)).slice(0, 2);
  const options = rng.shuffle([i, ...wrong]).map((v) => ({ id: String(v), label: `eggs[${v}]` }));
  return {
    prompt: `Where is the ${items[i]} egg?`,
    tiles: { items, dir: 'slots' },
    options,
    answer: String(i),
    why: `The ${items[i]} egg sits above the number ${i}, so it is eggs[${i}]. Counting starts at 0, not 1.`,
    right: `Yes, eggs[${i}].`,
  };
}

/** "The carton has n slots. What is the last slot's number?" */
export function lastSlotQuestion(rng: Rng): PickQ {
  const n = rng.pick([6, 10, 12, 30, 100]);
  return {
    prompt: `A carton has ${n} slots. What number is on the last slot?`,
    big: `${n} slots`,
    options: rng.shuffle([n - 1, n, n + 1]).map((v) => ({ id: String(v), label: String(v) })),
    answer: String(n - 1),
    why: `The slots are numbered 0 to ${n - 1}. Starting at 0 uses up one number, so the last slot is ${n} − 1 = ${n - 1}.`,
    right: `Yes, ${n - 1}. Slots 0 to ${n - 1} make ${n} slots.`,
  };
}

export const spotRules = makePickRules((rng, size) => {
  const makers = [readQuestion, findQuestion, readQuestion, lastSlotQuestion, findQuestion];
  return rng.shuffle(makers.slice(0, size).map((m) => m(rng)));
});

// ---------- Slide Counter: how many eggs move? ----------

/** Squeeze a new egg into slot `at` of a carton holding `count` eggs: every egg from `at` on slides right. */
export function squeezeSlides(count: number, at: number): number {
  return count - at;
}

/** Take the egg out of slot `at`: every egg after it slides left to close the gap. */
export function removeSlides(count: number, at: number): number {
  return count - 1 - at;
}

function choices(rng: Rng, answer: number, count: number): { id: string; label: string }[] {
  const pool = [answer, answer + 1, answer - 1, count, 1, 0].filter((v, k, a) => v >= 0 && a.indexOf(v) === k);
  const picks = [answer, ...rng.shuffle(pool.filter((v) => v !== answer)).slice(0, 2)];
  return rng.shuffle(picks).map((v) => ({ id: String(v), label: String(v) }));
}

export function squeezeQuestion(rng: Rng): PickQ {
  const count = rng.int(4, 5);
  const items = carton(rng, count, 2);
  const at = rng.int(0, count);
  const n = squeezeSlides(count, at);
  const end = at === count;
  return {
    prompt: `Squeeze a new egg into slot ${at}. How many eggs slide right?`,
    tiles: { items, dir: 'slots' },
    options: choices(rng, n, count),
    answer: String(n),
    why: end
      ? `Slot ${at} is the first empty slot, right after the last egg. Nothing is in the way, so no eggs slide: 0.`
      : `Every egg from slot ${at} to slot ${count - 1} must slide one slot right to open slot ${at}. That is ${plural(n, 'egg', 'eggs')}.`,
    right: end ? 'Yes, 0. Adding at the end is instant.' : `Yes, ${n}: the eggs in slots ${at} to ${count - 1}.`,
  };
}

export function removeQuestion(rng: Rng): PickQ {
  const count = rng.int(4, 5);
  const items = carton(rng, count, 1);
  const at = rng.int(0, count - 1);
  const n = removeSlides(count, at);
  return {
    prompt: `Take out the ${items[at]} egg from slot ${at}, with no gap left behind. How many eggs slide left?`,
    tiles: { items, dir: 'slots' },
    options: choices(rng, n, count),
    answer: String(n),
    why:
      n === 0
        ? `The ${items[at]} egg is the last one, so nothing comes after it: 0 slides.`
        : `Every egg after slot ${at} slides one slot left to close the gap. Slots ${at + 1} to ${count - 1}: ${plural(n, 'egg', 'eggs')}.`,
    right: n === 0 ? 'Yes, 0. Taking from the end is instant.' : `Yes, ${n}. The eggs after slot ${at} each slide left once.`,
  };
}

/** The big-carton version: front versus back of a carton with many eggs. */
export function bigCartonQuestion(rng: Rng): PickQ {
  const n = rng.pick([100, 1000, 5000]);
  const front = rng.next() < 0.5;
  const fmt = (v: number) => v.toLocaleString('en-US');
  const answer = front ? n : 0;
  return {
    prompt: `A carton holds ${fmt(n)} eggs and has one empty slot at the end. Squeeze a new egg in at the ${front ? 'very front, slot 0' : 'end'}. How many slides?`,
    big: `${fmt(n)} eggs`,
    options: rng.shuffle([0, 1, n]).map((v) => ({ id: String(v), label: fmt(v) })),
    answer: String(answer),
    why: front
      ? `Slot 0 is taken, and so is every slot after it. All ${fmt(n)} eggs slide right one by one: that is why squeezing in at the front is O(n).`
      : 'The empty slot is right there at the end. Nothing moves: adding at the end is O(1).',
    right: front ? `Yes, all ${fmt(n)}. The front is the slowest place to squeeze in.` : 'Yes, 0. The end is the fast place to add.',
  };
}

export const slideRules = makePickRules((rng, size) => {
  const makers = [squeezeQuestion, removeQuestion, squeezeQuestion, bigCartonQuestion, removeQuestion];
  return rng.shuffle(makers.slice(0, size).map((m) => m(rng)));
});
