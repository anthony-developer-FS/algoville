import type { GameRules, Verdict } from '../../game/types';
import { FINISH_ORDER, fmt, RUNNERS, stepsToFinish, TASKS, type RaceTask, type RunnerId } from '../../racetrack/runners';

export type PlacedTask = RaceTask & { placed: boolean };

export type RaceState = {
  /** Lane order on screen, top to bottom. Shuffled so it never gives away the finishing order. */
  lanes: RunnerId[];
  tasks: PlacedTask[];
  /** 'match': drop each job on its runner. 'order': tap the runners in the order they finish. */
  phase: 'match' | 'order';
  /** Track length for the finishing-order question. */
  n: number;
  /** Runners already called, first to finish first. */
  finished: RunnerId[];
  done: boolean;
};

export type RaceMove = { kind: 'place'; task: string; runner: RunnerId } | { kind: 'finish'; runner: RunnerId };

/** Track lengths for the finishing-order question: all big enough that the gaps are dramatic. */
export const RACE_NS = [100, 1000, 1_000_000];

const ORDINAL = ['first', 'second', 'third', 'last'];

const bad = (why: string): Verdict<RaceState> => ({ ok: false, why });

const sameOrder = (a: RunnerId[], b: RunnerId[]) => a.every((x, i) => x === b[i]);

export const racetrackRules: GameRules<RaceState, RaceMove> = {
  /** `size` is the number of jobs: one for every runner, plus extras picked at random. */
  newRound(rng, size) {
    const count = Math.max(FINISH_ORDER.length, Math.min(size, TASKS.length));
    const one = FINISH_ORDER.map((r) => rng.pick(TASKS.filter((t) => t.runner === r)));
    const rest = rng.shuffle(TASKS.filter((t) => !one.includes(t))).slice(0, count - one.length);
    const tasks = rng.shuffle([...one, ...rest]).map((t) => ({ ...t, placed: false }));
    let lanes = rng.shuffle(FINISH_ORDER);
    while (sameOrder(lanes, FINISH_ORDER)) lanes = rng.shuffle(FINISH_ORDER);
    return { lanes, tasks, phase: 'match', n: rng.pick(RACE_NS), finished: [], done: false };
  },

  play(state, move) {
    if (state.done) return bad('The race is over.');

    if (move.kind === 'place') {
      if (state.phase !== 'match') return bad('Every job has its runner. Now call the finishing order.');
      const task = state.tasks.find((t) => t.id === move.task);
      if (!task || task.placed) return bad('That job already has its runner.');
      if (task.runner !== move.runner) {
        const right = RUNNERS[task.runner];
        return bad(`“${task.text}” isn't a ${RUNNERS[move.runner].name} job. ${task.because} That's ${right.name}, ${right.label}.`);
      }
      const tasks = state.tasks.map((t) => (t.id === task.id ? { ...t, placed: true } : t));
      const allPlaced = tasks.every((t) => t.placed);
      return {
        ok: true,
        done: false,
        state: { ...state, tasks, phase: allPlaced ? 'order' : 'match' },
        say: `Yes, ${RUNNERS[task.runner].name}! ${task.because}`,
      };
    }

    if (state.phase !== 'order') return bad('First give every job its runner.');
    if (state.finished.includes(move.runner)) return bad(`${RUNNERS[move.runner].name} has already finished.`);
    const want = FINISH_ORDER[state.finished.length];
    const n = fmt(state.n);
    if (move.runner !== want) {
      const w = RUNNERS[want];
      const t = RUNNERS[move.runner];
      return bad(
        `With ${n} items, ${w.name} needs ${fmt(stepsToFinish(want, state.n))} steps but ${t.name} needs ${fmt(stepsToFinish(move.runner, state.n))}. ${w.name} finishes ${ORDINAL[state.finished.length]}.`,
      );
    }
    const finished = [...state.finished, move.runner];
    const done = finished.length === FINISH_ORDER.length;
    const r = RUNNERS[move.runner];
    const count = stepsToFinish(move.runner, state.n);
    return {
      ok: true,
      done,
      state: { ...state, finished, done },
      say: `${r.name} finishes ${ORDINAL[finished.length - 1]}: ${fmt(count)} ${count === 1 ? 'step' : 'steps'}.`,
    };
  },

  hint(state) {
    if (state.phase === 'match') {
      const t = state.tasks.find((x) => !x.placed)!;
      return { kind: 'place', task: t.id, runner: t.runner };
    }
    return { kind: 'finish', runner: FINISH_ORDER[Math.min(state.finished.length, FINISH_ORDER.length - 1)] };
  },

  instruction(state) {
    if (state.done) return 'Race over!';
    if (state.phase === 'match') {
      const left = state.tasks.filter((t) => !t.placed).length;
      return `Which runner works at each job's speed? ${left} ${left === 1 ? 'job' : 'jobs'} to go.`;
    }
    return `A track ${fmt(state.n)} items long. Who finishes ${ORDINAL[state.finished.length]}?`;
  },
};
