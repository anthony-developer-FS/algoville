import type { GameRules, Verdict } from '../../game/types';
import { CARS } from '../linked/practice';

/**
 * Train Yard: the player runs a linked list by hand. Each car only knows the car hooked behind it.
 * A round is three jobs on the same train: hook a new car in, take a car out, hook another car in.
 * Each job has two parts:
 *   1. Walk: the conductor starts at the engine (the head) and follows hooks to the right car.
 *   2. Hooks: tap a car to pick up its hook, then tap the car it should hook to.
 * Mistakes (spec §8): unhooking before the new car is hooked on (the back of the train rolls away),
 * hooking to the wrong car, or skipping ahead without following the hooks.
 */

export const ENGINE = 'engine';

export type Job = { kind: 'insert'; car: string; after: string } | { kind: 'remove'; car: string };

export type TrainState = {
  /** Every car's hook: the car hooked behind it, or null at the end. The engine is the head. */
  next: Record<string, string | null>;
  jobs: Job[];
  /** Which job we're on. */
  k: number;
  phase: 'walk' | 'hook';
  /** The car the conductor is standing at. */
  at: string;
  /** Hook changes done in this job. */
  step: number;
  /** The new car waiting on the siding during an insert, already holding a hook of its own. */
  siding: string | null;
  /** The car just taken out, rolling off to the side. */
  gone: string | null;
  /** Totals for the summary: hooks followed, hooks changed, and cars an array would have shifted. */
  walked: number;
  changed: number;
  shifts: number;
  finished: boolean;
};

export type TrainMove = { kind: 'walk'; to: string } | { kind: 'hook'; from: string; to: string };
type Hook = { from: string; to: string };

export function carName(id: string): string {
  if (id === ENGINE) return '🚂 Engine';
  return CARS.find((c) => c.id === id)?.label ?? id;
}
const nm = carName;
const hookOf = (id: string) => `${nm(id)}'s hook`;

/** The train in order, following hooks from the engine. Stops if hooks loop back. */
export function trainOrder(next: Record<string, string | null>): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  let c: string | null = ENGINE;
  while (c !== null && !seen.has(c)) {
    out.push(c);
    seen.add(c);
    c = next[c] ?? null;
  }
  return out;
}

/** The car hooked in front of `id`, if any. */
function prevOf(next: Record<string, string | null>, id: string): string | null {
  return Object.keys(next).find((k) => next[k] === id) ?? null;
}

/** Where the conductor has to walk to for a job: the car the new one goes after, or the car in front of the one leaving. */
export function walkTarget(s: Pick<TrainState, 'next'>, job: Job): string {
  return job.kind === 'insert' ? job.after : (prevOf(s.next, job.car) as string);
}

/** The safe hook changes for a job, in order. */
export function hookSteps(s: Pick<TrainState, 'next'>, job: Job): Hook[] {
  if (job.kind === 'insert') {
    const behind = s.next[job.after] as string;
    return [
      { from: job.car, to: behind },
      { from: job.after, to: job.car },
    ];
  }
  return [{ from: prevOf(s.next, job.car) as string, to: s.next[job.car] as string }];
}

/** The cars a hook change would leave behind: on the train before, and no longer reachable from the engine (or the new car) after. */
export function lostBy(s: TrainState, m: Hook): string[] {
  const after = { ...s.next, [m.from]: m.to };
  const reach = new Set(trainOrder(after));
  // A car hooked behind the waiting new car isn't lost yet: the new car still holds it.
  if (s.siding) {
    let c: string | null = after[s.siding] ?? null;
    const seen = new Set<string>();
    while (c !== null && !seen.has(c)) {
      reach.add(c);
      seen.add(c);
      c = after[c] ?? null;
    }
  }
  const job = s.jobs[s.k];
  const leaving = job.kind === 'remove' ? job.car : null;
  return trainOrder(s.next).filter((c) => !reach.has(c) && c !== leaving);
}

const bad = (why: string): Verdict<TrainState> => ({ ok: false, why });
const list = (ids: string[]) => {
  const names = ids.map(nm);
  return names.length <= 1 ? names.join('') : `${names.slice(0, -1).join(', ')} and ${names[names.length - 1]}`;
};

