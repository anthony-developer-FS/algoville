import { makeRng } from '../../../game/rng';
import { cafeRules, current, besideFriend, MAX_LINE, names, type CafeState } from '../rules';

const SIZE = 9;

function playHints(s: CafeState) {
  let moves = 0;
  while (!s.finished) {
    const v = cafeRules.play(s, cafeRules.hint(s));
    expect(v.ok).toBe(true);
    if (!v.ok) throw new Error(v.why);
    s = v.state;
    moves++;
    expect(moves).toBeLessThan(40);
  }
  return s;
}

test('names joins a list the way people say it', () => {
  expect(names(['Ana'])).toBe('Ana');
  expect(names(['Ana', 'Ben'])).toBe('Ana and Ben');
  expect(names(['Ana', 'Ben', 'Cy'])).toBe('Ana, Ben and Cy');
});

test('new rounds: the right number of events, nobody served from an empty line, the line always fits, two cutters', () => {
  for (let seed = 1; seed <= 500; seed++) {
    const s = cafeRules.newRound(makeRng(seed), SIZE);
    expect(s.events).toHaveLength(SIZE);
    expect(s.line).toHaveLength(3);
    const joins = s.events.filter((e) => e.kind === 'join');
    expect(joins).toHaveLength(4);
    // The first newcomer never asks to cut, so the plain rule comes first.
    expect(joins[0].kind === 'join' && joins[0].friend).toBeFalsy();
    const cutters = joins.filter((e) => e.kind === 'join' && e.friend);
    expect(cutters).toHaveLength(2);
    const everyone = [...s.line, ...joins.map((e) => (e.kind === 'join' ? e.who : ''))];
    expect(new Set(everyone).size).toBe(everyone.length);

    let line = [...s.line];
    for (const e of s.events) {
      if (e.kind === 'serve') {
        expect(line.length).toBeGreaterThan(0);
        line.shift();
      } else {
        if (e.friend) {
          // The friend is waiting and not at the back, so squeezing in would skip somebody.
          expect(line.slice(0, -1)).toContain(e.friend);
        }
        line.push(e.who);
        expect(line.length).toBeLessThanOrEqual(MAX_LINE);
      }
    }
  }
});

test('following hints serves everyone in the order they arrived: first in, first out', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const start = cafeRules.newRound(makeRng(seed), SIZE);
    const end = playHints(start);
    expect(end.served).toEqual(end.arrived.slice(0, end.served.length));
    expect(end.served.length + end.line.length).toBe(end.arrived.length);
    expect(end.turnedAway).toBe(start.events.filter((e) => e.kind === 'join' && e.friend).length);
    expect(cafeRules.instruction(end)).toBe('Everyone served!');
  }
});

const base = (patch: Partial<CafeState>): CafeState => ({
  line: ['Ana', 'Ben', 'Cy'],
  events: [{ kind: 'serve' }],
  at: 0,
  arrived: ['Ana', 'Ben', 'Cy'],
  served: [],
  turnedAway: 0,
  finished: false,
  ...patch,
});

test('serving anyone but the front is a mistake that names who waited longer', () => {
  const s = base({});
  const v = cafeRules.play(s, { kind: 'serve', who: 'Cy' });
  expect(v.ok).toBe(false);
  if (!v.ok) expect(v.why).toMatch(/Ana and Ben have been waiting longer/);
  const ok = cafeRules.play(s, { kind: 'serve', who: 'Ana' });
  expect(ok.ok).toBe(true);
  if (ok.ok) {
    expect(ok.state.line).toEqual(['Ben', 'Cy']);
    expect(ok.state.served).toEqual(['Ana']);
    expect(ok.done).toBe(true);
  }
});

test('letting a cutter in beside a friend is a mistake; the back is right', () => {
  const s = base({ events: [{ kind: 'join', who: 'Gus', friend: 'Ana' }] });
  expect(besideFriend(s.line, 'Ana')).toEqual([0, 1]);
  const cut = cafeRules.play(s, { kind: 'place', slot: 1 });
  expect(cut.ok).toBe(false);
  if (!cut.ok) expect(cut.why).toMatch(/lets Gus cut in.*Ben and Cy/);
  const front = cafeRules.play(s, { kind: 'place', slot: 0 });
  expect(front.ok).toBe(false);
  if (!front.ok) expect(front.why).toMatch(/lets Gus cut in.*Ana, Ben and Cy/);
  const middle = cafeRules.play(s, { kind: 'place', slot: 2 });
  expect(middle.ok).toBe(false);
  if (!middle.ok) expect(middle.why).toMatch(/ahead of Cy, who got here first/);
  const back = cafeRules.play(s, { kind: 'place', slot: 3 });
  expect(back.ok).toBe(true);
  if (back.ok) {
    expect(back.state.line).toEqual(['Ana', 'Ben', 'Cy', 'Gus']);
    expect(back.state.turnedAway).toBe(1);
  }
});

test('the wrong kind of move gets a reason, not a crash', () => {
  const serve = cafeRules.play(base({}), { kind: 'place', slot: 3 });
  expect(serve.ok).toBe(false);
  const join = cafeRules.play(base({ events: [{ kind: 'join', who: 'Gus' }] }), { kind: 'serve', who: 'Ana' });
  expect(join.ok).toBe(false);
  if (!join.ok) expect(join.why).toMatch(/Gus is at the door/);
});

test('instructions follow the event', () => {
  expect(cafeRules.instruction(base({}))).toMatch(/coffee is ready/);
  expect(cafeRules.instruction(base({ events: [{ kind: 'join', who: 'Gus' }] }))).toBe('Gus walks in. Where does Gus stand?');
  const ask = base({ events: [{ kind: 'join', who: 'Gus', friend: 'Ben' }] });
  expect(cafeRules.instruction(ask)).toMatch(/squeeze in next to Ben/);
  expect(current(ask)).toEqual({ kind: 'join', who: 'Gus', friend: 'Ben' });
});
