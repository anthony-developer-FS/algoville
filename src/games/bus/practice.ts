import type { Rng } from '../../game/rng';
import { makePickRules, type PickQ } from '../pick/rules';
import { RIDERS, copiesFor } from './rules';

const names = RIDERS.map((r) => r.name);
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;
const fmt = (v: number) => v.toLocaleString('en-US');
const double = (c: number) => c * 2;
const plusOne = (c: number) => c + 1;

/** A bus drawn as numbered seats: riders first, then free seats. Kept to 8 seats so it fits one row on a phone. */
function bus(rng: Rng, riders: number, cap: number): string[] {
  return [...rng.shuffle(names).slice(0, riders).map((n) => n[0]), ...Array.from({ length: cap - riders }, () => '')];
}

function numberChoices(rng: Rng, answer: number, pool: number[]): { id: string; label: string }[] {
  const wrong = rng.shuffle([...new Set(pool)].filter((v) => v !== answer && v >= 0)).slice(0, 2);
  return rng.shuffle([answer, ...wrong]).map((v) => ({ id: String(v), label: fmt(v) }));
}

// ---------- Next Bus: board now, or swap, and for what size? ----------

/** A rider arrives. Is there room, or does the bus swap first? */
export function roomQuestion(rng: Rng): PickQ {
  const cap = rng.pick([2, 4, 8]);
  const full = rng.next() < 0.5;
  const riders = full ? cap : rng.int(Math.max(1, cap / 2), cap - 1);
  const who = rng.pick(names);
  const options = rng.shuffle([
    { id: 'board', label: `${who} boards now` },
    { id: 'swap', label: `Swap to ${cap * 2} seats first` },
  ]);
  return {
    prompt: `${who} is waiting at the stop. What happens next?`,
    tiles: { items: bus(rng, riders, cap), dir: 'slots' },
    options,
    answer: full ? 'swap' : 'board',
    why: full
      ? `Every seat is taken: ${riders} of ${cap}. Boarding before the swap leaves ${who} with no seat. Swap to ${cap * 2} seats, move everyone over, then board.`
      : `There ${cap - riders === 1 ? 'is still 1 free seat' : `are still ${cap - riders} free seats`}. Only swap when every seat is taken: ${who} boards seat ${riders} now.`,
    right: full ? `Yes. ${cap} of ${cap} is full, so the bus doubles first.` : `Yes. Seat ${riders} is free, so boarding is one move.`,
  };
}

/** The bus is full. What size is the next one? */
export function nextSizeQuestion(rng: Rng): PickQ {
  const cap = rng.pick([2, 4, 8, 16, 32]);
  return {
    prompt: `A ${cap}-seat bus is full. What size is the next bus?`,
    big: `${cap} of ${cap} seats`,
    options: numberChoices(rng, cap * 2, [cap + 1, cap + 2, cap]).map((o) => ({ ...o, label: `${o.label} seats` })),
    answer: String(cap * 2),
    why: `The rule is to double: ${cap} × 2 = ${cap * 2}. A ${cap + 1}-seat bus would be full again after one more rider, and everyone would move all over again.`,
    right: `Yes, ${cap * 2}. Twice the seats means ${cap} riders can board before the next swap.`,
  };
}

/** Starting from one bus size, how big after a few swaps? */
export function afterSwapsQuestion(rng: Rng): PickQ {
  const start = rng.pick([1, 2, 4]);
  const swaps = rng.int(2, 4);
  const answer = start * 2 ** swaps;
  return {
    prompt: `A bus starts with ${plural(start, 'seat', 'seats')} and doubles every time it fills. How many seats after ${swaps} swaps?`,
    big: `${start} → ? (${swaps} swaps)`,
    options: numberChoices(rng, answer, [start + swaps, answer / 2, answer * 2, start * swaps * 2]),
    answer: String(answer),
    why: `Each swap doubles: ${Array.from({ length: swaps + 1 }, (_, k) => start * 2 ** k).join(' → ')}. That is ${answer} seats.`,
    right: `Yes, ${answer}.`,
  };
}

/** How many more riders fit before the next swap? */
export function roomLeftQuestion(rng: Rng): PickQ {
  const cap = rng.pick([4, 8]);
  const riders = rng.int(cap / 2 + 1, cap - 1);
  const answer = cap - riders;
  return {
    prompt: `How many more riders can board before this bus needs a swap?`,
    tiles: { items: bus(rng, riders, cap), dir: 'slots' },
    options: numberChoices(rng, answer, [cap, riders, answer + 1, answer - 1]),
    answer: String(answer),
    why: `The bus has ${cap} seats and ${riders} riders: ${cap} − ${riders} = ${answer} free seats. Seats ${riders} to ${cap - 1} are still empty.`,
    right: `Yes, ${answer}. Each of them boards in one move.`,
  };
}

