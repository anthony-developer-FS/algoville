import { makeRng } from '../../../game/rng';
import type { PickQ } from '../../pick/rules';
import {
  lastInRowQuestion,
  numberToSeatQuestion,
  sameRowQuestion,
  seatSpotterRules,
  seatToNumberQuestion,
  ticketMachineRules,
  totalSeatsQuestion,
  whereIsQuestion,
  whichRowQuestion,
  whoSitsQuestion,
} from '../practice';

const makers = { whoSitsQuestion, whereIsQuestion, totalSeatsQuestion, sameRowQuestion, numberToSeatQuestion, seatToNumberQuestion, whichRowQuestion, lastInRowQuestion };

function wellFormed(q: PickQ) {
  const ids = q.options.map((o) => o.id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(ids).toContain(q.answer);
  expect(q.options.length).toBe(3);
  if (q.tiles) {
    expect(q.tiles.dir).toBe('grid');
    expect(q.tiles.items.length % q.tiles.width!).toBe(0);
    expect(q.tiles.width).toBeLessThanOrEqual(6);
  }
}

test.each(Object.entries(makers))('%s: one right answer among three distinct options', (_, make) => {
  for (let seed = 1; seed <= 300; seed++) wellFormed(make(makeRng(seed)));
});

test('who sits: the answer is the guest at row, seat, and the swapped seat is offered as the trap', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const q = whoSitsQuestion(makeRng(seed));
    const [, r, c] = q.prompt.match(/row (\d+), seat (\d+)/)!.map(Number);
    const w = q.tiles!.width!;
    expect(q.answer).toBe(q.tiles!.items[r * w + c]);
    expect(q.options.map((o) => o.id)).toContain(q.tiles!.items[c * w + r]);
  }
});

test('ticket numbers: row = n ÷ width, seat = remainder', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const q = numberToSeatQuestion(makeRng(seed));
    const w = Number(q.prompt.match(/rows of (\d+) seats/)![1]);
    const n = Number(q.prompt.match(/ticket (\d+)/)![1]);
    expect(q.answer).toBe(`${Math.floor(n / w)}-${n % w}`);
  }
  for (let seed = 1; seed <= 200; seed++) {
    const q = seatToNumberQuestion(makeRng(seed));
    const w = Number(q.prompt.match(/has (\d+) seats/)![1]);
    const [, r, c] = q.prompt.match(/row (\d+), seat (\d+)/)!.map(Number);
    expect(q.answer).toBe(String(r * w + c));
  }
});

test('rounds have the requested size', () => {
  for (let seed = 1; seed <= 50; seed++) {
    expect(seatSpotterRules.newRound(makeRng(seed), 4).qs).toHaveLength(4);
    expect(ticketMachineRules.newRound(makeRng(seed), 4).qs).toHaveLength(4);
  }
});
