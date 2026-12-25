import { HOODS, STOPS, stopsIn, isBuilt, nextSuggested, bonusOpen } from '../catalog';
import { BUILT_IDS, LESSONS } from '../lessons';

const main = () => STOPS.filter((s) => s.hood !== 'bonus' && s.kind !== 'intro');

test('catalog has 15 ds and 15 algo in the main town', () => {
  expect(main().filter((s) => s.kind === 'ds')).toHaveLength(15);
  expect(main().filter((s) => s.kind === 'algo')).toHaveLength(15);
  expect(stopsIn('bonus')).toHaveLength(4);
  expect(HOODS).toHaveLength(8);
});

test('ids are unique and existing lesson ids are kept', () => {
  const ids = STOPS.map((s) => s.id);
  expect(new Set(ids).size).toBe(ids.length);
  for (const id of ['stack', 'queue', 'linked', 'sort', 'binary', 'graph']) expect(ids).toContain(id);
});

test('every lesson is in the catalog', () => {
  const ids = STOPS.map((s) => s.id);
  for (const l of LESSONS) expect(ids).toContain(l.id);
  expect(isBuilt('stack', BUILT_IDS)).toBe(true);
  expect(isBuilt('hash-hotel', BUILT_IDS)).toBe(true);
  expect(isBuilt('fruit-stand', BUILT_IDS)).toBe(false);
});

test('the Racetrack is suggested first (spec §5.2)', () => {
  expect(nextSuggested(() => false, BUILT_IDS)?.id).toBe('racetrack');
  expect(isBuilt('racetrack', BUILT_IDS)).toBe(true);
});

test('nextSuggested skips done and unbuilt stops', () => {
  expect(nextSuggested((id) => id === 'racetrack', BUILT_IDS)?.id).toBe('egg-market');
  expect(nextSuggested((id) => id === 'racetrack' || id === 'egg-market', BUILT_IDS)?.id).toBe('bus-depot');
  expect(nextSuggested((id) => ['racetrack', 'egg-market', 'bus-depot'].includes(id), BUILT_IDS)?.id).toBe('theater');
  expect(nextSuggested((id) => ['racetrack', 'egg-market', 'bus-depot', 'theater'].includes(id), BUILT_IDS)?.id).toBe('mail-street');
  expect(nextSuggested((id) => ['racetrack', 'egg-market', 'bus-depot', 'theater', 'mail-street', 'binary'].includes(id), BUILT_IDS)?.id).toBe('hash-hotel');
  const done = new Set(['racetrack', 'egg-market', 'bus-depot', 'theater', 'mail-street', 'binary', 'hash-hotel', 'sort']);
  expect(nextSuggested((id) => done.has(id), BUILT_IDS)?.id).toBe('linked');
  expect(nextSuggested(() => true, BUILT_IDS)).toBeNull();
});

test('bonus opens only after all 30', () => {
  const ids = main().map((s) => s.id);
  expect(bonusOpen((id) => ids.slice(0, 29).includes(id))).toBe(false);
  expect(bonusOpen((id) => ids.includes(id))).toBe(true);
});

test('the catalog is pure: loading it never loads the lessons', () => {
  jest.isolateModules(() => {
    jest.doMock('../lessons', () => {
      throw new Error('catalog.ts imported lessons.ts');
    });
    const cat = require('../catalog');
    expect(cat.isBuilt('stack', new Set())).toBe(false);
  });
});
