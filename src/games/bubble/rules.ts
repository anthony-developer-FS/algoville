import type { GameRules, Verdict } from '../../game/types';

export type BubbleKid = { name: string; height: number };
export type BubbleState = {
  kids: BubbleKid[];
  /** Left index of the highlighted pair. */
  j: number;
  /** First locked index; starts at kids.length. */
  passEnd: number;
  swappedThisPass: boolean;
  atPassEnd: boolean;
  finished: boolean;
};
export type BubbleMove = 'swap' | 'keep' | 'again' | 'done';

const NAMES = ['Ada', 'Kai', 'Lu', 'Mo', 'Pip', 'Zoe', 'Ben', 'Eli', 'Jo', 'Sam', 'Tia', 'Max'];

const isSorted = (hs: number[]) => hs.every((h, i) => i === 0 || hs[i - 1] < h);

const bad = (why: string): Verdict<BubbleState> => ({ ok: false, why });

export const bubbleRules: GameRules<BubbleState, BubbleMove> = {
  newRound(rng, size) {
    let heights = rng.shuffle(Array.from({ length: size }, (_, i) => i + 1));
    while (size > 1 && isSorted(heights)) heights = rng.shuffle(heights);
    const names = rng.shuffle(NAMES).slice(0, size);
    return {
      kids: heights.map((height, i) => ({ name: names[i], height })),
      j: 0,
      passEnd: size,
      swappedThisPass: false,
      atPassEnd: false,
      finished: false,
    };
  },

  play(state, move) {
    if (state.atPassEnd) {
      if (move === 'swap' || move === 'keep') return bad('This pass is over. Decide: another pass, or done?');
      if (move === 'again') {
        if (!state.swappedThisPass) {
          return bad('Nobody swapped this whole pass, so the line is already sorted. Time to say done!');
        }
        const passEnd = state.passEnd - 1;
        if (passEnd <= 1) {
          return { ok: true, done: true, state: { ...state, kids: [...state.kids], passEnd, finished: true } };
        }
        return {
          ok: true,
          done: false,
          state: { ...state, kids: [...state.kids], passEnd, j: 0, swappedThisPass: false, atPassEnd: false },
        };
      }
      if (state.swappedThisPass) {
        return bad('Someone swapped this pass, so the line might still be out of order. Do another pass.');
      }
      return { ok: true, done: true, state: { ...state, kids: [...state.kids], finished: true } };
    }

    if (move === 'again' || move === 'done') return bad('Finish comparing this pass first.');

    const a = state.kids[state.j];
    const b = state.kids[state.j + 1];
    const needSwap = a.height > b.height;
    if (needSwap && move === 'keep') {
      return bad(`${a.name} is taller than ${b.name}, so they're out of order. They need to swap.`);
    }
    if (!needSwap && move === 'swap') {
      return bad(`${a.name} is shorter than ${b.name}, so they're already in order. No swap needed.`);
    }
    const kids = [...state.kids];
    if (needSwap) [kids[state.j], kids[state.j + 1]] = [b, a];
    const j = state.j + 1;
    return {
      ok: true,
      done: false,
      state: {
        ...state,
        kids,
        j,
        swappedThisPass: state.swappedThisPass || needSwap,
        atPassEnd: j === state.passEnd - 1,
      },
    };
  },

  hint(state) {
    if (state.atPassEnd) return state.swappedThisPass ? 'again' : 'done';
    return state.kids[state.j].height > state.kids[state.j + 1].height ? 'swap' : 'keep';
  },

  instruction(state) {
    if (state.atPassEnd) return 'Pass over. Did anyone swap?';
    return `Is ${state.kids[state.j].name} taller than ${state.kids[state.j + 1].name}?`;
  },
};
