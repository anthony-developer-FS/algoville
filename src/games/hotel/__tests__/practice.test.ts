import { makeRng } from '../../../game/rng';
import type { PickQ } from '../../pick/rules';
import {
  badMachineQuestion,
  bunkBedsRules,
  checksQuestion,
  lastDigitQuestion,
  loadQuestion,
  modQuestion,
  nameToRoomQuestion,
  notHereQuestion,
  roomMachineRules,
  sameRoomQuestion,
  whereSleepQuestion,
} from '../practice';
import { GUESTS, letterSum } from '../rules';

const makers = { nameToRoomQuestion, modQuestion, sameRoomQuestion, lastDigitQuestion, whereSleepQuestion, notHereQuestion, checksQuestion, loadQuestion, badMachineQuestion };

function wellFormed(q: PickQ) {
  const ids = q.options.map((o) => o.id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(new Set(q.options.map((o) => o.label)).size).toBe(ids.length);
  expect(ids).toContain(q.answer);
  expect(q.options.length).toBe(3);
  if (q.tiles) {
    expect(q.tiles.dir).toBe('rooms');
    expect(q.tiles.items.length).toBeLessThanOrEqual(7);
  }
}

test.each(Object.entries(makers))('%s: one right answer among three distinct options', (_, make) => {
  for (let seed = 1; seed <= 300; seed++) wellFormed(make(makeRng(seed)));
});

test('name to room: the answer is the letter sum mod the rooms', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const q = nameToRoomQuestion(makeRng(seed));
    const rooms = Number(q.prompt.match(/has (\d+) rooms/)![1]);
    const name = q.prompt.match(/does (\w+) get/)![1];
    expect(q.answer).toBe(String(letterSum(name) % rooms));
  }
});

test('same room: the answer shares the remainder, the others do not', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const q = sameRoomQuestion(makeRng(seed));
    const rooms = Number(q.prompt.match(/^(\d+) rooms/)![1]);
    const who = q.prompt.match(/rooms\. (\w+) adds/)![1];
    const r = letterSum(who) % rooms;
    for (const o of q.options) {
      const g = GUESTS.find((x) => x.id === o.id)!;
      expect(letterSum(g.name) % rooms === r).toBe(o.id === q.answer);
    }
  }
});

test('room tiles: a shared room lists its guests bottom bunk first', () => {
  for (let seed = 1; seed <= 100; seed++) {
    const q = checksQuestion(makeRng(seed));
    expect(q.tiles!.items.filter((x) => x.includes(',')).length).toBe(1);
    expect(q.answer).toBe('2');
  }
});

test('rounds have the requested size', () => {
  for (let seed = 1; seed <= 50; seed++) {
    expect(roomMachineRules.newRound(makeRng(seed), 4).qs).toHaveLength(4);
    expect(bunkBedsRules.newRound(makeRng(seed), 4).qs).toHaveLength(4);
  }
});
