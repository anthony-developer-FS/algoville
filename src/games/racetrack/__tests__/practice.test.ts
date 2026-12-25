import { makeRng } from '../../../game/rng';
import { FINISH_ORDER, stepsToFinish } from '../../../racetrack/runners';
import { codeRules, doublingQuestion, doublingRules, LABELS, labelRules, SNIPPETS } from '../practice';
import type { GameRules } from '../../../game/types';
import type { PickState } from '../../pick/rules';

const games: [string, GameRules<PickState, string>, number][] = [
  ['doubling', doublingRules, 4],
  ['code', codeRules, 5],
  ['labels', labelRules, 5],
];

test.each(games)('%s rounds: right size, answer always among options, no duplicate options', (_, rules, size) => {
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

test.each(games)('%s: following hints clears; any wrong pick is a mistake with a reason', (_, rules, size) => {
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

test('code and label rounds show every runner at least once', () => {
  for (let seed = 1; seed <= 200; seed++) {
    for (const rules of [codeRules, labelRules]) {
      const answers = new Set(rules.newRound(makeRng(seed), 5).qs.map((q) => q.answer));
      for (const r of FINISH_ORDER) expect(answers.has(r)).toBe(true);
    }
  }
  for (const r of FINISH_ORDER) {
    expect(SNIPPETS.filter((x) => x.runner === r).length).toBeGreaterThanOrEqual(3);
    expect(LABELS.filter((x) => x.runner === r).length).toBeGreaterThanOrEqual(2);
  }
});

test('doubling answers follow each runner rule exactly', () => {
  for (let seed = 1; seed <= 100; seed++) {
    for (const r of FINISH_ORDER) {
      const q = doublingQuestion(makeRng(seed), r);
      const [from] = q.big!.replace(/,/g, '').match(/\d+/)!;
      const n = Number(from);
      const before = stepsToFinish(r, n);
      const want = { o1: before, logn: before + 1, n: before * 2, n2: before * 4 }[r];
      expect(Number(q.answer)).toBe(want);
    }
  }
});
