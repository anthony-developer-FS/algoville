import type { GameRules, Verdict } from '../../game/types';

/**
 * Theater: guests find their seats in a hall of rows and seats, which is a 2D grid.
 * A ticket that says "row 2, seat 4" is grid[2][4]: pick the row first, then the seat across it.
 * A ticket that is a single number is the seat counted along every row in turn (row-major order):
 * number = row × width + seat, so row = number ÷ width and seat = the remainder.
 * Mistakes (spec §8): the wrong seat, with row and seat swaps called out, counting from 1,
 * and dividing by the number of rows instead of the seats in a row.
 * A round is five guests: three with row-and-seat tickets, then two with number tickets.
 */
export type Guest = { id: string; name: string; color: string };

export type Ticket = { guest: Guest; kind: 'rc'; row: number; seat: number } | { guest: Guest; kind: 'num'; n: number };

export type TheaterState = {
  rows: number;
  /** Seats in each row. */
  width: number;
  /** grid[row][seat]. Row 0 is the front row, by the stage; seat 0 is on the left. */
  grid: (Guest | null)[][];
  tickets: Ticket[];
  /** Which ticket we're on. */
  k: number;
  finished: boolean;
};

/** The player taps a seat by its row and seat number. */
export type TheaterMove = { row: number; seat: number };

/** Every guest has their own first letter, drawn on them, so color is never the only way to tell them apart. */
export const GUESTS: Guest[] = [
  { id: 'ada', name: 'Ada', color: '#FFB8C6' },
  { id: 'bo', name: 'Bo', color: '#A6E1F5' },
  { id: 'cy', name: 'Cy', color: '#C9F0DC' },
  { id: 'dot', name: 'Dot', color: '#FFDB70' },
  { id: 'ezra', name: 'Ezra', color: '#D9C9F0' },
  { id: 'flo', name: 'Flo', color: '#FFD0A8' },
  { id: 'gil', name: 'Gil', color: '#B8E986' },
  { id: 'hal', name: 'Hal', color: '#F7C8E0' },
  { id: 'iris', name: 'Iris', color: '#BFE3D0' },
  { id: 'jun', name: 'Jun', color: '#FFE9A8' },
  { id: 'kit', name: 'Kit', color: '#CDE7FF' },
  { id: 'lou', name: 'Lou', color: '#EBD9C3' },
];

export const ROWS = 4;

const bad = (why: string): Verdict<TheaterState> => ({ ok: false, why });

/** Where a single-number ticket sits: row = n ÷ width, seat = the remainder. */
export const seatOf = (n: number, width: number) => ({ row: Math.floor(n / width), seat: n % width });
/** The single number for a seat: row × width + seat. */
export const numberOf = (row: number, seat: number, width: number) => row * width + seat;

/** The seat a ticket points to. */
export function target(t: Ticket, width: number): TheaterMove {
  return t.kind === 'rc' ? { row: t.row, seat: t.seat } : seatOf(t.n, width);
}

export const ticketText = (t: Ticket) => (t.kind === 'rc' ? `row ${t.row}, seat ${t.seat}` : `number ${t.n}`);

