import type { Rng } from '../../game/rng';
import { makePickRules, type PickQ } from '../pick/rules';
import { GUESTS, letterSum, makeRound, roomOf, sumText } from './rules';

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

const roomChoices = (rng: Rng, answer: number, pool: number[], rooms: number) =>
  choices(rng, answer, pool, String, (v) => `room ${v}`, (v) => v >= 0 && v < rooms);
const numberChoices = (rng: Rng, answer: number, pool: number[]) => choices(rng, answer, pool, String, String, (v) => v >= 0);

/** Fixed sentence answers: the right one plus two traps, shuffled. */
function sentences(rng: Rng, right: string, wrong: [string, string]) {
  return rng.shuffle([right, ...wrong]).map((label, i) => ({ id: label === right ? 'right' : `w${i}`, label }));
}

/** A small hotel drawn as rooms of letters, bottom bunk first: "C,F" is Cy on the bottom, Flo above. */
function hotelTiles(beds: string[][]) {
  return { items: beds.map((b) => b.map((n) => n[0]).join(',')), dir: 'rooms' as const };
}

/** A round's hotel after its five check-ins, plus the name that isn't staying. */
function checkedIn(rng: Rng) {
  const rooms = rng.pick([5, 7]);
  const { checkins, absent } = makeRound(rng, rooms);
  const beds: string[][] = Array.from({ length: rooms }, () => []);
  for (const g of checkins) beds[roomOf(g.name, rooms)].push(g.name);
  const shared = beds.findIndex((b) => b.length > 1);
  return { rooms, beds, checkins, absent: absent.name, shared };
}

// ---------- Room Machine: run the front-desk machine by hand ----------

/** A name and its letter sum: which room? The quotient and an off-by-one are the traps. */
export function nameToRoomQuestion(rng: Rng): PickQ {
  const rooms = rng.pick([5, 6, 7, 8]);
  const name = rng.pick(GUESTS.filter((g) => letterSum(g.name) >= rooms * 2)).name;
  const n = letterSum(name);
  const answer = n % rooms;
  return {
    prompt: `The hotel has ${rooms} rooms. Which room does ${name} get?`,
    big: sumText(name),
    options: roomChoices(rng, answer, [Math.floor(n / rooms), (answer + 1) % rooms, (answer + rooms - 1) % rooms, n % (rooms + 1)], rooms),
    answer: String(answer),
    why: `${n} ÷ ${rooms} = ${Math.floor(n / rooms)} remainder ${answer}. The remainder is the room, so ${name} goes to room ${answer}. ${Math.floor(n / rooms)} is only how many times ${rooms} goes in.`,
    right: `Yes, room ${answer}: ${n} mod ${rooms} = ${answer}.`,
  };
}

/** Just the mod: what's left over? */
export function modQuestion(rng: Rng): PickQ {
  const rooms = rng.pick([4, 6, 7, 9, 10]);
  const n = rng.int(rooms * 2 + 1, rooms * 9);
  const answer = n % rooms;
  return {
    prompt: `What is ${n} mod ${rooms}? (Divide by ${rooms} and keep what's left over.)`,
    big: `${n} mod ${rooms}`,
    options: numberChoices(rng, answer, [Math.floor(n / rooms), rooms - answer, answer + 1, (answer + 2) % rooms]),
    answer: String(answer),
    why: `${n} ÷ ${rooms} = ${Math.floor(n / rooms)}, and ${Math.floor(n / rooms)} × ${rooms} = ${n - answer}, so ${answer} is left over. mod gives the leftover, never the number of times it goes in.`,
    right: `Yes, ${answer}. It's always between 0 and ${rooms - 1}: one of the rooms.`,
  };
}

/** Which of three guests collides with this one? */
export function sameRoomQuestion(rng: Rng): PickQ {
  const rooms = rng.pick([5, 7]);
  for (;;) {
    const pool = rng.shuffle(GUESTS);
    const [who, ...rest] = pool;
    const r = roomOf(who.name, rooms);
    const mate = rest.find((g) => roomOf(g.name, rooms) === r);
    const others = rest.filter((g) => roomOf(g.name, rooms) !== r).slice(0, 2);
    if (!mate || others.length < 2) continue;
    const opts = rng.shuffle([mate, ...others]);
    return {
      prompt: `${rooms} rooms. ${who.name} adds up to ${letterSum(who.name)}. Who would share ${who.name}'s room?`,
      note: opts.map((g) => `${g.name} adds up to ${letterSum(g.name)}`),
      options: opts.map((g) => ({ id: g.id, label: g.name })),
      answer: mate.id,
      why: `${who.name}: ${letterSum(who.name)} mod ${rooms} = ${r}. ${mate.name}: ${letterSum(mate.name)} mod ${rooms} = ${r} too. Different sums, same remainder: a collision.`,
      right: `Yes, ${mate.name}. Both land on room ${r}, so they share it on the bunk bed.`,
    };
  }
}

/** Ten rooms: the room is just the last digit. */
export function lastDigitQuestion(rng: Rng): PickQ {
  const n = rng.int(21, 199);
  const answer = n % 10;
  return {
    prompt: `A bigger hotel has 10 rooms, 0 to 9. A name adds up to ${n}. Which room?`,
    big: `${n} mod 10`,
    options: roomChoices(rng, answer, [Math.floor(n / 10) % 10, (answer + 1) % 10, Math.floor(n / 100), (answer + 9) % 10], 10),
    answer: String(answer),
    why: `${n} ÷ 10 = ${Math.floor(n / 10)} remainder ${answer}. With 10 rooms, mod 10 is just the last digit: room ${answer}.`,
    right: `Yes, room ${answer}: mod 10 keeps the last digit.`,
  };
}

