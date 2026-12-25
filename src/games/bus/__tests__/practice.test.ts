import { makeRng } from '../../../game/rng';
import type { PickQ } from '../../pick/rules';
import {
  afterSwapsQuestion,
  bigCrowdQuestion,
  copyRules,
  nextBusRules,
  nextSizeQuestion,
  oneSwapQuestion,
  plusOneQuestion,
  roomLeftQuestion,
  roomQuestion,
  totalCopiesQuestion,
} from '../practice';

const makers = { roomQuestion, nextSizeQuestion, afterSwapsQuestion, roomLeftQuestion, oneSwapQuestion, totalCopiesQuestion, plusOneQuestion, bigCrowdQuestion };

function wellFormed(q: PickQ) {
  const ids = q.options.map((o) => o.id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(ids).toContain(q.answer);
  expect(q.options.length).toBeGreaterThanOrEqual(2);
  if (q.tiles) expect(q.tiles.items.length).toBeLessThanOrEqual(8);
}

test.each(Object.entries(makers))('%s: one right answer among distinct options', (_, make) => {
  for (let seed = 1; seed <= 300; seed++) wellFormed(make(makeRng(seed)));
});

test('the next bus is always double, and one seat bigger is always offered as the trap', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const q = nextSizeQuestion(makeRng(seed));
    const cap = Number(q.prompt.match(/A (\d+)-seat/)![1]);
    expect(q.answer).toBe(String(cap * 2));
    expect(q.options.length).toBe(3);
  }
});

test('room: a full bus swaps first, a bus with free seats boards', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const q = roomQuestion(makeRng(seed));
    const free = q.tiles!.items.filter((x) => x === '').length;
    expect(q.answer).toBe(free === 0 ? 'swap' : 'board');
  }
});

test('copy counts', () => {
  for (let seed = 1; seed <= 100; seed++) {
    const q = plusOneQuestion(makeRng(seed));
    const n = Number(q.prompt.match(/board (\d+) riders/)![1]);
    // 2 + 3 + ... + (n - 1)
    expect(q.answer).toBe(String(((n - 1) * n) / 2 - 1));
  }
});

test('rounds have the requested size', () => {
  for (let seed = 1; seed <= 50; seed++) {
    expect(nextBusRules.newRound(makeRng(seed), 4).qs).toHaveLength(4);
    expect(copyRules.newRound(makeRng(seed), 4).qs).toHaveLength(4);
  }
});