export const theaterRules: GameRules<TheaterState, TheaterMove> = {
  newRound(rng) {
    const rows = ROWS;
    const width = rng.pick([5, 6]);
    const cells = rng.shuffle(Array.from({ length: rows * width }, (_, i) => seatOf(i, width)));
    const guests = rng.shuffle(GUESTS);
    const used = new Set<number>();
    const key = (c: TheaterMove) => numberOf(c.row, c.seat, width);
    const take = (ok: (c: TheaterMove) => boolean) => {
      const c = cells.find((x) => !used.has(key(x)) && ok(x))!;
      used.add(key(c));
      return c;
    };
    // The first ticket can be read backwards: its swapped seat exists and is empty, so a swap is a real slip.
    const swappable = (c: TheaterMove) => c.row !== c.seat && c.seat < rows && !used.has(numberOf(c.seat, c.row, width));
    const rc = [take(swappable), take((c) => c.row > 0), take(() => true)];
    // Number tickets land past the first row and off the left wall, so the sum and the remainder both matter.
    const num = [take((c) => c.row >= 1 && c.seat >= 1), take((c) => c.row >= 2 && c.seat >= 1)];
    // Keep each ticket's swapped seat free too where we can, then seat a few guests who are already in.
    for (const c of rc) if (c.seat < rows) used.add(numberOf(c.seat, c.row, width));
    const grid: (Guest | null)[][] = Array.from({ length: rows }, () => Array.from({ length: width }, () => null));
    const tickets: Ticket[] = [
      ...rc.map((c, i): Ticket => ({ guest: guests[i], kind: 'rc', row: c.row, seat: c.seat })),
      ...num.map((c, i): Ticket => ({ guest: guests[3 + i], kind: 'num', n: key(c) })),
    ];
    const early = rng.int(3, 4);
    for (let i = 0; i < early; i++) {
      const c = take(() => true);
      grid[c.row][c.seat] = guests[5 + i];
    }
    return { rows, width, grid, tickets, k: 0, finished: false };
  },

  play(s, m) {
    if (s.finished) return bad('Everyone has a seat. Enjoy the show!');
    const { row, seat } = m;
    if (!Number.isInteger(row) || !Number.isInteger(seat) || row < 0 || row >= s.rows || seat < 0 || seat >= s.width) {
      return bad('Tap one of the seats in the hall.');
    }
    const t = s.tickets[s.k];
    const want = target(t, s.width);
    const who = t.guest.name;
    const there = s.grid[row][seat];

    if (row !== want.row || seat !== want.seat) {
      const taken = there ? ` ${there.name} is already sitting there.` : '';
      if (row === want.seat && seat === want.row) {
        return bad(
          `That's row ${row}, seat ${seat}: the row and the seat are swapped.${taken} ${t.kind === 'rc' ? 'The ticket gives the row first: count rows back from the stage, then seats across from the left.' : `${t.n} ÷ ${s.width} = ${want.row} is the row, and the remainder, ${want.seat}, is the seat.`}`,
        );
      }
      if (t.kind === 'rc') {
        if ((row === want.row - 1 || row === want.row) && (seat === want.seat - 1 || seat === want.seat)) {
          const fix = [row < want.row ? `row ${want.row} is one further back` : '', seat < want.seat ? `seat ${want.seat} is one further right` : ''].filter(Boolean).join(' and ');
          return bad(`That's row ${row}, seat ${seat}.${taken} Rows and seats count from 0, like the egg carton: row 0 is the front row and seat 0 is on the left, so ${fix}.`);
        }
        return bad(`That's row ${row}, seat ${seat}.${taken} ${who}'s ticket says row ${want.row}, seat ${want.seat}: find row ${want.row} on the left, then go across to seat ${want.seat}.`);
      }
      const byRows = seatOf(t.n, s.rows);
      if (byRows.row === row && byRows.seat === seat) {
        return bad(`That's what you get dividing by ${s.rows}, the number of rows. Divide by the seats in each row instead: ${t.n} ÷ ${s.width} = ${want.row} remainder ${want.seat}, so row ${want.row}, seat ${want.seat}.`);
      }
      return bad(
        `That seat is number ${row} × ${s.width} + ${seat} = ${numberOf(row, seat, s.width)}.${taken} For ${t.n}: ${t.n} ÷ ${s.width} = ${want.row} remainder ${want.seat}, so row ${want.row}, seat ${want.seat}.`,
      );
    }
    if (there) return bad(`${there.name} is already in that seat.`);

    const grid = s.grid.map((r) => [...r]);
    grid[row][seat] = t.guest;
    const k = s.k + 1;
    if (k === s.tickets.length) return { ok: true, done: true, state: { ...s, grid, finished: true } };
    return { ok: true, done: false, state: { ...s, grid, k } };
  },

  hint(s) {
    return target(s.tickets[Math.min(s.k, s.tickets.length - 1)], s.width);
  },

  instruction(s) {
    if (s.finished) return 'Everyone is seated. Curtain up!';
    const t = s.tickets[s.k];
    if (t.kind === 'rc') return `${t.guest.name}'s ticket: row ${t.row}, seat ${t.seat}. Tap that seat.`;
    return `${t.guest.name}'s ticket just says ${t.n}. Each row has ${s.width} seats. Find the seat.`;
  },
};
