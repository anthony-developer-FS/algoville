import { makeRng } from '../../../game/rng';
import type { PickQ } from '../../pick/rules';
import {
  bestWorstQuestion,
  checkCounterRules,
  checksToFindQuestion,
  doubledQuestion,
  keepGoingQuestion,
  missingChecksQuestion,
  notHereQuestion,
  stopOrGoRules,
  stopQuestion,
  whereToStartQuestion,
} from '../practice';

const makers = { checksToFindQuestion, missingChecksQuestion, bestWorstQuestion, doubledQuestion, stopQuestion, keepGoingQuestion, notHereQuestion, whereToStartQuestion };

function wellFormed(q: PickQ) {
  const ids = q.options.map((o) => o.id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(new Set(q.options.map((o) => o.label)).size).toBe(ids.length);
  expect(ids).toContain(q.answer);
  expect(q.options.length).toBe(3);
  if (q.tiles) {
    expect(q.tiles.dir).toBe('slots');
    expect(q.tiles.items.length).toBeLessThanOrEqual(8);
  }
}

test.each(Object.entries(makers))('%s: one right answer among three distinct options', (_, make) => {
  for (let seed = 1; seed <= 300; seed++) wellFormed(make(makeRng(seed)));
});

test('checks to find: the box number plus one', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const q = checksToFindQuestion(makeRng(seed));
    const who = q.prompt.match(/until (\w+)'s letter/)![1];
    expect(q.answer).toBe(String(q.tiles!.items.indexOf(who) + 1));
  }
});

test('a missing letter costs the whole street', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const q = missingChecksQuestion(makeRng(seed));
    const who = q.prompt.match(/^(\w+)'s letter/)![1];
    expect(q.tiles!.items).not.toContain(who);
    expect(q.answer).toBe(String(q.tiles!.items.length));
  }
});

test('stop or go: stop on a find, open the next closed box otherwise, "not here" only when all are open', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const rng = makeRng(seed);
    const stop = stopQuestion(rng);
    const who = stop.prompt.match(/for (\w+)'s letter/)![1];
    expect(stop.tiles!.items[stop.tiles!.items.indexOf('?') - 1]).toBe(who);
    expect(stop.answer).toBe('stop');

    const go = keepGoingQuestion(rng);
    const want = go.prompt.match(/for (\w+)'s letter/)![1];
    const firstClosed = go.tiles!.items.indexOf('?');
    expect(go.tiles!.items.slice(0, firstClosed)).not.toContain(want);
    expect(go.answer).toBe(`open-${firstClosed}`);

    const none = notHereQuestion(rng);
    expect(none.tiles!.items).not.toContain('?');
    expect(none.answer).toBe('none');
  }
});

test('rounds have the requested size', () => {
  for (let seed = 1; seed <= 50; seed++) {
    expect(checkCounterRules.newRound(makeRng(seed), 4).qs).toHaveLength(4);
    expect(stopOrGoRules.newRound(makeRng(seed), 4).qs).toHaveLength(4);
  }
});