/** Starts job k: the conductor goes back to the engine, and an insert's new car rolls onto the siding. */
function startJob(s: TrainState, k: number): TrainState {
  const job = s.jobs[k];
  const siding = job.kind === 'insert' ? job.car : null;
  const base = { ...s, k, step: 0, at: ENGINE, siding };
  return { ...base, phase: walkTarget(base, job) === ENGINE ? 'hook' : 'walk' };
}

/** Plans three jobs on a fresh train so every one needs a real choice: no insert at the very end, no removing the last car. */
export const trainRules: GameRules<TrainState, TrainMove> = {
  newRound(rng, size) {
    const ids = rng.shuffle(CARS.map((c) => c.id));
    const chain = ids.slice(0, size);
    const fresh = ids.slice(size, size + 2);
    const next: Record<string, string | null> = { [ENGINE]: chain[0] };
    chain.forEach((id, i) => (next[id] = chain[i + 1] ?? null));
    for (const id of fresh) next[id] = null;

    // Plan against the train as it will be after each job.
    const order = [ENGINE, ...chain];
    const jobs: Job[] = [];
    // Job 1: insert after any car but the last, so there is always a car behind to hook on to.
    const a1 = order[rng.int(1, order.length - 2)];
    jobs.push({ kind: 'insert', car: fresh[0], after: a1 });
    order.splice(order.indexOf(a1) + 1, 0, fresh[0]);
    // Job 2: remove a car that has one behind it, and isn't the car just added.
    const outs = order.slice(1, -1).filter((c) => c !== fresh[0]);
    const r = rng.pick(outs);
    jobs.push({ kind: 'remove', car: r });
    order.splice(order.indexOf(r), 1);
    // Job 3: insert again, somewhere with at least one hook to walk, and never at the very end.
    const a3 = order[rng.int(1, order.length - 2)];
    jobs.push({ kind: 'insert', car: fresh[1], after: a3 });

    const s: TrainState = { next, jobs, k: 0, phase: 'walk', at: ENGINE, step: 0, siding: null, gone: null, walked: 0, changed: 0, shifts: 0, finished: false };
    return startJob(s, 0);
  },

  play(s, m) {
    if (s.finished) return bad('This round is over.');
    const job = s.jobs[s.k];
    const target = walkTarget(s, job);

    if (s.phase === 'walk') {
      if (m.kind === 'hook') {
        return bad(`The conductor is still at ${nm(s.at)}. Walk to ${nm(target)} first: you can only change a hook you can reach.`);
      }
      const ahead = s.next[s.at] as string;
      if (m.to !== ahead) {
        if (m.to === s.siding) return bad(`${nm(m.to)} isn't on the train yet. Walk along the train to ${nm(target)} first.`);
        if (m.to === s.at) return bad(`The conductor is already at ${nm(s.at)}. Follow its hook to the next car.`);
        return bad(`${hookOf(s.at)} points to ${nm(ahead)}. Cars only know the car behind them, so the conductor can't jump to ${nm(m.to)}.`);
      }
      const at = ahead;
      const arrived = at === target;
      const say = arrived
        ? job.kind === 'insert'
          ? `At ${nm(at)}. Now hook ${nm(job.car)} in behind it.`
          : `At ${nm(at)}, the car in front of ${nm(job.car)}. Only ${hookOf(at)} knows where ${nm(job.car)} is.`
        : undefined;
      return { ok: true, done: false, say, state: { ...s, at, walked: s.walked + 1, phase: arrived ? 'hook' : 'walk' } };
    }

    if (m.kind === 'walk') {
      return bad(`The conductor is at ${nm(s.at)} already. Now change hooks: tap a car to pick up its hook, then tap the car it should hook to.`);
    }
    if (m.from === m.to) return bad(`A car can't hook to itself. ${hookOf(m.from)} has to point to another car.`);
    const reach = [s.at, ...(s.siding ? [s.siding] : [])];
    if (!reach.includes(m.from)) {
      return bad(`The conductor is at ${nm(s.at)} and can only reach ${hookOf(s.at)}${s.siding ? ` and the new car's hook` : ''}. ${hookOf(m.from)} is out of reach.`);
    }
    if (s.next[m.from] === m.to) return bad(`${hookOf(m.from)} already points to ${nm(m.to)}. Nothing changed there.`);

    const want = hookSteps(s, job)[s.step];
    if (m.from !== want.from || m.to !== want.to) {
      const lost = lostBy(s, m);
      if (lost.length) {
        const first = lost[0];
        if (job.kind === 'insert' && m.from === job.after) {
          return bad(`${nm(m.from)} let go of ${nm(first)} before ${nm(job.car)} was hooked to it, so ${list(lost)} rolled away! Hook the new car on first, then unhook.`);
        }
        return bad(`Hooking ${nm(m.from)} to ${nm(m.to)} leaves ${list(lost)} with nothing pulling, so ${lost.length === 1 ? 'it rolls' : 'they roll'} away. ${hookOf(want.from)} should point to ${nm(want.to)}.`);
      }
      if (job.kind === 'insert') {
        if (s.step === 0) {
          if (m.from === job.car) return bad(`${nm(job.car)} goes right behind ${nm(job.after)}, so it hooks to the car behind ${nm(job.after)} now: ${nm(want.to)}.`);
          return bad(`Hook the new car on first: ${nm(job.car)} hooks to ${nm(want.to)}, the car ${nm(job.after)} points at.`);
        }
        if (m.from === job.car) return bad(`${nm(job.car)} is already hooked to ${nm(s.next[job.car] as string)}. Now ${nm(job.after)} hooks to ${nm(job.car)}.`);
        return bad(`${nm(job.after)} should hook to ${nm(job.car)}, the new car.`);
      }
      if (m.to === job.car) return bad(`${nm(m.from)} still points to ${nm(job.car)}. To take it out, hook ${nm(m.from)} to the car behind it: ${nm(want.to)}.`);
      return bad(`To take ${nm(job.car)} out, ${nm(want.from)} skips over it and hooks straight to ${nm(want.to)}.`);
    }

    // A safe hook change.
    let next = { ...s.next, [m.from]: m.to };
    const step = s.step + 1;
    const total = hookSteps(s, job).length;
    let say: string;
    if (step < total) {
      say = `${nm(job.kind === 'insert' ? job.car : m.from)} now holds ${nm(m.to)}, so nothing can roll away. Next, the other hook.`;
      return { ok: true, done: false, say, state: { ...s, next, step, changed: s.changed + 1 } };
    }

    // Job done. How many cars would an array have shifted for the same job?
    const order = trainOrder(s.next);
    const idx = job.kind === 'insert' ? order.indexOf(job.after) + 1 : order.indexOf(job.car);
    const shifted = order.length - idx - (job.kind === 'remove' ? 1 : 0);
    let gone: string | null = null;
    if (job.kind === 'remove') {
      next = { ...next, [job.car]: null };
      gone = job.car;
      say = `${nm(job.car)} rolls off. One hook changed and no other car moved.`;
    } else {
      say = `${nm(job.car)} is on! Two hooks changed and no other car moved.`;
    }
    const done = { ...s, next, gone, changed: s.changed + 1, shifts: s.shifts + shifted, walked: s.walked };
    if (s.k + 1 === s.jobs.length) {
      return { ok: true, done: true, say, state: { ...done, siding: null, finished: true } };
    }
    const after = startJob(done, s.k + 1);
    return { ok: true, done: false, say, state: { ...after, gone } };
  },

  hint(s) {
    const job = s.jobs[s.k];
    if (s.phase === 'walk') return { kind: 'walk', to: s.next[s.at] as string };
    const h = hookSteps(s, job)[s.step];
    return { kind: 'hook', from: h.from, to: h.to };
  },

  instruction(s) {
    if (s.finished) return 'All three jobs done!';
    const job = s.jobs[s.k];
    const n = `Job ${s.k + 1} of ${s.jobs.length}: `;
    if (s.phase === 'walk') {
      return job.kind === 'insert'
        ? `${n}add ${nm(job.car)} right after ${nm(job.after)}. Walk there: tap the car the hook points to.`
        : `${n}take ${nm(job.car)} out. Walk to the car in front of it: tap the car the hook points to.`;
    }
    return job.kind === 'insert'
      ? `${n}hook ${nm(job.car)} in right after ${nm(job.after)}. Tap a car to pick up its hook, then tap the car it goes to.`
      : `${n}take ${nm(job.car)} out. Tap a car to pick up its hook, then tap the car it goes to.`;
  },
};
