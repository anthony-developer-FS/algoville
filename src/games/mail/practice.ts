import type { Rng } from '../../game/rng';
import { makePickRules, type PickQ } from '../pick/rules';
import { RESIDENTS } from './rules';

const names = RESIDENTS.map((r) => r.name);
const fmt = (v: number) => String(v).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Up to three distinct numbers, the answer among them. Values below 1 are dropped. */
function numberChoices(rng: Rng, answer: number, pool: number[]) {
  const seen = new Set([answer]);
  const wrong: number[] = [];
  for (const v of rng.shuffle(pool)) {
    if (wrong.length === 2 || v < 1 || seen.has(v)) continue;
    seen.add(v);
    wrong.push(v);
  }
  return rng.shuffle([answer, ...wrong]).map((v) => ({ id: String(v), label: fmt(v) }));
}

/** A street of `n` boxes with a name in each, plus one name that isn't on it. */
function street(rng: Rng, n: number) {
  const all = rng.shuffle(names);
  return { boxes: all.slice(0, n), missing: all[n] };
}

// ---------- Check Counter: how many boxes does linear search open? ----------

/** The street is shown with every name visible: how many boxes does the carrier open to reach one? */
export function checksToFindQuestion(rng: Rng): PickQ {
  const n = rng.int(6, 8);
  const { boxes } = street(rng, n);
  const i = rng.int(2, n - 2);
  const who = boxes[i];
  const answer = i + 1;
  return {
    prompt: `The carrier can't see inside the boxes, but you can. Opening them in order from box 0, how many boxes until ${who}'s letter?`,
    tiles: { items: boxes, dir: 'slots' },
    options: numberChoices(rng, answer, [i, n, i + 2, n - i]),
    answer: String(answer),
    why: `${who} is in box ${i}. Boxes 0 to ${i} all get opened, and that is ${answer} boxes, one more than the box number because counting starts at 0. The carrier stops there.`,
    right: `Yes, ${answer}: boxes 0 to ${i}, then stop.`,
  };
}

/** A missing letter costs every box. */
export function missingChecksQuestion(rng: Rng): PickQ {
  const n = rng.int(6, 8);
  const { boxes, missing } = street(rng, n);
  return {
    prompt: `${missing}'s letter isn't on this street. How many boxes must the carrier open before saying "not here"?`,
    tiles: { items: boxes, dir: 'slots' },
    options: numberChoices(rng, n, [n - 1, 1, Math.ceil(n / 2), n + 1]),
    answer: String(n),
    why: `The carrier doesn't know the letter is missing until every box has been checked. Stopping at ${n - 1} would leave one box that might have held it. All ${n}.`,
    right: `Yes, all ${n}. "Not here" always costs the whole street.`,
  };
}

/** Best case or worst case, on a long street. */
export function bestWorstQuestion(rng: Rng): PickQ {
  const n = rng.pick([20, 50, 100, 500, 1000]);
  const best = rng.next() < 0.5;
  const answer = best ? 1 : n;
  return {
    prompt: best
      ? `A street has ${fmt(n)} mailboxes in no order. In the luckiest case, how many boxes does linear search open?`
      : `A street has ${fmt(n)} mailboxes in no order. In the worst case, how many boxes does linear search open?`,
    big: `${fmt(n)} boxes`,
    options: numberChoices(rng, answer, best ? [n, n / 2, 2] : [n / 2, 1, n - 1, Math.ceil(Math.log2(n))]),
    answer: String(answer),
    why: best
      ? `Luckiest case: the letter is in box 0, so one check and you stop. That's the O(1) best case.`
      : `Worst case: the letter is in the last box, or not there at all. Either way, every one of the ${fmt(n)} boxes gets opened: O(n).`,
    right: best ? 'Yes, just 1: the letter was in box 0.' : `Yes, all ${fmt(n)}: one check per box.`,
  };
}

/** Double the street, double the worst case. */
export function doubledQuestion(rng: Rng): PickQ {
  const n = rng.pick([10, 25, 40, 100, 300]);
  const answer = 2 * n;
  return {
    prompt: `Searching a street of ${fmt(n)} boxes takes at most ${fmt(n)} checks. The street grows to ${fmt(2 * n)} boxes. At most how many checks now?`,
    big: `${fmt(n)} → ${fmt(2 * n)} boxes`,
    options: numberChoices(rng, answer, [n + 1, n, n * n, n + 2]),
    answer: String(answer),
    why: `One check per box: twice the boxes means twice the checks in the worst case. That straight-line growth is O(n), Walker from the Racetrack.`,
    right: `Yes, ${fmt(answer)}. The work grows in step with the street: O(n).`,
  };
}

