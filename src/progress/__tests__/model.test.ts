import {
  emptyProgress, loadProgress, markCleared, markWatched, migrateV1, parseV2, recordQuiz, starsFor,
} from '../model';

const v1 = '{"xp":70,"lessons":{"stack":{"watched":true,"best":3}}}';
const totals = { stack: 3 };

describe('progress model', () => {
  it('migrateV1 keeps xp, watched and best', () => {
    const p = migrateV1(v1, totals);
    expect(p.xp).toBe(70);
    expect(p.stops.stack).toEqual({ watched: true, best: 3, legacyStars: 3 });
  });

  it('a v1 player never loses stars', () => {
    const p = migrateV1(v1, totals);
    expect(starsFor(p.stops.stack, 3)).toBe(3);
  });

  it('v1 two-of-three quiz gives legacy 2 stars', () => {
    const p = migrateV1('{"xp":0,"lessons":{"stack":{"watched":true,"best":2}}}', totals);
    expect(p.stops.stack.legacyStars).toBe(2);
  });

  it('corrupt input falls back safely', () => {
    expect(parseV2('{not json')).toBeNull();
    expect(migrateV1('[]', {})).toEqual(emptyProgress());
    const p = parseV2('{"version":2,"xp":"lots","stops":{"stack":{"watched":"yes"}}}');
    expect(p?.xp).toBe(0);
    expect(p?.stops.stack.watched).toBeUndefined();
  });

  it('valid v2 wins over v1', () => {
    const v2 = JSON.stringify({ version: 2, xp: 5, stops: {} });
    const r = loadProgress(v2, v1, totals);
    expect(r.migrated).toBe(false);
    expect(r.progress.xp).toBe(5);
  });

  it('migration does not double xp', () => {
    const m = migrateV1(v1, totals);
    const r = loadProgress(JSON.stringify(m), v1, totals);
    expect(r.progress.xp).toBe(70);
    expect(loadProgress(null, v1, totals).migrated).toBe(true);
  });

  it('xp is granted once', () => {
    const a = markWatched(emptyProgress(), 'stack');
    const b = markWatched(a.progress, 'stack');
    expect([a.gain, b.gain]).toEqual([20, 0]);
    const c = markCleared(emptyProgress(), 'stack');
    const d = markCleared(c.progress, 'stack');
    expect([c.gain, d.gain]).toEqual([30, 0]);
    expect(d.progress.xp).toBe(30);
  });

  it('recordQuiz pays 10 per improvement', () => {
    const a = recordQuiz(emptyProgress(), 'stack', 2);
    const b = recordQuiz(a.progress, 'stack', 3);
    const c = recordQuiz(b.progress, 'stack', 1);
    expect([a.gain, b.gain, c.gain]).toEqual([20, 10, 0]);
    expect(c.progress.stops.stack.best).toBe(3);
  });

  it('stars count watched, cleared and perfect quiz', () => {
    expect(starsFor({ watched: true, cleared: true, best: 3 }, 3)).toBe(3);
    expect(starsFor({ watched: true, best: 3 }, 3)).toBe(2);
    expect(starsFor(undefined, 3)).toBe(0);
  });
});
