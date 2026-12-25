import type { GameRules, Verdict } from '../../game/types';
import { CUSTOMERS } from '../queue/practice';

/**
 * Corner Café: the player runs the queue at the counter (spec §8).
 * Each turn is one event: a coffee is ready (tap who gets it: only the front counts) or someone
 * walks in (tap the spot in line where they stand: only the back counts). Some newcomers ask to
 * squeeze in next to a friend. Mistakes: serving anyone but the front, or letting a cutter in.
 */
export type CafeEvent = { kind: 'serve' } | { kind: 'join'; who: string; friend?: string };

export type CafeState = {
  /** Who is waiting, front first. */
  line: string[];
  events: CafeEvent[];
  /** The event being handled now. */
  at: number;
  /** Everyone in the order they reached the café: the first line, then each newcomer. */
  arrived: string[];
  /** Everyone served so far, in order. */
  served: string[];
  /** How many cutters the player sent to the back. */
  turnedAway: number;
  finished: boolean;
};

export type CafeMove = { kind: 'serve'; who: string } | { kind: 'place'; slot: number };

/** The most people who can wait at once (it has to fit on a phone). */
export const MAX_LINE = 5;
const START = 3;

const bad = (why: string): Verdict<CafeState> => ({ ok: false, why });

/** "Ana", "Ana and Ben", "Ana, Ben and Cy". */
export function names(list: string[]) {
  if (list.length <= 1) return list.join('');
  return `${list.slice(0, -1).join(', ')} and ${list[list.length - 1]}`;
}

export function current(s: CafeState): CafeEvent | null {
  return s.finished ? null : s.events[s.at];
}

/** The two spots next to a friend: just in front of them and just behind them. */
export const besideFriend = (line: string[], friend: string) => [line.indexOf(friend), line.indexOf(friend) + 1];

export const cafeRules: GameRules<CafeState, CafeMove> = {
  /** size is the number of events in the round. About half are serves, and there are always two cutters. */
  newRound(rng, size) {
    const people = rng.shuffle(CUSTOMERS);
    const start = people.slice(0, START);
    const newcomers = people.slice(START);
    const joins = Math.min(newcomers.length, Math.floor(size / 2));
    const serves = size - joins;
    const line = [...start];
    const events: CafeEvent[] = [];
    let j = 0;
    let sv = 0;
    let asks = 2;
    while (j < joins || sv < serves) {
      const canJoin = j < joins && line.length < MAX_LINE;
      const canServe = sv < serves && line.length > 0;
      // Keep at least two people waiting while newcomers are still due, so a cutter has someone to skip.
      const join = canJoin && (!canServe || line.length <= 2 || rng.next() < (joins - j) / (joins - j + serves - sv));
      if (join) {
        const who = newcomers[j];
        // Two newcomers ask to squeeze in next to a friend somewhere ahead of the back, never the first newcomer,
        // so the plain rule comes first.
        const ahead = line.slice(0, -1);
        const left = joins - j;
        const ask = j > 0 && asks > 0 && ahead.length > 0 && (left <= asks || rng.next() < 0.5);
        if (ask) asks--;
        events.push(ask ? { kind: 'join', who, friend: rng.pick(ahead) } : { kind: 'join', who });
        line.push(who);
        j++;
      } else {
        events.push({ kind: 'serve' });
        line.shift();
        sv++;
      }
    }
    return { line: start, events, at: 0, arrived: [...start], served: [], turnedAway: 0, finished: false };
  },

  play(s, m) {
    const e = current(s);
    if (!e) return bad('This round is over.');

    if (e.kind === 'serve') {
      if (m.kind !== 'serve') return bad(`A coffee is ready, so nobody new is joining right now. Tap the customer who gets it.`);
      const front = s.line[0];
      if (m.who !== front) {
        const ahead = s.line.slice(0, s.line.indexOf(m.who));
        return bad(`${m.who} isn't at the front. ${names(ahead)} ${ahead.length === 1 ? 'has' : 'have'} been waiting longer. The coffee goes to ${front}: first in, first out.`);
      }
      return next(s, { line: s.line.slice(1), served: [...s.served, front] });
    }

    if (m.kind !== 'place') return bad(`${e.who} is at the door. Tap the spot in line where ${e.who} should stand.`);
    const back = s.line.length;
    if (m.slot !== back) {
      const skipped = s.line.slice(m.slot);
      if (e.friend && besideFriend(s.line, e.friend).includes(m.slot)) {
        return bad(`That lets ${e.who} cut in. ${names(skipped)} got here first and would wait longer. Friend or not, newcomers join the back.`);
      }
      return bad(`That spot is ahead of ${names(skipped)}, who got here first. Newcomers always join the back of the line.`);
    }
    return next(s, { line: [...s.line, e.who], arrived: [...s.arrived, e.who], turnedAway: s.turnedAway + (e.friend ? 1 : 0) });
  },

  hint(s) {
    const e = current(s);
    if (!e || e.kind === 'serve') return { kind: 'serve', who: s.line[0] };
    return { kind: 'place', slot: s.line.length };
  },

  instruction(s) {
    const e = current(s);
    if (!e) return 'Everyone served!';
    if (e.kind === 'serve') return 'A coffee is ready. Who gets it?';
    if (e.friend) return `${e.who} asks to squeeze in next to ${e.friend}, a friend. Where does ${e.who} stand?`;
    return `${e.who} walks in. Where does ${e.who} stand?`;
  },
};

function next(s: CafeState, patch: Partial<CafeState>): Verdict<CafeState> {
  const at = s.at + 1;
  const finished = at >= s.events.length;
  return { ok: true, done: finished, state: { ...s, ...patch, at, finished } };
}
