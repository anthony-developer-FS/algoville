import {
  MAX_FAILS, emptyProgress, loadProgress, markCleared, markWatched, migrateV1, parseV2, recordQuiz, replayEarly, starsFor,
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

  it('recordQuiz rotates rounds and counts failed rounds in a row', () => {
    const at = '2026-12-25T00:00:00.000Z';
    const r = (round: number) => ({ round, total: 3, roundCount: 3, at });
    const a = recordQuiz(emptyProgress(), 'stack', 1, r(0));
    const b = recordQuiz(a.progress, 'stack', 2, r(1));
    expect(b.progress.stops.stack).toMatchObject({ fails: 2, nextRound: 2 });
    const c = recordQuiz(b.progress, 'stack', 0, r(2));
    expect(c.progress.stops.stack).toMatchObject({ fails: MAX_FAILS, nextRound: 0 });
    expect(c.progress.stops.stack.log?.map((t) => t.score)).toEqual([1, 2, 0]);
    // a perfect round clears the streak
    expect(recordQuiz(b.progress, 'stack', 3, r(2)).progress.stops.stack.fails).toBe(0);
  });

  it('watching the scene again lifts a quiz lockout without paying XP twice', () => {
    const watched = markWatched(emptyProgress(), 'stack').progress;
    const locked = { ...watched, stops: { stack: { ...watched.stops.stack, fails: MAX_FAILS } } };
    const again = markWatched(locked, 'stack');
    expect(again.gain).toBe(0);
    expect(again.progress.stops.stack.fails).toBe(0);
  });

  it('parseV2 keeps quiz tries and drops malformed ones', () => {
    const raw = JSON.stringify({ version: 2, xp: 0, stops: { stack: { fails: 2, nextRound: 1, log: [{ at: 'x', round: 0, score: 1, total: 3 }, { bad: true }] } } });
    expect(parseV2(raw)?.stops.stack).toEqual({ fails: 2, nextRound: 1, log: [{ at: 'x', round: 0, score: 1, total: 3 }] });
  });

  it('stars count watched, cleared and perfect quiz', () => {
    expect(starsFor({ watched: true, cleared: true, best: 3 }, 3)).toBe(3);
    expect(starsFor({ watched: true, best: 3 }, 3)).toBe(2);
    expect(starsFor(undefined, 3)).toBe(0);
  });
});

describe('replayEarly (events that fired before the save finished loading)', () => {
  it('applies early events on top of the loaded save, so no XP is dropped', () => {
    const loaded = migrateV1(v1, totals);
    const p = replayEarly(loaded, [(q) => markCleared(q, 'sort'), (q) => markWatched(q, 'queue')]);
    expect(p.xp).toBe(70 + 30 + 20);
    expect(p.stops.stack).toEqual(loaded.stops.stack);
    expect(p.stops.sort.cleared).toBe(true);
  });

  it('still gives XP only once when the save already had it', () => {
    const loaded = markWatched(emptyProgress(), 'stack').progress;
    const p = replayEarly(loaded, [(q) => markWatched(q, 'stack')]);
    expect(p.xp).toBe(20);
  });

  it('returns the loaded save unchanged when nothing fired early', () => {
    const loaded = migrateV1(v1, totals);
    expect(replayEarly(loaded, [])).toBe(loaded);
  });
});
