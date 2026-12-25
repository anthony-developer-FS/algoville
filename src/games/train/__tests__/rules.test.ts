import { makeRng } from '../../../game/rng';
import { ENGINE, hookSteps, lostBy, trainOrder, trainRules, walkTarget, type TrainState } from '../rules';

const SIZE = 4;
const fresh = (seed = 1) => trainRules.newRound(makeRng(seed), SIZE);

function apply(s: TrainState, m: Parameters<typeof trainRules.play>[1]) {
  const v = trainRules.play(s, m);
  if (!v.ok) throw new Error(v.why);
  return v;
}

function playHints(s: TrainState) {
  let moves = 0;
  while (!s.finished) {
    s = apply(s, trainRules.hint(s)).state;
    expect(++moves).toBeLessThan(40);
  }
  return s;
}

/** Plays hints until the given job's hook phase. */
function toHooks(s: TrainState, k = 0) {
  while (s.k < k || s.phase === 'walk') s = apply(s, trainRules.hint(s)).state;
  return s;
}

test('new rounds: a 4-car train, three jobs (insert, remove, insert) that never insert at the end or remove the last car', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const s = fresh(seed);
    expect(trainOrder(s.next)).toHaveLength(SIZE + 1);
    expect(s.jobs.map((j) => j.kind)).toEqual(['insert', 'remove', 'insert']);
    expect(s.siding).toBe(s.jobs[0].kind === 'insert' ? s.jobs[0].car : null);
    expect(s.at).toBe(ENGINE);
    expect(s.phase).toBe('walk');
  }
});

test('following hints clears every round, ending with the planned train', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const start = fresh(seed);
    const end = playHints(start);
    expect(end.finished).toBe(true);
    const order = trainOrder(start.next);
    for (const j of start.jobs) {
      if (j.kind === 'insert') order.splice(order.indexOf(j.after) + 1, 0, j.car);
      else order.splice(order.indexOf(j.car), 1);
    }
    expect(trainOrder(end.next)).toEqual(order);
    expect(end.changed).toBe(5);
    expect(end.walked).toBeGreaterThan(0);
  }
});

test('every job needs at least one hook walked except a remove of the first car', () => {
  for (let seed = 1; seed <= 300; seed++) {
    let s = fresh(seed);
    for (let k = 0; k < 3; k++) {
      const job = s.jobs[k];
      if (job.kind === 'insert') expect(walkTarget(s, job)).not.toBe(ENGINE);
      s = toHooks(s, k);
      while (s.k === k && !s.finished) s = apply(s, trainRules.hint(s)).state;
    }
  }
});

test('walking: only the car the hook points to', () => {
  const s = fresh(7);
  const order = trainOrder(s.next);
  const skip = trainRules.play(s, { kind: 'walk', to: order[2] });
  expect(skip.ok).toBe(false);
  if (!skip.ok) expect(skip.why).toMatch(/can't jump/);
  const siding = trainRules.play(s, { kind: 'walk', to: s.siding as string });
  expect(siding.ok).toBe(false);
  if (!siding.ok) expect(siding.why).toMatch(/isn't on the train yet/);
  const hook = trainRules.play(s, { kind: 'hook', from: ENGINE, to: s.siding as string });
  expect(hook.ok).toBe(false);
  if (!hook.ok) expect(hook.why).toMatch(/Walk to/);
});

test('insert: unhooking first lets the back of the train roll away', () => {
  for (let seed = 1; seed <= 100; seed++) {
    const s = toHooks(fresh(seed));
    const job = s.jobs[0];
    if (job.kind !== 'insert') throw new Error('job 1 is an insert');
    const behind = s.next[job.after] as string;
    const v = trainRules.play(s, { kind: 'hook', from: job.after, to: job.car });
    expect(v.ok).toBe(false);
    if (!v.ok) expect(v.why).toMatch(/rolled away/);
    expect(lostBy(s, { from: job.after, to: job.car })[0]).toBe(behind);
  }
});

test('insert: the new car must hook to the car behind, not anywhere else', () => {
  for (let seed = 1; seed <= 100; seed++) {
    const s = toHooks(fresh(seed));
    const job = s.jobs[0];
    if (job.kind !== 'insert') throw new Error('job 1 is an insert');
    const wrong = trainOrder(s.next).filter((c) => c !== s.next[job.after] && c !== job.car);
    for (const to of wrong) {
      const v = trainRules.play(s, { kind: 'hook', from: job.car, to });
      expect(v.ok).toBe(false);
    }
    const [first, second] = hookSteps(s, job);
    const mid = apply(s, { kind: 'hook', ...first }).state;
    expect(mid.step).toBe(1);
    const again = trainRules.play(mid, { kind: 'hook', from: job.car, to: ENGINE });
    expect(again.ok).toBe(false);
    const ok = apply(mid, { kind: 'hook', ...second });
    expect(ok.state.k).toBe(1);
    expect(ok.state.siding).toBeNull();
  }
});

test('only hooks the conductor can reach', () => {
  const s = toHooks(fresh(3));
  const far = trainOrder(s.next).find((c) => c !== s.at && c !== ENGINE) as string;
  const target = trainOrder(s.next).find((c) => c !== far) as string;
  const v = trainRules.play(s, { kind: 'hook', from: far, to: target });
  expect(v.ok).toBe(false);
  if (!v.ok) expect(v.why).toMatch(/out of reach|roll|hook/);
  const self = trainRules.play(s, { kind: 'hook', from: s.at, to: s.at });
  expect(self.ok).toBe(false);
  const walk = trainRules.play(s, { kind: 'walk', to: s.next[s.at] as string });
  expect(walk.ok).toBe(false);
});

test('remove: the car in front skips over it; hooking further back loses cars', () => {
  for (let seed = 1; seed <= 100; seed++) {
    const s = toHooks(fresh(seed), 1);
    const job = s.jobs[1];
    if (job.kind !== 'remove') throw new Error('job 2 is a remove');
    const order = trainOrder(s.next);
    const i = order.indexOf(job.car);
    expect(s.at).toBe(order[i - 1]);
    if (i + 2 < order.length) {
      const v = trainRules.play(s, { kind: 'hook', from: s.at, to: order[i + 2] });
      expect(v.ok).toBe(false);
      if (!v.ok) expect(v.why).toMatch(/roll/);
    }
    const ok = apply(s, { kind: 'hook', from: s.at, to: order[i + 1] });
    expect(ok.state.gone).toBe(job.car);
    expect(trainOrder(ok.state.next)).not.toContain(job.car);
    expect(ok.state.k).toBe(2);
  }
});

test('array shifts: the summary counts what an array would have moved', () => {
  const s = fresh(11);
  let order = trainOrder(s.next);
  let shifts = 0;
  for (const j of s.jobs) {
    if (j.kind === 'insert') {
      const at = order.indexOf(j.after) + 1;
      shifts += order.length - at;
      order = [...order.slice(0, at), j.car, ...order.slice(at)];
    } else {
      const at = order.indexOf(j.car);
      shifts += order.length - at - 1;
      order = order.filter((c) => c !== j.car);
    }
  }
  expect(playHints(s).shifts).toBe(shifts);
});

test('instruction and hint cover every phase', () => {
  let s = fresh(5);
  while (!s.finished) {
    expect(trainRules.instruction(s)).toMatch(/Job \d of 3/);
    s = apply(s, trainRules.hint(s)).state;
  }
  expect(trainRules.instruction(s)).toBe('All three jobs done!');
  expect(trainRules.play(s, { kind: 'walk', to: ENGINE }).ok).toBe(false);
});
