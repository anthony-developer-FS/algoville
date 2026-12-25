import type { Rng } from '../../game/rng';
import type { GameRules, Verdict } from '../../game/types';

/**
 * Hash Hotel: a hash table with chaining.
 * The front-desk machine turns a guest's name into a room number in two steps:
 *   1. letters to a number: add up each letter's place in the alphabet (A = 1 … Z = 26),
 *   2. that number mod the number of rooms: divide and keep the remainder.
 * Two guests can land on the same room (a collision). The second one takes the bunk bed in that
 * same room (chaining); nobody goes hunting for an empty room.
 * Then the desk answers "is X staying here?" by running the machine and opening that one room.
 * Mistakes (spec §8): the wrong room, or searching other rooms for a guest.
 * A round: five check-ins (exactly one collision), then three lookups: a guest on a bunk,
 * another guest, and a name that isn't staying here at all.
 */
export type Guest = { id: string; name: string; color: string };

export type Task = { kind: 'in'; guest: Guest } | { kind: 'find'; guest: Guest; here: boolean };

export type HotelState = {
  rooms: number;
  /** beds[room]: guests in that room, bottom bunk first (the chain, in arrival order). */
  beds: Guest[][];
  tasks: Task[];
  /** Which task we're on. */
  k: number;
  /** For a "not staying here" lookup: the room that has been opened and checked, if any. */
  opened: number | null;
  finished: boolean;
};

/** Tap a room, or say the guest isn't staying here. */
export type HotelMove = { kind: 'room'; room: number } | { kind: 'none' };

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
  { id: 'max', name: 'Max', color: '#F9C0A0' },
  { id: 'nia', name: 'Nia', color: '#C8D8FF' },
  { id: 'pip', name: 'Pip', color: '#E3F2B0' },
  { id: 'ruby', name: 'Ruby', color: '#FFC9DE' },
  { id: 'sam', name: 'Sam', color: '#B5E8E0' },
  { id: 'vic', name: 'Vic', color: '#E6D3FF' },
];

/** A letter's place in the alphabet: A = 1 … Z = 26. */
export const letterValue = (ch: string) => ch.toUpperCase().charCodeAt(0) - 64;
/** Step 1 of the machine: add up the letters. */
export const letterSum = (name: string) => [...name].reduce((t, ch) => t + letterValue(ch), 0);
/** Step 2 of the machine: the sum mod the number of rooms. */
export const roomOf = (name: string, rooms: number) => letterSum(name) % rooms;
/** "A·D·A → 1 + 4 + 1 = 6", the machine's first line. */
export const sumText = (name: string) => `${[...name.toUpperCase()].join('·')} → ${[...name].map(letterValue).join(' + ')} = ${letterSum(name)}`;
/** "6 mod 7 = 6", or the long way: "33 ÷ 7 = 4 remainder 5". */
export const modText = (name: string, rooms: number) => {
  const n = letterSum(name);
  return `${n} ÷ ${rooms} = ${Math.floor(n / rooms)} remainder ${n % rooms}`;
};

const bad = (why: string): Verdict<HotelState> => ({ ok: false, why });

/** Pick five check-ins with exactly one collision (the second of the pair arrives third or later), and a name that isn't staying here but hashes to a taken room. */
export function makeRound(rng: Rng, rooms: number): { checkins: Guest[]; absent: Guest } {
  for (let tries = 0; tries < 2000; tries++) {
    const pool = rng.shuffle(GUESTS);
    const checkins = pool.slice(0, 5);
    const roomsOf = checkins.map((g) => roomOf(g.name, rooms));
    const distinct = new Set(roomsOf).size;
    if (distinct !== 4) continue;
    const second = roomsOf.findIndex((r, i) => roomsOf.indexOf(r) !== i);
    if (second < 2) continue;
    const taken = new Set(roomsOf);
    const absent = pool.slice(5).find((g) => taken.has(roomOf(g.name, rooms)));
    if (!absent) continue;
    return { checkins, absent };
  }
  throw new Error('no round found');
}

/** The room a task points to. */
export const roomFor = (s: HotelState, t: Task = s.tasks[s.k]) => roomOf(t.guest.name, s.rooms);

