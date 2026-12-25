import { makeRng } from '../../../game/rng';
import { RIDERS, aboard, busRules, copiesFor, type BusState } from '../rules';

const SIZE = 7;
const [ava, ben, cleo, dev, eli] = RIDERS;

function playHints(s: BusState) {
  let moves = 0;
  while (!s.finished) {
    const v = busRules.play(s, busRules.hint(s));
    if (!v.ok) throw new Error(v.why);
    s = v.state;
    expect(++moves).toBeLessThan(40);
  }
  return s;
}

/** A full 2-seat bus (Ava, Ben) with Cleo, Dev and Eli waiting. */
const start = (): BusState => ({
  cap: 2,
  seats: [ava, ben],
  curb: [cleo, dev, eli],
  next: null,
  copies: 0,
  copiesTotal: 0,
  swaps: [],
  startCap: 2,
  riders: 5,
  finished: false,
});

function ok(s: BusState, ...moves: Parameters<typeof busRules.play>[1][]): BusState {
  for (const m of moves) {
    const v = busRules.play(s, m);
    if (!v.ok) throw new Error(v.why);
    s = v.state;
  }
  return s;
}

test('copiesFor: doubling copies far less than growing by one', () => {
  expect(copiesFor(2, 5, (c) => c * 2)).toBe(6); // 2 + 4
  expect(copiesFor(1, 9, (c) => c * 2)).toBe(15); // 1 + 2 + 4 + 8
  expect(copiesFor(2, 5, (c) => c + 1)).toBe(9); // 2 + 3 + 4
  expect(copiesFor(1, 1000, (c) => c * 2)).toBe(1023);
  expect(copiesFor(1, 1000, (c) => c + 1)).toBe(499500);
  expect(copiesFor(4, 4, (c) => c * 2)).toBe(0);
});

test('new rounds: a full bus, riders waiting, and at most 8 seats by the end', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const s = busRules.newRound(makeRng(seed), SIZE);
    expect(aboard(s)).toBe(s.cap);
    expect(s.curb.length).toBeGreaterThanOrEqual(3);
    expect(s.riders).toBeGreaterThanOrEqual(5);
    expect(s.riders).toBeLessThanOrEqual(7);
    const ids = [...s.seats, ...s.curb].map((r) => r!.id);
    expect(new Set(ids).size).toBe(s.riders);
  }
});

test('following hints boards everyone, doubling each time, with the copies the formula predicts', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const s = busRules.newRound(makeRng(seed), SIZE);
    const end = playHints(s);
    expect(end.curb).toHaveLength(0);
    expect(aboard(end)).toBe(s.riders);
    expect(end.cap).toBeLessThanOrEqual(8);
    expect(end.swaps.every((w) => w.to === w.from * 2 && w.copies === w.from)).toBe(true);
    expect(end.copiesTotal).toBe(copiesFor(s.startCap, s.riders, (c) => c * 2));
    expect(end.swaps.length).toBeGreaterThanOrEqual(2);
  }
});

test('a swap: double the seats, move each rider to the same seat number, then the big bus takes over', () => {
  let s = ok(start(), { k: 'grow', cap: 4 });
  expect(s.next?.cap).toBe(4);
  s = ok(s, { k: 'move', seat: 1 });
  expect(s.next?.seats[1]).toBe(ben);
  expect(s.copies).toBe(1);
  s = ok(s, { k: 'move', seat: 0 });
  expect(s.next).toBeNull();
  expect(s.cap).toBe(4);
  expect(s.seats).toEqual([ava, ben, null, null]);
  expect(s.swaps).toEqual([{ from: 2, to: 4, copies: 2 }]);
  s = ok(s, { k: 'board' });
  expect(s.seats[2]).toBe(cleo);
});

describe('mistakes', () => {
  test('boarding a full bus is boarding before the swap', () => {
    const v = busRules.play(start(), { k: 'board' });
    expect(v.ok).toBe(false);
    if (!v.ok) expect(v.why).toContain('Swap to a bigger bus before Cleo');
  });

  test('boarding while riders are still moving over', () => {
    const s = ok(start(), { k: 'grow', cap: 4 }, { k: 'move', seat: 0 });
    const v = busRules.play(s, { k: 'board' });
    expect(v.ok).toBe(false);
    if (!v.ok) expect(v.why).toContain('1 rider is still on the old bus');
  });

  test('one seat bigger is called out, with the doubled size', () => {
    const v = busRules.play(start(), { k: 'grow', cap: 3 });
    expect(v.ok).toBe(false);
    if (!v.ok) {
      expect(v.why).toContain('full again after one more rider');
      expect(v.why).toContain('4 seats');
    }
  });

  test('swapping while there are free seats', () => {
    const s = ok(start(), { k: 'grow', cap: 4 }, { k: 'move', seat: 0 }, { k: 'move', seat: 1 });
    const v = busRules.play(s, { k: 'grow', cap: 8 });
    expect(v.ok).toBe(false);
    if (!v.ok) expect(v.why).toContain('2 free seats');
  });

  test('moving a rider with no bigger bus, or from an empty seat', () => {
    expect(busRules.play(start(), { k: 'move', seat: 0 }).ok).toBe(false);
    const s = ok(start(), { k: 'grow', cap: 4 }, { k: 'move', seat: 0 });
    const v = busRules.play(s, { k: 'move', seat: 0 });
    expect(v.ok).toBe(false);
    if (!v.ok) expect(v.why).toContain('empty');
  });

  test('nothing moves once everyone is aboard', () => {
    const end = playHints(start());
    expect(busRules.play(end, { k: 'board' }).ok).toBe(false);
  });
});

test('instructions follow the bus', () => {
  expect(busRules.instruction(start())).toBe('Cleo is waiting. Seats taken: 2 of 2.');
  expect(busRules.instruction(ok(start(), { k: 'grow', cap: 4 }))).toContain('4-seat bus');
  expect(busRules.instruction(playHints(start()))).toBe('Everyone is aboard!');
});

test('every rider has their own first letter, so color is never the only signal', () => {
  const firsts = RIDERS.map((r) => r.name[0]);
  expect(new Set(firsts).size).toBe(RIDERS.length);
});
