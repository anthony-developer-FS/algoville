import { makeRng } from '../../../game/rng';
import { EGGS, eggRules, type EggState } from '../rules';

const SIZE = 8;
const [brown, white, blue, gold, mint, pink] = EGGS;

function playHints(s: EggState) {
  let moves = 0;
  while (!s.finished) {
    const v = eggRules.play(s, eggRules.hint(s));
    if (!v.ok) throw new Error(v.why);
    s = v.state;
    expect(++moves).toBeLessThan(30);
  }
  return s;
}

/** Brown, White, Blue, Gold, Mint in slots 0 to 4. Orders: slot 3, squeeze Pink into slot 1, slot 4. */
const start = (): EggState => ({
  slots: [brown, white, blue, gold, mint, null, null, null],
  orders: [
    { kind: 'get', slot: 3 },
    { kind: 'insert', slot: 1, egg: pink },
    { kind: 'get', slot: 4 },
  ],
  k: 0,
  hole: null,
  slides: 0,
  served: [],
  slidesPer: [],
  finished: false,
});

function at(k: number): EggState {
  let s = start();
  while (s.k < k) {
    const v = eggRules.play(s, eggRules.hint(s));
    if (!v.ok) throw new Error(v.why);
    s = v.state;
  }
  return s;
}

test('new rounds: room to spare, a squeeze that moves at least two eggs, and a later order for an egg that slid', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const s = eggRules.newRound(makeRng(seed), SIZE);
    expect(s.slots).toHaveLength(SIZE);
    const count = s.slots.filter(Boolean).length;
    expect(s.slots.slice(0, count).every(Boolean)).toBe(true);
    expect(count).toBeLessThan(SIZE);
    const [g1, ins, g2] = s.orders;
    expect(g1.kind).toBe('get');
    expect(ins.kind).toBe('insert');
    expect(g2.kind).toBe('get');
    expect(g1.slot).toBeLessThan(count);
    expect(count - ins.slot).toBeGreaterThanOrEqual(2);
    expect(g2.slot).toBeGreaterThan(ins.slot);
    expect(g2.slot).toBeLessThanOrEqual(count);
    if (ins.kind === 'insert') expect(s.slots.some((e) => e?.id === ins.egg.id)).toBe(false);
  }
});

test('following hints fills every order, sliding exactly the eggs after the slot', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const s = eggRules.newRound(makeRng(seed), SIZE);
    const count = s.slots.filter(Boolean).length;
    const ins = s.orders[1];
    const end = playHints(s);
    expect(end.slidesPer).toEqual([count - ins.slot]);
    expect(end.served).toHaveLength(2);
    expect(end.slots.filter(Boolean)).toHaveLength(count + 1);
    if (ins.kind === 'insert') expect(end.slots[ins.slot]).toBe(ins.egg);
  }
});

test('a get order hands over the egg in that slot', () => {
  const v = eggRules.play(start(), 3);
  expect(v.ok).toBe(true);
  if (v.ok) {
    expect(v.state.served).toEqual([gold]);
    expect(v.state.k).toBe(1);
    expect(v.state.hole).toBe(5);
  }
});

test('after the squeeze, the eggs that slid answer to new slot numbers', () => {
  const end = playHints(start());
  expect(end.slots.slice(0, 6).map((e) => e!.name)).toEqual(['Brown', 'Pink', 'White', 'Aqua', 'Gold', 'Mint']);
  expect(end.served.map((e) => e.name)).toEqual(['Gold', 'Gold']);
});

describe('mistakes', () => {
  test('counting from 1 is called out', () => {
    const v = eggRules.play(start(), 2);
    expect(v.ok).toBe(false);
    if (!v.ok) expect(v.why).toContain('count from 0');
  });

  test('another wrong slot names the right one', () => {
    const v = eggRules.play(start(), 0);
    expect(v.ok).toBe(false);
    if (!v.ok) expect(v.why).toContain('slot 3');
    expect(eggRules.play(start(), 6).ok).toBe(false);
  });

  test('sliding an egg with a neighbour in the way would crush it', () => {
    const s = at(1);
    const v = eggRules.play(s, 2);
    expect(v.ok).toBe(false);
    if (!v.ok) {
      expect(v.why).toContain('crush');
      expect(v.why).toContain('slot 4');
    }
    // Tapping the target slot before it's empty is the same crush.
    expect(eggRules.play(s, 1).ok).toBe(false);
  });

  test('eggs left of the slot stay put, and empty slots do nothing', () => {
    const s = at(1);
    const left = eggRules.play(s, 0);
    expect(left.ok).toBe(false);
    if (!left.ok) expect(left.why).toContain('stays put');
    const empty = eggRules.play(s, 6);
    expect(empty.ok).toBe(false);
    if (!empty.ok) expect(empty.why).toContain('empty');
  });

  test('slides go from the end, then the open slot takes the new egg', () => {
    let s = at(1);
    for (const i of [4, 3, 2, 1]) {
      const v = eggRules.play(s, i);
      if (!v.ok) throw new Error(v.why);
      s = v.state;
    }
    expect(s.hole).toBe(1);
    expect(s.slides).toBe(4);
    const wrong = eggRules.play(s, 2);
    expect(wrong.ok).toBe(false);
    if (!wrong.ok) expect(wrong.why).toContain('Slot 1 is open');
    const v = eggRules.play(s, 1);
    expect(v.ok).toBe(true);
    if (v.ok) {
      expect(v.state.slots[1]).toBe(pink);
      expect(v.state.slidesPer).toEqual([4]);
      expect(v.state.k).toBe(2);
    }
  });

  test('nothing moves once the round is over', () => {
    const end = playHints(start());
    expect(eggRules.play(end, 0).ok).toBe(false);
  });
});

test('instructions follow the order', () => {
  expect(eggRules.instruction(start())).toContain('slot 3');
  expect(eggRules.instruction(at(1))).toContain('Squeeze the Pink egg into slot 1');
});

test('every egg has its own first letter, so color is never the only signal', () => {
  const firsts = EGGS.map((e) => e.name[0]);
  expect(new Set(firsts).size).toBe(EGGS.length);
});