export const hotelRules: GameRules<HotelState, HotelMove> = {
  newRound(rng) {
    const rooms = rng.pick([5, 7]);
    const { checkins, absent } = makeRound(rng, rooms);
    const roomsOf = checkins.map((g) => roomOf(g.name, rooms));
    const second = roomsOf.findIndex((r, i) => roomsOf.indexOf(r) !== i);
    const bunk = checkins[second];
    const other = rng.pick(checkins.filter((g) => roomsOf.filter((r) => r === roomOf(g.name, rooms)).length === 1));
    const finds: Task[] = rng.shuffle([
      { kind: 'find', guest: bunk, here: true },
      { kind: 'find', guest: other, here: true },
    ] as Task[]);
    const tasks: Task[] = [...checkins.map((guest): Task => ({ kind: 'in', guest })), ...finds, { kind: 'find', guest: absent, here: false }];
    return { rooms, beds: Array.from({ length: rooms }, () => []), tasks, k: 0, opened: null, finished: false };
  },

  play(s, m) {
    if (s.finished) return bad('Every guest is checked in and found. Lights out!');
    const t = s.tasks[s.k];
    const want = roomFor(s);
    const who = t.guest.name;
    const n = letterSum(who);
    const sum = `${who}'s letters add up to ${n}`;

    if (m.kind === 'room' && (!Number.isInteger(m.room) || m.room < 0 || m.room >= s.rooms)) return bad('Tap one of the rooms.');

    const advance = (beds = s.beds): Verdict<HotelState> => {
      const k = s.k + 1;
      if (k === s.tasks.length) return { ok: true, done: true, state: { ...s, beds, opened: null, finished: true } };
      return { ok: true, done: false, state: { ...s, beds, k, opened: null } };
    };

    if (t.kind === 'in') {
      if (m.kind === 'none') return bad(`${who} is checking in, not being looked up. Run the machine and tap their room.`);
      if (m.room !== want) {
        const there = s.beds[want];
        if (there.length && !s.beds[m.room].length) {
          return bad(
            `Room ${want} already has ${there.map((g) => g.name).join(' and ')}, but it is still ${who}'s room: ${modText(who, s.rooms)}. ${who} takes the bunk bed in room ${want}. If guests moved to any empty room, nobody could find them in one look.`,
          );
        }
        if (m.room === Math.floor(n / s.rooms)) {
          return bad(`${n} ÷ ${s.rooms} = ${m.room}, but that's how many times ${s.rooms} goes in. The room is what's left over: ${modText(who, s.rooms)}, so room ${want}.`);
        }
        return bad(`${sum}. ${modText(who, s.rooms)}, so ${who} goes to room ${want}, not room ${m.room}.`);
      }
      const beds = s.beds.map((b, r) => (r === want ? [...b, t.guest] : b));
      return advance(beds);
    }

    // A lookup.
    if (t.here) {
      if (m.kind === 'none') return bad(`${who} is staying here. Run the machine: ${modText(who, s.rooms)}, so check room ${want}${s.beds[want].length > 1 ? ', bunk beds too' : ''}.`);
      if (m.room !== want) {
        return bad(`Searching other rooms is exactly what the machine saves us from. ${sum}, and ${modText(who, s.rooms)}: ${who} can only be in room ${want}.`);
      }
      return advance();
    }
    // Not staying here: open their one room, see they aren't in it, then say so.
    if (s.opened === null) {
      if (m.kind === 'none') return bad(`Check first: ${sum}, and ${modText(who, s.rooms)}. Open room ${want}. If ${who} isn't in it, they aren't anywhere.`);
      if (m.room !== want) return bad(`${sum}, and ${modText(who, s.rooms)}. If ${who} were staying here, they would be in room ${want}. Open that one.`);
      return { ok: true, done: false, state: { ...s, opened: want } };
    }
    if (m.kind === 'room') {
      if (m.room === want) return bad(`Room ${want} is already open: ${s.beds[want].map((g) => g.name).join(' and ')}. No ${who}.`);
      return bad(`No need to search room ${m.room}. The machine says ${who} could only be in room ${want}, and they aren't there, so they aren't staying here.`);
    }
    return advance();
  },

  hint(s) {
    const t = s.tasks[Math.min(s.k, s.tasks.length - 1)];
    if (t.kind === 'find' && !t.here && s.opened !== null) return { kind: 'none' };
    return { kind: 'room', room: roomFor(s, t) };
  },

  instruction(s) {
    if (s.finished) return 'Everyone is checked in and found. Good night, Hash Hotel!';
    const t = s.tasks[s.k];
    const who = t.guest.name;
    if (t.kind === 'in') return `Check in ${who}. The letters add up to ${letterSum(who)}. Which room is ${letterSum(who)} mod ${s.rooms}?`;
    if (!t.here && s.opened !== null) return `Room ${s.opened} is open. Is ${who} in it?`;
    return `Someone asks for ${who}. Tap the one room to check.`;
  },
};
