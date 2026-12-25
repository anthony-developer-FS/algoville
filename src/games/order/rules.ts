import type { Rng } from '../../game/rng';
import type { GameRules } from '../../game/types';

/**
 * One "tap them in order" puzzle. `groups` is the right order: every tile in a group must be
 * tapped before any tile in the next group, in any order inside the group. Most puzzles use
 * groups of one (an exact order); BFS ripples use bigger groups (any place one stop away, then two...).
 */
export type OrderPuzzle = {
  prompt: string;
  /** Lines shown on the board above the tiles, e.g. the moves that built a pile. */
  note?: string[];
  tiles: { id: string; label: string }[];
  groups: string[][];
  /** Why a tap was wrong. `want` is every tile that would have been right. */
  why(tapped: string, want: string[]): string;
  /** Said when the puzzle is finished. */
  right: string;
};

export type OrderState = { ps: OrderPuzzle[]; p: number; taken: string[]; done: boolean };

/** The tiles that are right to tap next in the current puzzle. */
export function wanted(state: OrderState): string[] {
  const pz = state.ps[Math.min(state.p, state.ps.length - 1)];
  for (const g of pz.groups) {
    const left = g.filter((id) => !state.taken.includes(id));
    if (left.length) return left;
  }
  return [];
}

/** Rules for a "tap them in order" game. A round is a few puzzles; a wrong tap is a mistake. */
export function makeOrderRules(make: (rng: Rng, size: number) => OrderPuzzle[]): GameRules<OrderState, string> {
  return {
    newRound(rng, size) {
      return { ps: make(rng, size), p: 0, taken: [], done: false };
    },
    play(state, move) {
      if (state.done) return { ok: false, why: 'This round is over.' };
      const pz = state.ps[state.p];
      if (!pz.tiles.some((t) => t.id === move)) return { ok: false, why: 'Tap one of the tiles.' };
      if (state.taken.includes(move)) return { ok: false, why: 'That one is already done. Pick the next one.' };
      const want = wanted(state);
      if (!want.includes(move)) return { ok: false, why: pz.why(move, want) };
      const taken = [...state.taken, move];
      if (taken.length < pz.tiles.length) return { ok: true, done: false, state: { ...state, taken } };
      const p = state.p + 1;
      const done = p === state.ps.length;
      return { ok: true, done, state: { ...state, p: done ? state.p : p, taken: done ? taken : [], done }, say: pz.right };
    },
    hint(state) {
      return wanted(state)[0] ?? state.ps[state.p].tiles[0].id;
    },
    instruction(state) {
      if (state.done) return 'All in order!';
      return state.ps[state.p].prompt;
    },
  };
}
