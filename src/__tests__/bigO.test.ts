import { raceBars, steps } from '../bigO';

test('steps', () => {
  expect(steps('o1', 1_000_000)).toBe(1);
  expect(steps('logn', 1_000_000)).toBe(20);   // matches Locker Hall copy "about 20 peeks"
  expect(steps('logn', 1000)).toBe(10);
  expect(steps('n', 1000)).toBe(1000);
  expect(steps('n2', 1000)).toBe(1_000_000);
  expect(steps('nlogn', 1024)).toBe(10240);
});
test('raceBars scales to the slowest runner', () => {
  const bars = raceBars(['n', 'n2'], 10);
  expect(bars.map((b) => b.fraction)).toEqual([0.1, 1]);
});
test('raceBars never returns NaN when every runner has 0 steps', () => {
  const bars = raceBars(['n', 'n2'], 0);
  expect(bars.map((b) => b.fraction)).toEqual([0, 0]);
});
