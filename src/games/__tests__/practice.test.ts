import { makeRng } from '../../game/rng';
import type { GameRules } from '../../game/types';
import type { PickState } from '../pick/rules';
import type { OrderState } from '../order/rules';
import { servingPuzzle, servingRules, topRules, runStack } from '../stack/practice';
import { kindRules, lineRules, SCENES } from '../queue/practice';
import { hookRules, hooksRules } from '../linked/practice';
import { onePass, passRules, swapRules } from '../bubble/practice';
import { fewestRules, makeTown, ripple, rippleRules } from '../graph/practice';

const picks: [string, GameRules<PickState, string>, number][] = [
  ['top of the pile', topRules, 4],
  ['front of the line', lineRules, 4],
  ['stack or queue', kindRules, 5],
  ['hook fixer', hookRules, 4],
  ['after one pass', passRules, 3],
  ['swap counter', swapRules, 4],
  ['fewest roads', fewestRules, 4],
];

const orders: [string, GameRules<OrderState, string>, number][] = [
  ['serving order', servingRules, 3],
  ['follow the hooks', hooksRules, 3],
  ['ripple order', rippleRules, 3],
];

test.each(picks)('%s rounds: right size, answer among 2+ distinct options', (_, rules, size) => {
  for (let seed = 1; seed <= 300; seed++) {
    const s = rules.newRound(makeRng(seed), size);
    expect(s.qs).toHaveLength(size);
    for (const q of s.qs) {
      const ids = q.options.map((o) => o.id);
      expect(ids).toContain(q.answer);
      expect(new Set(ids).size).toBe(ids.length);
      expect(ids.length).toBeGreaterThanOrEqual(2);
      expect(ids.length).toBeLessThanOrEqual(4);
    }
  }
});

test.each(picks)('%s: hints clear the round; a wrong pick is a mistake with a reason', (_, rules, size) => {
  for (let seed = 1; seed <= 60; seed++) {
    let s = rules.newRound(makeRng(seed), size);
    const wrong = s.qs[0].options.find((o) => o.id !== s.qs[0].answer)!;
    const bad = rules.play(s, wrong.id);
    expect(bad.ok).toBe(false);
    if (!bad.ok) expect(bad.why.length).toBeGreaterThan(20);
    for (let k = 0; k < size; k++) {
      const v = rules.play(s, rules.hint(s));
      expect(v.ok).toBe(true);
      if (!v.ok) return;
      expect(v.done).toBe(k === size - 1);
      s = v.state;
    }
  }
});

test.each(orders)('%s rounds: every tile is in exactly one group', (_, rules, size) => {
  for (let seed = 1; seed <= 300; seed++) {
    const s = rules.newRound(makeRng(seed), size);
    expect(s.ps).toHaveLength(size);
    for (const pz of s.ps) {
      const flat = pz.groups.flat();
      expect(new Set(flat).size).toBe(flat.length);
      expect([...flat].sort()).toEqual(pz.tiles.map((t) => t.id).sort());
      expect(pz.groups.every((g) => g.length > 0)).toBe(true);
    }
  }
});

test.each(orders)('%s: hints clear the round; a wrong tap is a mistake with a reason', (_, rules, size) => {
  for (let seed = 1; seed <= 60; seed++) {
    let s = rules.newRound(makeRng(seed), size);
    const first = s.ps[0];
    const wrong = first.tiles.find((t) => !first.groups[0].includes(t.id));
    if (wrong) {
      const bad = rules.play(s, wrong.id);
      expect(bad.ok).toBe(false);
      if (!bad.ok) expect(bad.why.length).toBeGreaterThan(20);
    }
    const taps = s.ps.reduce((n, pz) => n + pz.tiles.length, 0);
    for (let k = 0; k < taps; k++) {
      const v = rules.play(s, rules.hint(s));
      expect(v.ok).toBe(true);
      if (!v.ok) return;
      expect(v.done).toBe(k === taps - 1);
      s = v.state;
    }
  }
});

test('a tile already tapped cannot be tapped again', () => {
  let s = servingRules.newRound(makeRng(3), 3);
  const id = servingRules.hint(s);
  const v = servingRules.play(s, id);
  expect(v.ok).toBe(true);
  if (v.ok) s = v.state;
  expect(servingRules.play(s, id).ok).toBe(false);
});

test('serving order is last in, first out', () => {
  expect(runStack([], [{ push: 'a' }, { push: 'b' }, { pop: true }, { push: 'c' }]).served).toEqual(['b']);
  const pz = servingPuzzle(makeRng(1), 3, 0);
  // With no pops in the middle, plates come off in the reverse of how they went on.
  const pushed = pz.note![0].split(' · ').map((x) => x.replace('push ', ''));
  const order = pz.groups.map((g) => pz.tiles.find((t) => t.id === g[0])!.label.split(' ')[0]);
  expect(order).toEqual([...pushed].reverse());
});

test('one bubble pass moves the tallest to the back and keeps everyone', () => {
  for (let seed = 1; seed <= 100; seed++) {
    const line = makeRng(seed).shuffle([1, 2, 3, 4, 5, 6, 7]);
    const after = onePass(line).line;
    expect(after[after.length - 1]).toBe(7);
    expect([...after].sort()).toEqual([...line].sort());
  }
  expect(onePass([3, 1, 4, 2]).swaps).toEqual([
    [3, 1],
    [4, 2],
  ]);
});

test('towns are connected and the BFS distances are shortest paths', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const town = makeTown(makeRng(seed), 5);
    const { dist } = ripple(town);
    for (const p of town.places) expect(dist[p]).toBeGreaterThan(0);
    // No road ever joins two places more than one ripple apart.
    for (const [a, b] of town.roads) expect(Math.abs(dist[a] - dist[b])).toBeLessThanOrEqual(1);
  }
});

test('stack-or-queue rounds always mix both answers', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const kinds = new Set(kindRules.newRound(makeRng(seed), 5).qs.map((q) => q.answer));
    expect(kinds.size).toBe(2);
  }
  expect(SCENES.filter((s) => s.kind === 'stack').length).toBeGreaterThanOrEqual(4);
  expect(SCENES.filter((s) => s.kind === 'queue').length).toBeGreaterThanOrEqual(4);
});
