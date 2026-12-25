import type { Rng } from '../../game/rng';
import type { GameRules } from '../../game/types';

/** One multiple-choice question. `why` explains a wrong pick; `right` is said after the right one. */
export type PickQ = {
  prompt: string;
  /** Optional code shown on the board, one string per line. */
  code?: string[];
  /** Optional big text shown on the board, e.g. "O(3n + 2)". */
  big?: string;
  /** Optional pieces drawn on the board: a pile (top first), a line (front first), a chain (head first), numbered slots (slot 0 first), a grid of rows and seats (row 0 first, `width` per row) or hotel rooms (room 0 first, each a comma-separated list of guests, bottom bunk first). */
  tiles?: Tiles;
  /** Optional short lines under the tiles, e.g. the moves to apply. */
  note?: string[];
  options: { id: string; label: string }[];
  answer: string;
  why: string;
  right: string;
};

export type Tiles = { items: string[]; dir: 'pile' | 'line' | 'chain' | 'slots' | 'grid' | 'rooms'; ends?: [string, string]; width?: number };

export type PickState = { qs: PickQ[]; i: number; done: boolean };

/**
 * Rules for a quick-fire "pick the right answer" game. `make` builds a round of questions.
 * A wrong pick is a mistake (the shell restarts with a fresh round); the last right pick clears it.
 */
export function makePickRules(make: (rng: Rng, size: number) => PickQ[]): GameRules<PickState, string> {
  return {
    newRound(rng, size) {
      return { qs: make(rng, size), i: 0, done: false };
    },
    play(state, move) {
      if (state.done) return { ok: false, why: 'This round is over.' };
      const q = state.qs[state.i];
      if (!q.options.some((o) => o.id === move)) return { ok: false, why: 'Pick one of the answers.' };
      if (move !== q.answer) return { ok: false, why: q.why };
      const i = state.i + 1;
      const done = i === state.qs.length;
      return { ok: true, done, state: { ...state, i, done }, say: q.right };
    },
    hint(state) {
      return state.qs[Math.min(state.i, state.qs.length - 1)].answer;
    },
    instruction(state) {
      if (state.done) return 'All right!';
      return state.qs[state.i].prompt;
    },
  };
}