export const nextBusRules = makePickRules((rng, size) => {
  const makers = [roomQuestion, nextSizeQuestion, roomQuestion, afterSwapsQuestion, roomLeftQuestion];
  return rng.shuffle(makers.slice(0, size).map((m) => m(rng)));
});

// ---------- Copy Counter: how many copies does growing cost? ----------

/** One swap: every rider moves over once. */
export function oneSwapQuestion(rng: Rng): PickQ {
  const cap = rng.pick([2, 4, 8, 16, 100]);
  return {
    prompt: `A full ${fmt(cap)}-seat bus swaps for a ${fmt(cap * 2)}-seat bus. How many copies does the move take?`,
    big: `${fmt(cap)} → ${fmt(cap * 2)}`,
    options: numberChoices(rng, cap, [cap * 2, 1, cap + 1]),
    answer: String(cap),
    why: `Every rider on the old bus moves over once, one copy each. There are ${fmt(cap)} riders, so ${fmt(cap)} copies. The empty new seats need no copying.`,
    right: `Yes, ${fmt(cap)}: one copy per rider. That one swap is O(n).`,
  };
}

/** Total copies to board a group, doubling from a small bus. */
export function totalCopiesQuestion(rng: Rng): PickQ {
  const start = rng.pick([1, 2]);
  const riders = rng.int(5, 9);
  const answer = copiesFor(start, riders, double);
  const caps: number[] = [];
  for (let c = start; c < riders; c *= 2) caps.push(c);
  return {
    prompt: `Start with ${plural(start, 'seat', 'seats')}, double when full, and board ${riders} riders. How many copies in all?`,
    big: `${riders} riders`,
    options: numberChoices(rng, answer, [riders, copiesFor(start, riders, plusOne), answer + caps[caps.length - 1], riders * 2]),
    answer: String(answer),
    why: `The bus swaps when it holds ${caps.join(', then ')} riders, and each swap copies everyone aboard: ${caps.join(' + ')} = ${answer}.`,
    right: `Yes, ${answer}: fewer than 2 copies per rider on average.`,
  };
}

/** Growing one seat at a time versus doubling. */
export function plusOneQuestion(rng: Rng): PickQ {
  const riders = rng.int(5, 6);
  const answer = copiesFor(2, riders, plusOne);
  const dbl = copiesFor(2, riders, double);
  const caps: number[] = [];
  for (let c = 2; c < riders; c++) caps.push(c);
  return {
    prompt: `Start with 2 seats, but grow by just one seat each time it fills. How many copies to board ${riders} riders?`,
    big: `2 → 3 → 4 …`,
    options: numberChoices(rng, answer, [dbl, riders, answer + riders]),
    answer: String(answer),
    why: `One seat bigger fills up after just one more rider, so the bus swaps at ${caps.join(', ')}: ${caps.join(' + ')} = ${answer} copies. Doubling would take ${dbl}.`,
    right: `Yes, ${answer}. Doubling needs only ${dbl}, and the gap grows fast.`,
  };
}

/** The big version: 1,000 riders, doubling versus one seat at a time. */
export function bigCrowdQuestion(rng: Rng): PickQ {
  const n = rng.pick([1000, 4000]);
  const growOne = rng.next() < 0.5;
  const dbl = copiesFor(1, n, double);
  const one = copiesFor(1, n, plusOne);
  const answer = growOne ? one : dbl;
  return {
    prompt: `Board ${fmt(n)} riders, starting from 1 seat and ${growOne ? 'adding one seat' : 'doubling'} each time the bus fills. About how many copies?`,
    big: `${fmt(n)} riders`,
    options: rng.shuffle([dbl, one, n * n]).map((v) => ({ id: String(v), label: `about ${fmt(v)}` })),
    answer: String(answer),
    why: growOne
      ? `One seat at a time swaps at every size: 1 + 2 + 3 + … + ${fmt(n - 1)} = ${fmt(one)}. That is O(n²) copying in all.`
      : `Doubling swaps only at 1, 2, 4, 8 … up to ${fmt((dbl + 1) / 2)}: about ${fmt(dbl)} copies, barely more than the riders. Each boarding is O(1) on average.`,
    right: growOne ? `Yes, about ${fmt(one)}. That is why nobody grows by one.` : `Yes, about ${fmt(dbl)}: roughly one copy per rider.`,
  };
}

export const copyRules = makePickRules((rng, size) => {
  const makers = [oneSwapQuestion, totalCopiesQuestion, plusOneQuestion, bigCrowdQuestion, totalCopiesQuestion];
  return rng.shuffle(makers.slice(0, size).map((m) => m(rng)));
});
