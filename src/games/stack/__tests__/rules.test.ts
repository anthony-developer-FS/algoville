import { makeRng } from '../../../game/rng';
import { dinerRules, randomOps, simulate, type DinerState } from '../rules';

const SIZE = 6;

function playHints(s: DinerState) {
  let moves = 0;
  while (!s.finished) {
    const v = dinerRules.play(s, dinerRules.hint(s));
    expect(v.ok).toBe(true);
    if (!v.ok) throw new Error(v.why);
    s = v.state;
    moves++;
    expect(moves).toBeLessThanOrEqual(2 * SIZE);
  }
  return { s, moves };
}

const base = (over: Partial<DinerState>): DinerState => ({
  arrivals: ['berry', 'banana', 'kiwi', 'choc'],
  next: 0,
  pile: [],
  ticket: ['banana', 'kiwi', 'choc', 'berry'],
  served: 0,
  tallest: 0,
  finished: false,
  ...over,
});

test('simulate: push and pop follow last in, first out', () => {
  expect(simulate(['a', 'b', 'c'], ['push', 'push', 'pop', 'push', 'pop', 'pop'])).toEqual({ out: ['b', 'c', 'a'], tallest: 2 });
});

test('random push/pop orders are worth playing: tall enough, and serving starts before the kitchen is empty', () => {
  for (let seed = 1; seed <= 400; seed++) {
    const ops = randomOps(makeRng(seed), SIZE);
    expect(ops.filter((o) => o === 'push')).toHaveLength(SIZE);
    expect(ops.filter((o) => o === 'pop')).toHaveLength(SIZE);
    let h = 0;
    let tallest = 0;
    for (const o of ops) {
      h += o === 'push' ? 1 : -1;
      expect(h).toBeGreaterThanOrEqual(0);
      tallest = Math.max(tallest, h);
    }
    expect(tallest).toBeGreaterThanOrEqual(3);
    expect(ops.indexOf('pop')).toBeLessThan(ops.lastIndexOf('push'));
  }
});

test('new rounds: distinct plates, and the ticket is the same plates in another order', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const s = dinerRules.newRound(makeRng(seed), SIZE);
    expect(s.arrivals).toHaveLength(SIZE);
    expect(new Set(s.arrivals).size).toBe(SIZE);
    expect([...s.ticket].sort()).toEqual([...s.arrivals].sort());
    // never "stack them all, then serve them all"
    expect(s.ticket).not.toEqual([...s.arrivals].reverse());
  }
});

test('following hints serves every ticket in exactly 2n moves, and the pile reaches 3 plates', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const { s, moves } = playHints(dinerRules.newRound(makeRng(seed), SIZE));
    expect(moves).toBe(2 * SIZE);
    expect(s.served).toBe(SIZE);
    expect(s.pile).toEqual([]);
    expect(s.tallest).toBeGreaterThanOrEqual(3);
  }
});

test('the hinted move is the only right move at every turn', () => {
  for (let seed = 1; seed <= 120; seed++) {
    let s = dinerRules.newRound(makeRng(seed), SIZE);
    while (!s.finished) {
      const h = dinerRules.hint(s);
      const other = h.kind === 'stack' ? { kind: 'serve' as const } : { kind: 'stack' as const };
      expect(dinerRules.play(s, other).ok).toBe(false);
      const v = dinerRules.play(s, h);
      if (!v.ok) throw new Error(v.why);
      s = v.state;
    }
  }
});

test('reaching under the top is a mistake, tapping the top plate serves it', () => {
  const s = base({ next: 2, pile: ['banana', 'berry'] });
  const under = dinerRules.play(s, { kind: 'reach', depth: 1 });
  expect(under.ok).toBe(false);
  if (!under.ok) expect(under.why).toMatch(/only take the top/);
  const top = dinerRules.play(s, { kind: 'reach', depth: 0 });
  expect(top.ok).toBe(true);
  if (top.ok) expect(top.state.pile).toEqual(['berry']);
});

test('serving a flavor that is not next on the ticket is a mistake, and says if the order is still in the kitchen', () => {
  const v = dinerRules.play(base({ next: 1, pile: ['berry'] }), { kind: 'serve' });
  expect(v.ok).toBe(false);
  if (!v.ok) expect(v.why).toMatch(/still in the kitchen/);
});

test('burying the plate the next customer wants is a mistake', () => {
  const v = dinerRules.play(base({ next: 2, pile: ['banana', 'berry'] }), { kind: 'stack' });
  expect(v.ok).toBe(false);
  if (!v.ok) expect(v.why).toMatch(/buried/);
});

test('serving from an empty pile, or stacking from an empty kitchen, is a mistake', () => {
  expect(dinerRules.play(base({}), { kind: 'serve' }).ok).toBe(false);
  const empty = base({ next: 4, pile: ['berry', 'choc'], served: 2 });
  expect(dinerRules.play(empty, { kind: 'stack' }).ok).toBe(false);
});

test('the last serve finishes the round', () => {
  const v = dinerRules.play(base({ next: 4, pile: ['berry'], served: 3 }), { kind: 'serve' });
  expect(v.ok && v.done && v.state.finished).toBe(true);
});
