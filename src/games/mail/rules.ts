import type { GameRules, Verdict } from '../../game/types';

/**
 * Mail Street: linear search by hand. Every mailbox on the street holds one letter, and the
 * letters are in no order at all, so the only way to find one is to open the boxes in order,
 * starting at box 0. Stop the moment the letter turns up; if the last box goes by without it,
 * only then can you say "not here".
 * Mistakes (spec §8): skipping a box, opening more boxes after the find, and declaring
 * "not here" before every box is checked. Calling "found it" on someone else's letter is one too.
 * A round is two searches on the same street: one letter that is there, one that isn't.
 */
export type MailState = {
  /** The name on the letter in each box, box 0 first. No order. */
  boxes: string[];
  /** Who we're looking for in each search: the first is on the street, the second isn't. */
  targets: string[];
  /** Which search we're on. */
  k: number;
  /** How many boxes are open in this search: boxes 0 to opened - 1. */
  opened: number;
  /** Boxes checked in each finished search. */
  checksPer: number[];
  finished: boolean;
};

export type MailMove = { kind: 'open'; i: number } | { kind: 'found' } | { kind: 'none' };

/** Every resident has their own first letter, so a letter can always be told apart by more than color. */
export const RESIDENTS: { name: string; color: string }[] = [
  { name: 'Ada', color: '#FFB8C6' },
  { name: 'Bo', color: '#A6E1F5' },
  { name: 'Cy', color: '#C9F0DC' },
  { name: 'Dot', color: '#FFDB70' },
  { name: 'Ezra', color: '#D9C9F0' },
  { name: 'Flo', color: '#FFD0A8' },
  { name: 'Gil', color: '#B8E986' },
  { name: 'Hal', color: '#F7C8E0' },
  { name: 'Iris', color: '#BFE3D0' },
  { name: 'Jun', color: '#FFE9A8' },
  { name: 'Kit', color: '#CDE7FF' },
  { name: 'Lou', color: '#EBD9C3' },
];

export const colorOf = (name: string) => RESIDENTS.find((r) => r.name === name)?.color ?? '#FFFFFF';

export const STREET = 8;

const bad = (why: string): Verdict<MailState> => ({ ok: false, why });
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** The box holding this search's letter, if it is open right now. */
export function foundAt(s: MailState): number | null {
  if (s.finished || s.opened === 0) return null;
  const last = s.opened - 1;
  return s.boxes[last] === s.targets[s.k] ? last : null;
}

/** Ends the current search after `checks` boxes. */
function close(s: MailState): Verdict<MailState> {
  const checksPer = [...s.checksPer, s.opened];
  const k = s.k + 1;
  const finished = k === s.targets.length;
  return { ok: true, done: finished, state: { ...s, checksPer, k: finished ? s.k : k, opened: finished ? s.opened : 0, finished } };
}

export const mailRules: GameRules<MailState, MailMove> = {
  newRound(rng, size) {
    const n = size || STREET;
    const names = rng.shuffle(RESIDENTS.map((r) => r.name));
    const boxes = names.slice(0, n);
    // The letter that is here sits away from both ends, so stopping early and running on both matter.
    const here = boxes[rng.int(2, n - 3)];
    const missing = names[n];
    return { boxes, targets: [here, missing], k: 0, opened: 0, checksPer: [], finished: false };
  },

  play(s, m) {
    if (s.finished) return bad('Every letter is sorted out. Nice delivering!');
    const n = s.boxes.length;
    const t = s.targets[s.k];
    const at = foundAt(s);

    if (m.kind === 'open') {
      const { i } = m;
      if (!Number.isInteger(i) || i < 0 || i >= n) return bad('Tap one of the mailboxes.');
      if (at !== null) {
        return bad(`Box ${at} already has ${t}'s letter. Stop right there: opening more boxes after the find is wasted work. Tap "Found it!"`);
      }
      if (i < s.opened) return bad(`Box ${i} is already open: that's ${s.boxes[i]}'s letter. The next closed box is box ${s.opened}.`);
      if (i > s.opened) {
        const skipped = i - s.opened === 1 ? `box ${s.opened}` : `boxes ${s.opened} to ${i - 1}`;
        return bad(`That skips ${skipped}. The letters are in no order, so ${t}'s letter could be in any box you skip. Open them in order: box ${s.opened} next.`);
      }
      return { ok: true, done: false, state: { ...s, opened: s.opened + 1 } };
    }

    if (m.kind === 'found') {
      if (at !== null) return close(s);
      if (s.opened === 0) return bad(`No box is open yet. Start at box 0 and look at the name on the letter.`);
      const last = s.opened - 1;
      const next = s.opened === n ? `Every box is open and none had it, so ${t}'s letter isn't on this street.` : `Keep checking: box ${s.opened} is next.`;
      return bad(`Box ${last} holds ${s.boxes[last]}'s letter, not ${t}'s. ${next}`);
    }

    // "Not on this street"
    if (at !== null) return bad(`${t}'s letter is right there in box ${at}! It was found, so the answer is "Found it!", not "not here".`);
    if (s.opened < n) {
      const left = n - s.opened;
      return bad(`Too early: ${plural(left, 'box is', 'boxes are')} still closed, and ${t}'s letter could be in any of them. You can only say "not here" after checking the very last box.`);
    }
    return close(s);
  },

  hint(s) {
    if (foundAt(s) !== null) return { kind: 'found' };
    if (s.opened >= s.boxes.length) return { kind: 'none' };
    return { kind: 'open', i: s.opened };
  },

  instruction(s) {
    if (s.finished) return 'Both searches done. That is linear search!';
    const t = s.targets[s.k];
    if (s.opened === 0) return `Find ${t}'s letter. Start with box 0.`;
    return `Find ${t}'s letter. Open the next box, or decide.`;
  },
};
