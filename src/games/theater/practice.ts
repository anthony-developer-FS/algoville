import type { Rng } from '../../game/rng';
import { makePickRules, type PickQ } from '../pick/rules';
import { GUESTS, numberOf, seatOf } from './rules';

const names = GUESTS.map((g) => g.name);
const fmt = (v: number) => v.toLocaleString('en-US');
const at = (row: number, seat: number) => `row ${row}, seat ${seat}`;

/** Up to three distinct choices, the answer among them. Values outside `ok` are dropped. */
function choices<V>(rng: Rng, answer: V, pool: V[], key: (v: V) => string, label: (v: V) => string, ok: (v: V) => boolean = () => true) {
  const seen = new Set([key(answer)]);
  const wrong: V[] = [];
  for (const v of rng.shuffle(pool)) {
    if (wrong.length === 2 || !ok(v) || seen.has(key(v))) continue;
    seen.add(key(v));
    wrong.push(v);
  }
  return rng.shuffle([answer, ...wrong]).map((v) => ({ id: key(v), label: label(v) }));
}

const numberChoices = (rng: Rng, answer: number, pool: number[]) =>
  choices(rng, answer, pool, String, fmt, (v) => v >= 0);

type Cell = { row: number; seat: number };
const cellKey = (c: Cell) => `${c.row}-${c.seat}`;

/**
 * A small hall drawn as letters: `rows` × `width`, with a few guests seated (each by their first letter).
 * `must` seats are always filled, so a question can point at them.
 */
function hall(rng: Rng, rows: number, width: number, must: Cell[], extra: number) {
  const letters = rng.shuffle(names).map((n) => n[0]);
  const items: string[] = Array.from({ length: rows * width }, () => '');
  let next = 0;
  for (const c of must) items[numberOf(c.row, c.seat, width)] = letters[next++];
  const free = rng.shuffle(items.map((_, i) => i).filter((i) => !items[i]));
  for (const i of free.slice(0, extra)) items[i] = letters[next++];
  return items;
}

/** A seat whose swapped seat (row and seat traded) is also in the hall and different. */
function swappableCell(rng: Rng, rows: number, width: number): Cell {
  const row = rng.int(0, rows - 1);
  let seat = rng.int(0, Math.min(rows, width) - 1);
  if (seat === row) seat = (seat + 1) % Math.min(rows, width);
  return { row, seat };
}

// ---------- Seat Spotter: read a seating chart by row and seat ----------

/** Who sits in row r, seat c? The guest in row c, seat r is the trap. */
export function whoSitsQuestion(rng: Rng): PickQ {
  const rows = 3;
  const width = rng.pick([4, 5]);
  const c = swappableCell(rng, rows, width);
  const swap = { row: c.seat, seat: c.row };
  const items = hall(rng, rows, width, [c, swap], rng.int(2, 3));
  const answer = items[numberOf(c.row, c.seat, width)];
  const trap = items[numberOf(swap.row, swap.seat, width)];
  const others = items.filter((x) => x && x !== answer && x !== trap);
  const options = rng.shuffle([answer, trap, rng.pick(others)]).map((x) => ({ id: x, label: names.find((n) => n[0] === x)! }));
  const who = options.find((o) => o.id === answer)!.label;
  return {
    prompt: `Who sits in ${at(c.row, c.seat)}?`,
    tiles: { items, dir: 'grid', width },
    options,
    answer,
    why: `Row first: find row ${c.row} on the left, then go across to seat ${c.seat}. That is ${who}. ${names.find((n) => n[0] === trap)} is in ${at(swap.row, swap.seat)}: the numbers swapped.`,
    right: `Yes, ${who}: seats[${c.row}][${c.seat}].`,
  };
}

/** Where is this guest? Row and seat, in that order. */
export function whereIsQuestion(rng: Rng): PickQ {
  const rows = 3;
  const width = rng.pick([4, 5]);
  const c = swappableCell(rng, rows, width);
  const items = hall(rng, rows, width, [c], rng.int(3, 4));
  const letter = items[numberOf(c.row, c.seat, width)];
  const who = names.find((n) => n[0] === letter)!;
  const pool: Cell[] = [
    { row: c.seat, seat: c.row },
    { row: c.row, seat: c.seat + 1 },
    { row: c.row + 1, seat: c.seat + 1 },
    { row: c.row, seat: c.seat - 1 },
  ];
  return {
    prompt: `Where is ${who} (${letter}) sitting?`,
    tiles: { items, dir: 'grid', width },
    options: choices(rng, c, pool, cellKey, (x) => at(x.row, x.seat), (x) => x.row >= 0 && x.seat >= 0),
    answer: cellKey(c),
    why: `${who} is in row ${c.row} (the row number on the left) and seat ${c.seat} (the number underneath). Both count from 0, and the row comes first.`,
    right: `Yes, ${at(c.row, c.seat)}: seats[${c.row}][${c.seat}].`,
  };
}

/** How many seats in a whole hall: rows × width. */
export function totalSeatsQuestion(rng: Rng): PickQ {
  const rows = rng.int(3, 12);
  const width = rng.int(4, 20);
  const answer = rows * width;
  return {
    prompt: `A hall has ${rows} rows with ${width} seats in each row. How many seats in all?`,
    big: `${rows} × ${width}`,
    options: numberChoices(rng, answer, [rows + width, answer + width, answer - rows, rows * (width - 1)]),
    answer: String(answer),
    why: `Every row has ${width} seats, and there are ${rows} rows: ${rows} × ${width} = ${answer}. Checking every seat in a grid takes rows × width steps.`,
    right: `Yes, ${answer}. Visiting them all is ${rows} × ${width} steps.`,
  };
}

