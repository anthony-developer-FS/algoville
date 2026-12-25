import { makeRng } from '../../../game/rng';
import { GUESTS, numberOf, seatOf, target, theaterRules, type TheaterMove, type TheaterState } from '../rules';

const [ada, bo, cy, dot, ezra, flo] = GUESTS;

function playHints(s: TheaterState) {
  let moves = 0;
  while (!s.finished) {
    const v = theaterRules.play(s, theaterRules.hint(s));
    if (!v.ok) throw new Error(v.why);
    s = v.state;
    expect(++moves).toBeLessThan(10);
  }
  return s;
}

/** A 4 × 6 hall with Flo in row 0, seat 0. Tickets: row 1 seat 3, row 2 seat 1, row 0 seat 4, number 15, number 20. */
const start = (): TheaterState => {
  const grid: TheaterState['grid'] = Array.from({ length: 4 }, () => Array.from({ length: 6 }, () => null));
  grid[0][0] = flo;
  return {
    rows: 4,
    width: 6,
    grid,
    tickets: [
      { guest: ada, kind: 'rc', row: 1, seat: 3 },
      { guest: bo, kind: 'rc', row: 2, seat: 1 },
      { guest: cy, kind: 'rc', row: 0, seat: 4 },
      { guest: dot, kind: 'num', n: 15 },
      { guest: ezra, kind: 'num', n: 20 },
    ],
    k: 0,
    finished: false,
  };
};

function ok(s: TheaterState, ...moves: TheaterMove[]): TheaterState {
  for (const m of moves) {
    const v = theaterRules.play(s, m);
    if (!v.ok) throw new Error(v.why);
    s = v.state;
  }
  return s;
}
const why = (s: TheaterState, m: TheaterMove) => {
  const v = theaterRules.play(s, m);
  expect(v.ok).toBe(false);
  return v.ok ? '' : v.why;
};

test('seat numbers: row × width + seat, and back with ÷ and the remainder', () => {
  expect(numberOf(2, 3, 6)).toBe(15);
  expect(seatOf(15, 6)).toEqual({ row: 2, seat: 3 });
  expect(seatOf(9, 4)).toEqual({ row: 2, seat: 1 });
  for (let n = 0; n < 48; n++) {
    const c = seatOf(n, 8);
    expect(numberOf(c.row, c.seat, 8)).toBe(n);
  }
});

test('new rounds: five distinct empty target seats, three by row and seat, then two by number', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const s = theaterRules.newRound(makeRng(seed), 0);
    expect(s.tickets.map((t) => t.kind)).toEqual(['rc', 'rc', 'rc', 'num', 'num']);
    const cells = s.tickets.map((t) => target(t, s.width));
    expect(new Set(cells.map((c) => numberOf(c.row, c.seat, s.width))).size).toBe(5);
    for (const c of cells) {
      expect(c.row).toBeLessThan(s.rows);
      expect(c.seat).toBeLessThan(s.width);
      expect(s.grid[c.row][c.seat]).toBeNull();
    }
    // The first ticket can be swapped into a real, empty seat.
    const first = s.tickets[0];
    if (first.kind !== 'rc') throw new Error('expected a row-and-seat ticket');
    expect(first.row).not.toBe(first.seat);
    expect(first.seat).toBeLessThan(s.rows);
    expect(s.grid[first.seat][first.row]).toBeNull();
    // Number tickets need both the division and the remainder.
    for (const t of s.tickets.slice(3)) {
      const c = target(t, s.width);
      expect(c.row).toBeGreaterThanOrEqual(1);
      expect(c.seat).toBeGreaterThanOrEqual(1);
    }
    const seated = s.grid.flat().filter(Boolean).length;
    expect(seated).toBeGreaterThanOrEqual(3);
    const ids = [...s.tickets.map((t) => t.guest.id), ...s.grid.flat().filter(Boolean).map((g) => g!.id)];
    expect(new Set(ids).size).toBe(ids.length);
  }
});

test('following hints seats everyone in their ticketed seat', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const s = theaterRules.newRound(makeRng(seed), 0);
    const end = playHints(s);
    for (const t of s.tickets) {
      const c = target(t, s.width);
      expect(end.grid[c.row][c.seat]).toBe(t.guest);
    }
  }
});

test('a number ticket lands where the division says', () => {
  const s = ok(start(), { row: 1, seat: 3 }, { row: 2, seat: 1 }, { row: 0, seat: 4 }, { row: 2, seat: 3 });
  expect(s.grid[2][3]).toBe(dot);
  const end = ok(s, { row: 3, seat: 2 });
  expect(end.finished).toBe(true);
});

describe('mistakes', () => {
  test('row and seat swapped on a row-and-seat ticket', () => {
    expect(why(start(), { row: 3, seat: 1 })).toContain('swapped');
  });

  test('counting from 1 is called out', () => {
    const w = why(start(), { row: 0, seat: 2 });
    expect(w).toContain('count from 0');
    expect(w).toContain('row 1 is one further back');
    expect(w).toContain('seat 3 is one further right');
  });

  test('any other wrong seat names the right row and seat', () => {
    const w = why(start(), { row: 3, seat: 5 });
    expect(w).toContain('row 1, seat 3');
  });

  test('a taken seat says who is there', () => {
    const s: TheaterState = { ...start(), tickets: [{ guest: ada, kind: 'rc', row: 0, seat: 1 }, ...start().tickets.slice(1)] };
    expect(why(s, { row: 0, seat: 0 })).toContain('Flo is already sitting there');
  });

  test('number ticket: swapped row and seat', () => {
    const s = ok(start(), { row: 1, seat: 3 }, { row: 2, seat: 1 }, { row: 0, seat: 4 });
    expect(why(s, { row: 3, seat: 2 })).toContain('15 ÷ 6 = 2 is the row');
  });

  test('number ticket: dividing by the rows instead of the seats in a row', () => {
    const s = ok(start(), { row: 1, seat: 3 }, { row: 2, seat: 1 }, { row: 0, seat: 4 });
    // 15 ÷ 4 = 3 remainder 3
    expect(why(s, { row: 3, seat: 3 })).toContain('dividing by 4, the number of rows');
  });

  test('number ticket: any other seat shows that seat\'s own number', () => {
    const s = ok(start(), { row: 1, seat: 3 }, { row: 2, seat: 1 }, { row: 0, seat: 4 });
    expect(why(s, { row: 1, seat: 1 })).toContain('1 × 6 + 1 = 7');
  });

  test('off the hall, and after the show starts', () => {
    expect(why(start(), { row: 4, seat: 0 })).toContain('Tap one of the seats');
    const end = playHints(start());
    expect(why(end, { row: 0, seat: 1 })).toContain('Everyone has a seat');
  });
});

test('instructions follow the tickets', () => {
  expect(theaterRules.instruction(start())).toBe("Ada's ticket: row 1, seat 3. Tap that seat.");
  const s = ok(start(), { row: 1, seat: 3 }, { row: 2, seat: 1 }, { row: 0, seat: 4 });
  expect(theaterRules.instruction(s)).toContain('just says 15');
  expect(theaterRules.instruction(playHints(start()))).toContain('Curtain up');
});

test('every guest has their own first letter, so color is never the only signal', () => {
  const firsts = GUESTS.map((g) => g.name[0]);
  expect(new Set(firsts).size).toBe(GUESTS.length);
});
