import type { Rng } from '../../game/rng';
import { makePickRules, type PickQ } from '../pick/rules';

const fmt = (n: number) => n.toLocaleString('en-US');

// ---------- Guess My Number: the best next guess is the middle of what's left ----------

/**
 * A guess-my-number position: the number is between lo and hi (after earlier hints, each a true middle).
 * When the range has two middles, only the lower one is offered, so there is one right answer.
 */
export function guessQuestion(rng: Rng): PickQ {
  const top = rng.pick([20, 50, 100]);
  let lo = 1;
  let hi = top;
  const said: string[] = [];
  const earlier = rng.int(0, 2);
  for (let k = 0; k < earlier && hi - lo > 12; k++) {
    const g = Math.floor((lo + hi) / 2);
    if (rng.next() < 0.5) {
      said.push(`${g} was too low`);
      lo = g + 1;
    } else {
      said.push(`${g} was too high`);
      hi = g - 1;
    }
  }
  const mid = Math.floor((lo + hi) / 2);
  const other = Math.ceil((lo + hi) / 2);
  const candidates = [lo, lo + 1, Math.round((mid + hi) / 2), hi].filter((v, i, a) => a.indexOf(v) === i && v !== mid && v !== other);
  const picks = [mid, ...rng.shuffle(candidates).slice(0, 2)];
  const story = said.length ? ` So far: ${said.join(', ')}.` : '';
  return {
    prompt: `I'm thinking of a number from 1 to ${top}.${story} What's your smartest next guess?`,
    big: `${lo} … ${hi}`,
    options: rng.shuffle(picks).map((v) => ({ id: String(v), label: String(v) })),
    answer: String(mid),
    why: `The number could be anything from ${lo} to ${hi}. Guess the middle, ${mid}: whatever the answer, about half of them are gone.`,
    right: `Yes, ${mid}: the middle of ${lo} to ${hi}. Too high or too low, about half the numbers are out.`,
  };
}

export const guessRules = makePickRules((rng, size) => Array.from({ length: size }, () => guessQuestion(rng)));

// ---------- Peek Counter: at most how many peeks? ----------

/** The most peeks binary search needs for n sorted lockers: halve until one is left, plus that last peek. */
export function maxPeeks(n: number): number {
  return Math.floor(Math.log2(n)) + 1;
}

const HALLS = [7, 15, 31, 100, 1000, 10000, 1000000, 1000000000];

export function peekQuestion(rng: Rng, n: number): PickQ {
  const p = maxPeeks(n);
  const candidates = [p, Math.round(n / 2), n, p * 3].filter((v, i, a) => a.indexOf(v) === i && v > 0);
  const options = rng.shuffle(candidates.slice(0, 4)).map((v) => ({ id: String(v), label: fmt(v) }));
  return {
    prompt: `The hall has ${fmt(n)} sorted lockers. At most how many peeks does the detective need?`,
    big: `${fmt(n)} lockers`,
    options,
    answer: String(p),
    why: `Each peek halves what's left. ${fmt(n)} halves down to 1 locker in ${p - 1} halvings, then one last peek: ${p} at most.`,
    right: `Yes, ${fmt(p)}. Halving ${fmt(n)} gets to 1 in ${p - 1} steps, plus the last peek.`,
  };
}

/** "The hall doubles: how many more peeks?" The answer is always one. */
export function doubleHallQuestion(rng: Rng): PickQ {
  const n = rng.pick([500, 1000, 5000, 64000]);
  return {
    prompt: `The hall grows from ${fmt(n)} lockers to ${fmt(n * 2)}. How many extra peeks, at most?`,
    big: `${fmt(n)} → ${fmt(n * 2)}`,
    options: rng.shuffle(['1', fmt(n), 'Twice as many']).map((l) => ({ id: l, label: l })),
    answer: '1',
    why: `One more peek cuts ${fmt(n * 2)} back down to ${fmt(n)}. So doubling the hall adds just 1 peek.`,
    right: 'Yes, just 1. The first extra peek throws away the new half.',
  };
}

export const peekRules = makePickRules((rng, size) => {
  const halls = rng.shuffle(HALLS).slice(0, size - 1);
  const qs = halls.map((n) => peekQuestion(rng, n));
  return rng.shuffle([...qs, doubleHallQuestion(rng)]);
});

// ---------- Can It Binary Search? It only works when things are in order ----------

export type Case = { text: string; sorted: boolean; because: string };

export const CASES: Case[] = [
  { text: 'Find a word in a paper dictionary', sorted: true, because: 'A dictionary is in A to Z order, so opening near the middle tells you which half to keep.' },
  { text: 'Find a name in a class list sorted by last name', sorted: true, because: 'Sorted names: peek at the middle name and throw away half.' },
  { text: 'Find page 312 in a 600-page book', sorted: true, because: 'Page numbers always go up, so you can open in the middle and flip toward 312.' },
  { text: 'Find the year 1969 on a timeline', sorted: true, because: 'A timeline runs in date order, so the middle date tells you which way to go.' },
  { text: 'Find a song in a playlist sorted by title', sorted: true, because: 'Titles in A to Z order work just like lockers in number order.' },
  { text: 'Find a contact in your phone, listed A to Z', sorted: true, because: 'Contacts are in alphabetical order, so the middle name tells you which half to keep.' },
  { text: 'Find a red sock in a messy laundry pile', sorted: false, because: 'A pile has no order, so one look tells you nothing about the rest. Check one by one.' },
  { text: 'Find a card in a freshly shuffled deck', sorted: false, because: 'Shuffled means no order. Peeking in the middle cannot rule out half.' },
  { text: 'Find a photo in a camera roll by who is in it', sorted: false, because: 'The roll is in date order, not by person, so the middle photo tells you nothing about who is left or right.' },
  { text: 'Find a word in a story you have not read', sorted: false, because: 'Words in a story are not in A to Z order. You have to read through.' },
  { text: 'Find a friend in a crowd at the park', sorted: false, because: 'People in a crowd stand anywhere. Nothing tells you which half to skip.' },
  { text: 'Find a book on a shelf where books are put back anywhere', sorted: false, because: 'No order on the shelf, so you check each book in turn.' },
];

const YES = 'Yes: halve it';
const NO = 'No: one by one';

export const caseRules = makePickRules((rng, size) => {
  const yes = rng.shuffle(CASES.filter((c) => c.sorted)).slice(0, Math.ceil(size / 2));
  const no = rng.shuffle(CASES.filter((c) => !c.sorted)).slice(0, size - yes.length);
  return rng.shuffle([...yes, ...no]).map((c) => ({
    prompt: 'Can the detective use binary search here?',
    big: c.text,
    options: [
      { id: 'yes', label: YES },
      { id: 'no', label: NO },
    ],
    answer: c.sorted ? 'yes' : 'no',
    why: c.because,
    right: c.because,
  }));
});
