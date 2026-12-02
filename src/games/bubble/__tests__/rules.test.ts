import { makeRng } from '../../../game/rng';
import { bubbleRules, type BubbleState } from '../rules';

const mk = (heights: number[], over: Partial<BubbleState> = {}): BubbleState => ({
  kids: heights.map((height, i) => ({ name: ['Ada', 'Kai', 'Lu', 'Mo', 'Pip'][i], height })),
  j: 0,
  passEnd: heights.length,
  swappedThisPass: false,
  atPassEnd: false,
  finished: false,
  ...over,
});

test('new rounds are never sorted and heights are distinct', () => {
  for (let seed = 1; seed <= 500; seed++) {
    const s = bubbleRules.newRound(makeRng(seed), 5);
    const hs = s.kids.map((k) => k.height);
    expect(new Set(hs).size).toBe(5);
    expect([...hs].sort((a, b) => a - b)).toEqual([1, 2, 3, 4, 5]);
    expect(hs).not.toEqual([1, 2, 3, 4, 5]);
    expect(new Set(s.kids.map((k) => k.name)).size).toBe(5);
    expect(s.passEnd).toBe(5);
    expect(s.j).toBe(0);
  }
});

test('the right move is swap when the left kid is taller', () => {
  const s = mk([3, 1, 2]);
  expect(bubbleRules.hint(s)).toBe('swap');
  const v = bubbleRules.play(s, 'swap');
  expect(v.ok).toBe(true);
  if (v.ok) {
    expect(v.state.kids.map((k) => k.height)).toEqual([1, 3, 2]);
    expect(v.state.j).toBe(1);
    expect(v.state.swappedThisPass).toBe(true);
    expect(v.done).toBe(false);
  }
});

test('keep when a swap was needed explains why', () => {
  const s = mk([3, 1, 2]);
  const v = bubbleRules.play(s, 'keep');
  expect(v).toEqual({
    ok: false,
    why: `${s.kids[0].name} is taller than ${s.kids[1].name}, so they're out of order. They need to swap.`,
  });
});

test('swap when not needed explains why', () => {
  const s = mk([1, 3, 2]);
  const v = bubbleRules.play(s, 'swap');
  expect(v).toEqual({
    ok: false,
    why: `Ada is shorter than Kai, so they're already in order. No swap needed.`,
  });
});

test('pass end asks again or done', () => {
  let s = mk([3, 1, 2]);
  for (const m of ['swap', 'swap'] as const) {
    const v = bubbleRules.play(s, m);
    if (!v.ok) throw new Error(v.why);
    s = v.state;
  }
  expect(s.atPassEnd).toBe(true);
  expect(bubbleRules.instruction(s)).toBe('Pass over. Did anyone swap?');
  expect(bubbleRules.play(s, 'done')).toEqual({
    ok: false,
    why: 'Someone swapped this pass, so the line might still be out of order. Do another pass.',
  });
  expect(bubbleRules.play(s, 'swap')).toEqual({
    ok: false,
    why: 'This pass is over. Decide: another pass, or done?',
  });
  expect(bubbleRules.play(s, 'keep')).toMatchObject({ ok: false });
  const v = bubbleRules.play(s, 'again');
  expect(v.ok).toBe(true);
  if (v.ok) {
    expect(v.state.passEnd).toBe(2);
    expect(v.state.j).toBe(0);
    expect(v.state.swappedThisPass).toBe(false);
    expect(v.state.atPassEnd).toBe(false);
    expect(v.done).toBe(false);
  }
});

test('again with no swaps is wrong, and mid-pass again/done is wrong', () => {
  const s = mk([1, 2, 3], { j: 2, atPassEnd: true });
  expect(bubbleRules.play(s, 'again')).toEqual({
    ok: false,
    why: 'Nobody swapped this whole pass, so the line is already sorted. Time to say done!',
  });
  const v = bubbleRules.play(s, 'done');
  expect(v).toMatchObject({ ok: true, done: true });
  const mid = mk([2, 1, 3]);
  const w = 'Finish comparing this pass first.';
  expect(bubbleRules.play(mid, 'again')).toEqual({ ok: false, why: w });
  expect(bubbleRules.play(mid, 'done')).toEqual({ ok: false, why: w });
  expect(bubbleRules.instruction(mid)).toBe('Is Ada taller than Kai?');
});

test('a full correct run finishes', () => {
  for (let seed = 1; seed <= 50; seed++) {
    let s = bubbleRules.newRound(makeRng(seed), 5);
    let done = false;
    for (let i = 0; i < 200 && !done; i++) {
      const v = bubbleRules.play(s, bubbleRules.hint(s));
      expect(v.ok).toBe(true);
      if (!v.ok) return;
      s = v.state;
      done = v.done;
    }
    expect(done).toBe(true);
    const hs = s.kids.map((k) => k.height);
    expect(hs).toEqual([...hs].sort((a, b) => a - b));
  }
});

test('play does not mutate', () => {
  const s = mk([3, 1, 2]);
  const copy = JSON.parse(JSON.stringify(s));
  bubbleRules.play(s, 'swap');
  bubbleRules.play(s, 'keep');
  expect(s).toEqual(copy);
});