export const roomMachineRules = makePickRules((rng, size) => {
  const makers = [nameToRoomQuestion, modQuestion, sameRoomQuestion, lastDigitQuestion, nameToRoomQuestion];
  return rng.shuffle(makers.slice(0, size).map((m) => m(rng)));
});

// ---------- Bunk Beds: collisions and lookups ----------

/** A collision at check-in: same room, on the bunk. Moving to an empty room is the trap. */
export function whereSleepQuestion(rng: Rng): PickQ {
  const { rooms, beds, shared } = checkedIn(rng);
  const [first, second] = beds[shared];
  const before = beds.map((b, r) => (r === shared ? [first] : b));
  const empty = before.findIndex((b) => b.length === 0);
  return {
    prompt: `${second} adds up to ${letterSum(second)}: room ${shared}. But ${first} is already in room ${shared}. Where does ${second} sleep?`,
    tiles: hotelTiles(before),
    options: sentences(rng, `Room ${shared}, on the bunk above ${first}`, [`Room ${empty}, the empty one`, `Nowhere: the hotel turns ${second} away`]),
    answer: 'right',
    why: `The machine always says room ${shared} for ${second}. If ${second} moved to another room, the desk could never find them in one look. So ${second} shares room ${shared}, on the bunk: chaining.`,
    right: `Yes. Room ${shared} now holds a list: ${first}, then ${second}. ${rooms} rooms, no wandering.`,
  };
}

/** Not staying here: one room checked is enough. */
export function notHereQuestion(rng: Rng): PickQ {
  const { rooms, beds, absent } = checkedIn(rng);
  const r = roomOf(absent, rooms);
  return {
    prompt: `"Is ${absent} staying here?" ${absent} adds up to ${letterSum(absent)}, and ${letterSum(absent)} mod ${rooms} = ${r}. Room ${r} has no ${absent}. What now?`,
    tiles: hotelTiles(beds),
    options: sentences(rng, `Say no: ${absent} isn't staying here`, ['Check the other rooms, just in case', 'Check the room next door']),
    answer: 'right',
    why: `The machine gives the same room for the same name every time. If ${absent} were here, they would be in room ${r}. They aren't, so they aren't anywhere in the hotel.`,
    right: `Yes. One room proves it: ${absent} isn't here.`,
  };
}

/** How many guests do you look at? Only the ones in that one room. */
export function checksQuestion(rng: Rng): PickQ {
  const { rooms, beds, shared, checkins } = checkedIn(rng);
  const top = beds[shared][1];
  const answer = beds[shared].length;
  return {
    prompt: `Someone asks for ${top}, who adds up to ${letterSum(top)} (room ${letterSum(top) % rooms}). How many guests do you look at to find ${top}?`,
    tiles: hotelTiles(beds),
    options: choices(rng, answer, [checkins.length, rooms, 1, answer + 1], String, (v) => (v === 1 ? '1 guest' : `${v} guests`), (v) => v >= 1),
    answer: String(answer),
    why: `Open room ${shared} only and read its list from the bottom bunk: ${beds[shared].join(', then ')}. That's ${answer} guests. Nobody in the other rooms gets looked at.`,
    right: `Yes, ${answer}: just the guests sharing room ${shared}.`,
  };
}

/** Guests spread evenly: how long is each list? The load factor. */
export function loadQuestion(rng: Rng): PickQ {
  const rooms = rng.pick([4, 5, 8, 10]);
  const each = rng.int(2, 6);
  const guests = rooms * each;
  return {
    prompt: `${guests} guests check into ${rooms} rooms, and the machine spreads them evenly. How many guests share each room?`,
    big: `${guests} guests ÷ ${rooms} rooms`,
    options: numberChoices(rng, each, [guests, rooms, each + 1, guests - rooms]),
    answer: String(each),
    why: `${guests} ÷ ${rooms} = ${each}. Each room's list is about ${each} long, so a lookup checks about ${each} guests. Building more rooms makes the lists shorter.`,
    right: `Yes, about ${each} per room. Guests ÷ rooms is called the load factor.`,
  };
}

/** A broken machine that sends everyone to room 0. */
export function badMachineQuestion(rng: Rng): PickQ {
  const n = rng.pick([50, 100, 200, 1000]);
  return {
    prompt: `A broken machine sends all ${n} guests to room 0. How long does it take to find one guest now?`,
    big: `room 0: ${n} guests`,
    options: sentences(rng, `Up to ${n} checks: one long list, O(n)`, ['Still one check, O(1)', 'About half a check']),
    answer: 'right',
    why: `With everyone in one room, the list in room 0 is ${n} long. Finding a guest means reading down it, like Mail Street: O(n). A good machine spreads guests out.`,
    right: `Yes. A hash table is only fast when the machine spreads guests across the rooms.`,
  };
}

export const bunkBedsRules = makePickRules((rng, size) => {
  const makers = [whereSleepQuestion, notHereQuestion, checksQuestion, rng.pick([loadQuestion, badMachineQuestion]), whereSleepQuestion];
  return rng.shuffle(makers.slice(0, size).map((m) => m(rng)));
});
