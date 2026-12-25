import { makeRng } from '../../../game/rng';
import { GUESTS, hotelRules, letterSum, modText, roomFor, roomOf, sumText, type HotelMove, type HotelState } from '../rules';

const g = (name: string) => GUESTS.find((x) => x.name === name)!;

function playHints(s: HotelState) {
  let moves = 0;
  while (!s.finished) {
    const v = hotelRules.play(s, hotelRules.hint(s));
    if (!v.ok) throw new Error(v.why);
    s = v.state;
    expect(++moves).toBeLessThan(12);
  }
  return s;
}

/**
 * 5 rooms. Check-ins: Ada (6 → 1), Bo (17 → 2), Cy (28 → 3), Kit (40 → 0), Flo (33 → 3, Cy's room: the bunk).
 * Lookups: Flo, Bo, then Gil (28 → 3), who isn't staying here.
 */
const start = (): HotelState => ({
  rooms: 5,
  beds: Array.from({ length: 5 }, () => []),
  tasks: [
    { kind: 'in', guest: g('Ada') },
    { kind: 'in', guest: g('Bo') },
    { kind: 'in', guest: g('Cy') },
    { kind: 'in', guest: g('Kit') },
    { kind: 'in', guest: g('Flo') },
    { kind: 'find', guest: g('Flo'), here: true },
    { kind: 'find', guest: g('Bo'), here: true },
    { kind: 'find', guest: g('Gil'), here: false },
  ],
  k: 0,
  opened: null,
  finished: false,
});

const room = (r: number): HotelMove => ({ kind: 'room', room: r });
const NONE: HotelMove = { kind: 'none' };

function ok(s: HotelState, ...moves: HotelMove[]): HotelState {
  for (const m of moves) {
    const v = hotelRules.play(s, m);
    if (!v.ok) throw new Error(v.why);
    s = v.state;
  }
  return s;
}
const why = (s: HotelState, m: HotelMove) => {
  const v = hotelRules.play(s, m);
  expect(v.ok).toBe(false);
  return v.ok ? '' : v.why;
};

test('the machine: letters add up, then mod the rooms', () => {
  expect(letterSum('Ada')).toBe(6);
  expect(letterSum('Flo')).toBe(33);
  expect(roomOf('Flo', 5)).toBe(3);
  expect(roomOf('Cy', 5)).toBe(3);
  expect(roomOf('Gil', 5)).toBe(3);
  expect(sumText('Ada')).toBe('A·D·A → 1 + 4 + 1 = 6');
  expect(modText('Flo', 5)).toBe('33 ÷ 5 = 6 remainder 3');
  // Every name adds up to more than the smallest hotel, so the mod step matters (Ada, 6, is the one name under 7).
  for (const x of GUESTS) expect(letterSum(x.name)).toBeGreaterThan(5);
});

test('new rounds: five check-ins with exactly one collision, then a bunk guest, another guest and someone not staying', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const s = hotelRules.newRound(makeRng(seed), 0);
    expect([5, 7]).toContain(s.rooms);
    expect(s.tasks.map((t) => t.kind)).toEqual(['in', 'in', 'in', 'in', 'in', 'find', 'find', 'find']);
    const ins = s.tasks.slice(0, 5).map((t) => t.guest);
    expect(new Set(ins.map((x) => x.id)).size).toBe(5);
    const rs = ins.map((x) => roomOf(x.name, s.rooms));
    expect(new Set(rs).size).toBe(4);
    const second = rs.findIndex((r, i) => rs.indexOf(r) !== i);
    expect(second).toBeGreaterThanOrEqual(2);
    const finds = s.tasks.slice(5);
    expect(finds.map((t) => t.kind === 'find' && t.here)).toEqual([true, true, false]);
    expect(finds.map((t) => t.guest.id)).toContain(ins[second].id);
    const absent = finds[2].guest;
    expect(ins.map((x) => x.id)).not.toContain(absent.id);
    expect(rs).toContain(roomOf(absent.name, s.rooms));
    const end = playHints(s);
    expect(end.beds.flat()).toHaveLength(5);
  }
});

test('check-ins: the right room, collisions on the bunk in the same room', () => {
  const s = ok(start(), room(1), room(2), room(3), room(0), room(3));
  expect(s.beds[3].map((x) => x.name)).toEqual(['Cy', 'Flo']);
  expect(s.beds[1].map((x) => x.name)).toEqual(['Ada']);
  expect(s.k).toBe(5);
});

test('check-in mistakes: the quotient, a wrong room, moving a collision to an empty room', () => {
  // Bo: 17 ÷ 5 = 3 remainder 2. Room 3 is the quotient.
  const s1 = ok(start(), room(1));
  expect(why(s1, room(3))).toMatch(/how many times 5 goes in/);
  expect(why(s1, room(4))).toMatch(/17 ÷ 5 = 3 remainder 2, so Bo goes to room 2/);
  expect(why(s1, NONE)).toMatch(/checking in/);
  // Flo collides with Cy in room 3; room 4 is empty.
  const s4 = ok(start(), room(1), room(2), room(3), room(0));
  expect(why(s4, room(4))).toMatch(/Room 3 already has Cy, but it is still Flo's room.*bunk bed/);
});

test('lookups: one room only; the bunk counts; "not here" after opening the one room', () => {
  let s = ok(start(), room(1), room(2), room(3), room(0), room(3));
  expect(hotelRules.instruction(s)).toMatch(/Someone asks for Flo/);
  expect(why(s, room(4))).toMatch(/Searching other rooms/);
  expect(why(s, NONE)).toMatch(/Flo is staying here.*bunk beds too/);
  s = ok(s, room(3), room(2));
  // Gil hashes to room 3 but isn't staying.
  expect(why(s, NONE)).toMatch(/Check first.*Open room 3/);
  expect(why(s, room(1))).toMatch(/would be in room 3/);
  s = ok(s, room(3));
  expect(s.opened).toBe(3);
  expect(hotelRules.hint(s)).toEqual(NONE);
  expect(hotelRules.instruction(s)).toMatch(/Room 3 is open/);
  expect(why(s, room(0))).toMatch(/No need to search room 0/);
  expect(why(s, room(3))).toMatch(/already open: Cy and Flo/);
  s = ok(s, NONE);
  expect(s.finished).toBe(true);
  expect(why(s, room(0))).toMatch(/Lights out/);
});

test('out-of-range taps are refused', () => {
  expect(why(start(), room(5))).toMatch(/Tap one of the rooms/);
  expect(why(start(), room(-1))).toMatch(/Tap one of the rooms/);
});

test('hints point at the hashed room', () => {
  const s = start();
  expect(hotelRules.hint(s)).toEqual(room(roomFor(s)));
  expect(playHints(s).finished).toBe(true);
});
