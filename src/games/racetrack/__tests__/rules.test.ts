import { makeRng } from '../../../game/rng';
import { FINISH_ORDER, positionAt, stepsToFinish, TASKS } from '../../../racetrack/runners';
import { racetrackRules as R, RACE_NS, type RaceState } from '../rules';

const state = (over: Partial<RaceState> = {}): RaceState => ({
  lanes: ['n2', 'o1', 'n', 'logn'],
  tasks: [
    { ...TASKS.find((t) => t.id === 'egg')!, placed: false },
    { ...TASKS.find((t) => t.id === 'mailbox')!, placed: false },
  ],
  phase: 'match',
  n: 1000,
  finished: [],
  done: false,
  ...over,
});

test('every runner has at least two jobs, and job ids are unique', () => {
  for (const r of FINISH_ORDER) expect(TASKS.filter((t) => t.runner === r).length).toBeGreaterThanOrEqual(2);
  expect(new Set(TASKS.map((t) => t.id)).size).toBe(TASKS.length);
});

test('new rounds have one job per runner at least, no repeats, and lanes never in finishing order', () => {
  for (let seed = 1; seed <= 400; seed++) {
    const s = R.newRound(makeRng(seed), 5);
    expect(s.tasks).toHaveLength(5);
    expect(new Set(s.tasks.map((t) => t.id)).size).toBe(5);
    for (const r of FINISH_ORDER) expect(s.tasks.some((t) => t.runner === r)).toBe(true);
    expect([...s.lanes].sort()).toEqual([...FINISH_ORDER].sort());
    expect(s.lanes).not.toEqual(FINISH_ORDER);
    expect(RACE_NS).toContain(s.n);
    expect(s.phase).toBe('match');
    expect(s.tasks.every((t) => !t.placed)).toBe(true);
  }
});

test('a job on its own runner is placed; the last placement moves to the order phase', () => {
  const v1 = R.play(state(), { kind: 'place', task: 'egg', runner: 'o1' });
  expect(v1.ok).toBe(true);
  if (!v1.ok) return;
  expect(v1.state.phase).toBe('match');
  expect(v1.state.tasks[0].placed).toBe(true);
  const v2 = R.play(v1.state, { kind: 'place', task: 'mailbox', runner: 'n' });
  expect(v2.ok && v2.state.phase).toBe('order');
  expect(v2.ok && v2.done).toBe(false);
});

test('a job on the wrong runner is a mistake that names the right one', () => {
  const v = R.play(state(), { kind: 'place', task: 'mailbox', runner: 'logn' });
  expect(v.ok).toBe(false);
  if (!v.ok) {
    expect(v.why).toContain('Halver');
    expect(v.why).toContain('Walker, O(n)');
  }
});

test('placing twice, or placing during the order phase, is refused', () => {
  const placed = state({ tasks: [{ ...TASKS[0], placed: true }] });
  expect(R.play(placed, { kind: 'place', task: TASKS[0].id, runner: TASKS[0].runner }).ok).toBe(false);
  expect(R.play(state({ phase: 'order' }), { kind: 'place', task: 'egg', runner: 'o1' }).ok).toBe(false);
  expect(R.play(state(), { kind: 'finish', runner: 'o1' }).ok).toBe(false);
});

test('the finishing order is Flash, Halver, Walker, Doubler, and the last call clears the round', () => {
  let s = state({ phase: 'order' });
  FINISH_ORDER.forEach((r, i) => {
    const v = R.play(s, { kind: 'finish', runner: r });
    expect(v.ok).toBe(true);
    if (!v.ok) return;
    expect(v.done).toBe(i === 3);
    s = v.state;
  });
  expect(s.done).toBe(true);
});

test('calling the wrong runner next explains with real step counts', () => {
  const v = R.play(state({ phase: 'order', finished: ['o1'] }), { kind: 'finish', runner: 'n' });
  expect(v.ok).toBe(false);
  if (!v.ok) expect(v.why).toBe('With 1,000 items, Halver needs 10 steps but Walker needs 1,000. Halver finishes second.');
});

test('the hint is always a legal move, so following hints always clears', () => {
  for (let seed = 1; seed <= 100; seed++) {
    let s = R.newRound(makeRng(seed), 6);
    let done = false;
    for (let k = 0; k < 20 && !done; k++) {
      const v = R.play(s, R.hint(s));
      expect(v.ok).toBe(true);
      if (!v.ok) break;
      s = v.state;
      done = v.done;
    }
    expect(done).toBe(true);
  }
});

test('runner positions: everyone starts at 0, finishes exactly at their step count', () => {
  for (const n of [8, 1000]) {
    for (const r of FINISH_ORDER) {
      const total = stepsToFinish(r, n);
      expect(positionAt(r, n, 0)).toBe(0);
      expect(positionAt(r, n, total)).toBe(1);
      if (total > 1) expect(positionAt(r, n, total - 1)).toBeLessThan(1);
    }
  }
  expect(positionAt('logn', 8, 1)).toBe(0.5);
  expect(positionAt('n2', 8, 8)).toBe(1 / 8);
  expect(positionAt('n2', 1000, 1000)).toBe(1 / 1000);
});
