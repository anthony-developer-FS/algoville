import { makeRng } from '../../../game/rng';
import type { GameRules } from '../../../game/types';
import type { PickState } from '../../pick/rules';
import { CASES, caseRules, guessQuestion, guessRules, maxPeeks, peekRules } from '../practice';

const games: [string, GameRules<PickState, string>, number][] = [
  ['guess', guessRules, 4],
  ['peeks', peekRules, 5],
  ['cases', caseRules, 6],
];

test.each(games)('%s rounds: right size, answer among options, no duplicate options', (_, rules, size) => {
  for (let seed = 1; seed <= 300; seed++) {
    const s = rules.newRound(makeRng(seed), size);
    expect(s.qs).toHaveLength(size);
    for (const q of s.qs) {
      const ids = q.options.map((o) => o.id);
      expect(ids).toContain(q.answer);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids.length).toBeGreaterThanOrEqual(2);
    }
  }
});

test.each(games)('%s: following hints clears; a wrong pick is a mistake with a reason', (_, rules, size) => {
  for (let seed = 1; seed <= 50; seed++) {
    let s = rules.newRound(makeRng(seed), size);
    const wrong = s.qs[0].options.find((o) => o.id !== s.qs[0].answer)!;
    const bad = rules.play(s, wrong.id);
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.why.length).toBeGreaterThan(10);
    for (let k = 0; k < size; k++) {
      const v = rules.play(s, rules.hint(s));
      expect(v.ok).toBe(true);
      if (!v.ok) return;
      expect(v.done).toBe(k === size - 1);
      s = v.state;
    }
  }
});

test('guess my number: the answer is the middle of the range shown, the other middle is never offered', () => {
  for (let seed = 1; seed <= 500; seed++) {
    const q = guessQuestion(makeRng(seed));
    const [lo, hi] = q.big!.split(' … ').map(Number);
    expect(hi - lo).toBeGreaterThanOrEqual(5);
    expect(Number(q.answer)).toBe(Math.floor((lo + hi) / 2));
    if ((lo + hi) % 2 === 1) expect(q.options.map((o) => o.id)).not.toContain(String((lo + hi + 1) / 2));
    expect(q.options).toHaveLength(3);
    for (const o of q.options) {
      expect(Number(o.id)).toBeGreaterThanOrEqual(lo);
      expect(Number(o.id)).toBeLessThanOrEqual(hi);
    }
  }
});

test('max peeks matches real binary search', () => {
  const worst = (n: number) => {
    let most = 0;
    for (let t = 0; t < n; t++) {
      let lo = 0;
      let hi = n - 1;
      let peeks = 0;
      while (lo <= hi) {
        const mid = Math.floor((lo + hi) / 2);
        peeks++;
        if (mid === t) break;
        if (mid < t) lo = mid + 1;
        else hi = mid - 1;
      }
      most = Math.max(most, peeks);
    }
    return most;
  };
  for (const n of [1, 2, 3, 7, 8, 15, 16, 31, 100, 1000]) expect(maxPeeks(n)).toBe(worst(n));
  expect(maxPeeks(1000000)).toBe(20);
});

test('sorted-or-not rounds mix both answers', () => {
  expect(CASES.filter((c) => c.sorted).length).toBeGreaterThanOrEqual(3);
  expect(CASES.filter((c) => !c.sorted).length).toBeGreaterThanOrEqual(3);
  for (let seed = 1; seed <= 100; seed++) {
    const s = caseRules.newRound(makeRng(seed), 6);
    const yes = s.qs.filter((q) => q.answer === 'yes').length;
    expect(yes).toBe(3);
  }
});
