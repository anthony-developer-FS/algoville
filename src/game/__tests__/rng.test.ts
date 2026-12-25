import { makeRng } from '../rng';

test('same seed gives same sequence', () => {
  const a = makeRng(42), b = makeRng(42);
  expect([a.next(), a.next(), a.int(1, 6)]).toEqual([b.next(), b.next(), b.int(1, 6)]);
});
test('int stays inside inclusive bounds', () => {
  const r = makeRng(1);
  for (let i = 0; i < 500; i++) { const v = r.int(3, 5); expect(v).toBeGreaterThanOrEqual(3); expect(v).toBeLessThanOrEqual(5); }
});
test('shuffle keeps the same items and does not mutate', () => {
  const xs = [1, 2, 3, 4, 5]; const out = makeRng(7).shuffle(xs);
  expect([...out].sort()).toEqual(xs); expect(xs).toEqual([1, 2, 3, 4, 5]);
});