export const checkCounterRules = makePickRules((rng, size) => {
  const makers = [checksToFindQuestion, missingChecksQuestion, bestWorstQuestion, doubledQuestion, checksToFindQuestion];
  return rng.shuffle(makers.slice(0, size).map((m) => m(rng)));
});

// ---------- Stop or Keep Going: what does the carrier do next? ----------

const STOP = { id: 'stop', label: 'Stop: found it!' };
const NONE = { id: 'none', label: 'Say "not here"' };
const openBox = (i: number) => ({ id: `open-${i}`, label: `Open box ${i}` });

/** Boxes 0 to `opened` - 1 show their names; the rest are closed ("?"). */
const view = (boxes: string[], opened: number) => boxes.map((x, i) => (i < opened ? x : '?'));

/** The last box opened holds the letter: stop, don't keep opening. */
export function stopQuestion(rng: Rng): PickQ {
  const n = rng.int(6, 8);
  const { boxes } = street(rng, n);
  const opened = rng.int(2, n - 2);
  const who = boxes[opened - 1];
  return {
    prompt: `Looking for ${who}'s letter. Boxes 0 to ${opened - 1} are open. What next?`,
    tiles: { items: view(boxes, opened), dir: 'slots' },
    options: rng.shuffle([STOP, openBox(opened), NONE]),
    answer: STOP.id,
    why: `Box ${opened - 1} holds ${who}'s letter. The job is done: opening box ${opened} or any box after it is wasted work.`,
    right: `Yes, stop at box ${opened - 1}. ${plural(n - opened, 'box stays', 'boxes stay')} shut.`,
  };
}

/** Not found yet and boxes still closed: open the very next one, no skipping and no giving up. */
export function keepGoingQuestion(rng: Rng): PickQ {
  const n = rng.int(6, 8);
  const { boxes, missing } = street(rng, n);
  const opened = rng.int(1, n - 3);
  const want = rng.next() < 0.5 ? missing : boxes[rng.int(opened, n - 1)];
  const trap = rng.next() < 0.5 ? NONE : openBox(opened + 2);
  return {
    prompt: `Looking for ${want}'s letter. Boxes 0 to ${opened - 1} are open. What next?`,
    tiles: { items: view(boxes, opened), dir: 'slots' },
    options: rng.shuffle([openBox(opened), STOP, trap]),
    answer: `open-${opened}`,
    why: `${want}'s letter isn't in an open box, and ${plural(n - opened, 'box is', 'boxes are')} still closed. The letters are in no order, so it could be in any of them: open box ${opened} next, without skipping.`,
    right: `Yes, box ${opened}: the next one in line.`,
  };
}

/** Every box is open and none has it: now, and only now, "not here". */
export function notHereQuestion(rng: Rng): PickQ {
  const n = rng.int(5, 7);
  const { boxes, missing } = street(rng, n);
  return {
    prompt: `Looking for ${missing}'s letter. All ${n} boxes are open. What next?`,
    tiles: { items: boxes, dir: 'slots' },
    options: rng.shuffle([NONE, STOP, { id: 'again', label: 'Start again at box 0' }]),
    answer: NONE.id,
    why: `Every box has been checked and none held ${missing}'s letter. Checking again would find the same letters: it's not on this street.`,
    right: `Yes, "not here", and it's safe to say now that all ${n} boxes are checked.`,
  };
}

/** Where to start: with no order, box 0. */
export function whereToStartQuestion(rng: Rng): PickQ {
  const n = rng.int(6, 8);
  const { boxes } = street(rng, n);
  const middle = Math.floor((n - 1) / 2);
  return {
    prompt: `The letters on this street went in with no order at all. Which box should the carrier open first?`,
    tiles: { items: view(boxes, 0), dir: 'slots' },
    options: rng.shuffle([openBox(0), openBox(middle), openBox(n - 1)]),
    answer: 'open-0',
    why: `With no order, the middle box tells you nothing about the rest, so peeking there (like in Locker Hall) doesn't help. Start at box 0 and walk the street.`,
    right: 'Yes, box 0, then box 1, then box 2...',
  };
}

export const stopOrGoRules = makePickRules((rng, size) => {
  const makers = [stopQuestion, keepGoingQuestion, notHereQuestion, whereToStartQuestion, keepGoingQuestion];
  return rng.shuffle(makers.slice(0, size).map((m) => m(rng)));
});
