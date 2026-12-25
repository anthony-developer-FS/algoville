import { makeRng } from '../../../game/rng';
import { lockerRules, middles, type LockerState } from '../rules';

const SIZE = 9;

function playHints(s: LockerState) {
  let moves = 0;
  while (!s.finished) {
    const v = lockerRules.play(s, lockerRules.hint(s));
    expect(v.ok).toBe(true);
    if (!v.ok) throw new Error(v.why);
    s = v.state;
    moves++;
    expect(moves).toBeLessThan(40);
  }
  return s;
}

test('middles: one for an odd range, two for an even range', () => {
  expect(middles(0, 8)).toEqual([4]);
  expect(middles(0, 3)).toEqual([1, 2]);
  expect(middles(5, 5)).toEqual([5]);
});

test('new rounds: sorted distinct lockers, two different targets that are in the hall', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const s = lockerRules.newRound(makeRng(seed), SIZE);
    expect(s.values).toHaveLength(SIZE);
    expect(new Set(s.values).size).toBe(SIZE);
    expect([...s.values].sort((a, b) => a - b)).toEqual(s.values);
    expect(s.targets[0]).not.toBe(s.targets[1]);
    for (const t of s.targets) expect(s.values).toContain(t);
    // The first peek is never a lucky find.
    expect(s.values[4]).not.toBe(s.targets[0]);
  }
});

test('following hints finds both targets within log2(n) + 1 peeks each', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const end = playHints(lockerRules.newRound(makeRng(seed), SIZE));
    expect(end.peeksPer).toHaveLength(2);
    for (const p of end.peeksPer) expect(p).toBeLessThanOrEqual(Math.floor(Math.log2(SIZE)) + 1);
  }
});

test('either middle of an even range is accepted', () => {
  const s: LockerState = { values: [2, 5, 8, 12, 16, 23, 38, 41, 50], targets: [41, 5], k: 0, lo: 5, hi: 8, open: null, peeked: [4], peeksPer: [], finished: false };
  for (const i of [6, 7]) expect(lockerRules.play(s, { kind: 'peek', i }).ok).toBe(true);
});

describe('mistakes', () => {
  const start = (): LockerState => ({ values: [2, 5, 8, 12, 16, 23, 38, 41, 50], targets: [38, 5], k: 0, lo: 0, hi: 8, open: null, peeked: [], peeksPer: [], finished: false });

  test('peeking off the middle names the middle', () => {
    const v = lockerRules.play(start(), { kind: 'peek', i: 0 });
    expect(v.ok).toBe(false);
    if (!v.ok) expect(v.why).toContain('locker 5');
  });

  test('peeking a ruled-out locker', () => {
    const s = { ...start(), lo: 5 };
    const v = lockerRules.play(s, { kind: 'peek', i: 1 });
    expect(v.ok).toBe(false);
    if (!v.ok) expect(v.why).toContain('ruled out');
  });

  test('deciding before peeking', () => {
    expect(lockerRules.play(start(), { kind: 'right' }).ok).toBe(false);
  });

  test('the wrong half, and calling found on the wrong number', () => {
    const v1 = lockerRules.play(start(), { kind: 'peek', i: 4 });
    if (!v1.ok) throw new Error(v1.why);
    // 16 < 38, so left is wrong
    const wrong = lockerRules.play(v1.state, { kind: 'left' });
    expect(wrong.ok).toBe(false);
    if (!wrong.ok) expect(wrong.why).toContain('right');
    expect(lockerRules.play(v1.state, { kind: 'found' }).ok).toBe(false);
    const right = lockerRules.play(v1.state, { kind: 'right' });
    expect(right.ok).toBe(true);
    if (right.ok) expect([right.state.lo, right.state.hi]).toEqual([5, 8]);
  });

  test('missing a find is a mistake', () => {
    const s = { ...start(), open: 6, peeked: [4, 6], lo: 5 };
    expect(lockerRules.play(s, { kind: 'right' }).ok).toBe(false);
    const v = lockerRules.play(s, { kind: 'found' });
    expect(v.ok).toBe(true);
    if (v.ok) {
      expect(v.done).toBe(false);
      expect(v.state.k).toBe(1);
      expect([v.state.lo, v.state.hi, v.state.open]).toEqual([0, 8, null]);
    }
  });
});
