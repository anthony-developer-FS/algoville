import { makeRng } from '../../../game/rng';
import { bigCartonQuestion, findQuestion, lastSlotQuestion, readQuestion, removeQuestion, removeSlides, slideRules, spotRules, squeezeQuestion, squeezeSlides } from '../practice';
import type { PickQ } from '../../pick/rules';

const makers = { readQuestion, findQuestion, lastSlotQuestion, squeezeQuestion, removeQuestion, bigCartonQuestion };

function wellFormed(q: PickQ) {
  const ids = q.options.map((o) => o.id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(ids).toContain(q.answer);
  expect(q.options.length).toBeGreaterThanOrEqual(2);
}

test('slide counts: squeezing moves every egg from the slot on, removing moves every egg after it', () => {
  expect(squeezeSlides(5, 0)).toBe(5);
  expect(squeezeSlides(5, 2)).toBe(3);
  expect(squeezeSlides(5, 5)).toBe(0);
  expect(removeSlides(5, 0)).toBe(4);
  expect(removeSlides(5, 4)).toBe(0);
});

test.each(Object.entries(makers))('%s: one right answer among distinct options', (_, make) => {
  for (let seed = 1; seed <= 300; seed++) wellFormed(make(makeRng(seed)));
});

test('reading eggs[i] always offers the counted-from-1 neighbour as a trap', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const q = readQuestion(makeRng(seed));
    const i = Number(q.prompt.match(/eggs\[(\d+)\]/)![1]);
    expect(q.answer).toBe(q.tiles!.items[i]);
    expect(q.options.map((o) => o.id)).toContain(q.tiles!.items[i - 1]);
  }
});

test('rounds have the requested size', () => {
  for (let seed = 1; seed <= 50; seed++) {
    expect(spotRules.newRound(makeRng(seed), 4).qs).toHaveLength(4);
    expect(slideRules.newRound(makeRng(seed), 4).qs).toHaveLength(4);
  }
});