/** One row lit up: which seats are in it? */
export function sameRowQuestion(rng: Rng): PickQ {
  const rows = 3;
  const width = 4;
  const row = rng.int(0, rows - 1);
  const seat = rng.int(0, width - 1);
  const items = hall(rng, rows, width, [{ row, seat }], rng.int(3, 4));
  const letter = items[numberOf(row, seat, width)];
  const who = names.find((n) => n[0] === letter)!;
  const pool = [`row ${seat < rows ? seat : (row + 1) % rows}`, `row ${(row + 1) % rows}`, `row ${(row + 2) % rows}`];
  return {
    prompt: `${who} (${letter}) wants to sit next to a friend in the same row. Which row is that?`,
    tiles: { items, dir: 'grid', width },
    options: choices(rng, `row ${row}`, pool, String, String),
    answer: `row ${row}`,
    why: `Look left of ${who}'s seat for the row number: row ${row}. The number under the seat (${seat}) is the seat, not the row.`,
    right: `Yes, row ${row}. Everyone in it shares the first number: seats[${row}][…].`,
  };
}

export const seatSpotterRules = makePickRules((rng, size) => {
  const makers = [whoSitsQuestion, whereIsQuestion, totalSeatsQuestion, whoSitsQuestion, sameRowQuestion];
  return rng.shuffle(makers.slice(0, size).map((m) => m(rng)));
});

// ---------- Ticket Machine: one number to row and seat, and back ----------

/** A single-number ticket: which row and seat? */
export function numberToSeatQuestion(rng: Rng): PickQ {
  const rows = rng.pick([4, 5]);
  const width = rng.pick([6, 7, 8]);
  const n = rng.int(width + 1, rows * width - 1);
  const c = seatOf(n, width);
  const pool: Cell[] = [{ row: c.seat, seat: c.row }, seatOf(n, rows), { row: c.row + 1, seat: c.seat }, { row: c.row, seat: c.seat + 1 }];
  return {
    prompt: `A hall has ${rows} rows of ${width} seats, numbered row by row from 0. Where is ticket ${n}?`,
    big: `No. ${n}`,
    options: choices(rng, c, pool, cellKey, (x) => at(x.row, x.seat), (x) => x.row >= 0 && x.seat >= 0 && (x.row !== c.row || x.seat !== c.seat)),
    answer: cellKey(c),
    why: `Divide by the seats in a row: ${n} ÷ ${width} = ${c.row} remainder ${c.seat}. That is row ${c.row}, seat ${c.seat}. (Dividing by ${rows}, the number of rows, is the classic slip.)`,
    right: `Yes: ${n} ÷ ${width} = ${c.row} remainder ${c.seat}.`,
  };
}

/** Row and seat to a single number: row × width + seat. */
export function seatToNumberQuestion(rng: Rng): PickQ {
  const rows = rng.pick([4, 5]);
  const width = rng.pick([5, 6, 8, 10]);
  const row = rng.int(1, rows - 1);
  const seat = rng.int(1, width - 1);
  const answer = numberOf(row, seat, width);
  return {
    prompt: `Each row has ${width} seats. What single number does row ${row}, seat ${seat} get?`,
    big: `row ${row}, seat ${seat}`,
    options: numberChoices(rng, answer, [numberOf(seat, row, width), row * rows + seat, row + seat, numberOf(row + 1, seat, width)]),
    answer: String(answer),
    why: `Skip ${row} full ${row === 1 ? 'row' : 'rows'} of ${width} seats, then go ${seat} seats in: ${row} × ${width} + ${seat} = ${answer}.`,
    right: `Yes, ${answer}: row × width + seat.`,
  };
}

/** Just the row: number ÷ width, rounded down. */
export function whichRowQuestion(rng: Rng): PickQ {
  const width = rng.pick([6, 8, 9, 10, 12]);
  const row = rng.int(2, 9);
  const seat = rng.int(1, width - 1);
  const n = numberOf(row, seat, width);
  return {
    prompt: `A big hall has ${width} seats in every row. Which row is ticket ${n} in?`,
    big: `No. ${n}`,
    options: choices(rng, row, [seat, row + 1, row - 1, Math.floor(n / 10)], String, (v) => `row ${v}`, (v) => v >= 0),
    answer: String(row),
    why: `${n} ÷ ${width} = ${row}, with ${seat} left over. The whole part is the row; the remainder (${seat}) is the seat.`,
    right: `Yes, row ${row}. The remainder, ${seat}, is the seat.`,
  };
}

/** The last seat in a row: the trap is one past it, the first seat of the next row. */
export function lastInRowQuestion(rng: Rng): PickQ {
  const width = rng.pick([5, 6, 8, 10]);
  const row = rng.int(1, 4);
  const answer = numberOf(row, width - 1, width);
  return {
    prompt: `Each row has ${width} seats, numbered from 0. What number is the last seat in row ${row}?`,
    big: `row ${row}, seat ${width - 1}`,
    options: numberChoices(rng, answer, [answer + 1, numberOf(row, 0, width), row * width + width + 1, answer - 1]),
    answer: String(answer),
    why: `Seats in a row run 0 to ${width - 1}, so the last one is seat ${width - 1}: ${row} × ${width} + ${width - 1} = ${answer}. ${answer + 1} is seat 0 of row ${row + 1}.`,
    right: `Yes, ${answer}. One more, ${answer + 1}, starts row ${row + 1}.`,
  };
}

export const ticketMachineRules = makePickRules((rng, size) => {
  const makers = [numberToSeatQuestion, seatToNumberQuestion, whichRowQuestion, lastInRowQuestion, numberToSeatQuestion];
  return rng.shuffle(makers.slice(0, size).map((m) => m(rng)));
});
