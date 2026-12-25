import { zoneAt } from '../drag';

test('zoneAt finds the zone under the pointer, edges included, and null outside', () => {
  const zones: [string, { x: number; y: number; w: number; h: number }][] = [
    ['o1', { x: 10, y: 10, w: 100, h: 50 }],
    ['n', { x: 10, y: 70, w: 100, h: 50 }],
  ];
  expect(zoneAt(zones, 50, 30)).toBe('o1');
  expect(zoneAt(zones, 110, 120)).toBe('n');
  expect(zoneAt(zones, 50, 65)).toBeNull();
  expect(zoneAt(zones, 200, 30)).toBeNull();
  expect(zoneAt([], 0, 0)).toBeNull();
});
