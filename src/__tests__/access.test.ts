import { isStopUnlocked, FREE_STOPS, GATE_ON } from '../access';

test('gate', () => {
  expect(GATE_ON).toBe(false);
  expect(FREE_STOPS).toHaveLength(6);
  expect(isStopUnlocked('hash-hotel', false, false)).toBe(true);
  expect(isStopUnlocked('hash-hotel', false, true)).toBe(false);
  expect(isStopUnlocked('binary', false, true)).toBe(true);
  expect(isStopUnlocked('hash-hotel', true, true)).toBe(true);
});
