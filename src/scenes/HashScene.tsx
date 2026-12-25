import React from 'react';
import { View } from 'react-native';
import { RiderArt } from '../components/BusArt';
import { DeskMachine, HotelSign, RoomArt, hotelLayout } from '../components/HotelArt';
import { T } from '../components/Ink';
import { Mover } from '../components/Mover';
import { letterSum, modText, sumText } from '../games/hotel/rules';
import { C, F } from '../theme';
import type { SceneProps, Step } from './types';

/** The scene's guests. Kept in step with the sample code in samples.ts (hash-hotel). */
const GUEST: Record<string, { name: string; color: string }> = {
  ada: { name: 'Ada', color: '#FFB8C6' },
  bo: { name: 'Bo', color: '#A6E1F5' },
  cy: { name: 'Cy', color: '#C9F0DC' },
  kit: { name: 'Kit', color: '#CDE7FF' },
  flo: { name: 'Flo', color: '#FFD0A8' },
  gil: { name: 'Gil', color: '#B8E986' },
};

const ROOMS = 5;
const ROOMS_TOP = 160;

type S = {
  /** beds[room]: guest ids, bottom bunk first. */
  beds: string[][];
  /** The guest at the desk. */
  desk?: string;
  /** A name being asked about (drawn as a question card at the desk). */
  ask?: string;
  /** What the machine prints. */
  lines?: string[];
  /** One room outlined in tomato. */
  hot?: number;
  /** The one room being opened and checked; every other room dims. */
  open?: number;
  /** A tag under the rooms' sign, e.g. "33 mod 5 = 3". */
  tag?: string;
};

const machine = (id: string, done = true) => {
  const n = GUEST[id].name;
  return [sumText(n), done ? `${letterSum(n)} mod ${ROOMS} = ${letterSum(n) % ROOMS}` : `${letterSum(n)} mod ${ROOMS} = ?`];
};

export function buildHashSteps(): Step<S>[] {
  const beds: string[][] = Array.from({ length: ROOMS }, () => []);
  const snap = (extra: Partial<S> = {}): S => ({ beds: beds.map((b) => [...b]), ...extra });
  const steps: Step<S>[] = [];
  const room = (id: string) => letterSum(GUEST[id].name) % ROOMS;

  steps.push({
    caption: 'Welcome to Hash Hotel! It has 5 rooms, numbered 0 to 4. Walking every hall to find a guest would be slow, so the front desk has a machine that turns a name into a room number.',
    state: snap({ lines: ['Name in, room number out.', 'Same name, same room, every time.'] }),
    mood: 'happy',
  });

  steps.push({
    caption: 'Ada arrives. Step 1: the machine turns each letter into a number, A = 1, B = 2 … Z = 26, and adds them up. A + D + A = 1 + 4 + 1 = 6.',
    state: snap({ desk: 'ada', lines: [sumText('Ada'), `6 mod ${ROOMS} = ?`] }),
    mood: 'think',
  });
  beds[room('ada')].push('ada');
  steps.push({
    caption: 'Step 2: 6 mod 5. Divide by the 5 rooms and keep the remainder: 6 ÷ 5 = 1 remainder 1. Ada goes to room 1.',
    state: snap({ lines: machine('ada'), hot: 1, tag: modText('Ada', ROOMS) }),
  });

  beds[room('bo')].push('bo');
  steps.push({ caption: 'Bo: 2 + 15 = 17, and 17 mod 5 = 2. Room 2.', state: snap({ lines: machine('bo'), hot: 2, tag: modText('Bo', ROOMS) }) });
  beds[room('cy')].push('cy');
  steps.push({ caption: 'Cy: 3 + 25 = 28, and 28 mod 5 = 3. Room 3.', state: snap({ lines: machine('cy'), hot: 3, tag: modText('Cy', ROOMS) }) });
  beds[room('kit')].push('kit');
  steps.push({ caption: 'Kit: 11 + 9 + 20 = 40, and 40 mod 5 = 0. Room 0. A remainder of 0 is a real room too.', state: snap({ lines: machine('kit'), hot: 0, tag: modText('Kit', ROOMS) }) });

  steps.push({
    caption: 'Now Flo: 6 + 12 + 15 = 33, and 33 mod 5 = 3. Room 3. But Cy is already in room 3! Two names, one room: that is a collision.',
    state: snap({ desk: 'flo', lines: machine('flo'), hot: 3, tag: modText('Flo', ROOMS) }),
    mood: 'wow',
  });
  beds[room('flo')].push('flo');
  steps.push({
    caption: 'Nobody goes hunting for an empty room. Flo takes the bunk bed in room 3. Each room keeps a little list of its guests. This is called chaining.',
    state: snap({ lines: machine('flo'), hot: 3, tag: 'room 3: Cy → Flo' }),
    mood: 'happy',
  });

  steps.push({
    caption: 'Later, the phone rings: "Is Flo staying here?" Run the machine: 33 mod 5 = 3.',
    state: snap({ ask: 'flo', lines: machine('flo') }),
    mood: 'think',
  });
  steps.push({
    caption: 'Open room 3 only, and check its bunks: Cy, then Flo. Found! One room checked, not five.',
    state: snap({ ask: 'flo', lines: machine('flo'), open: 3, tag: 'one room checked' }),
    mood: 'happy',
  });

  steps.push({
    caption: '"Is Gil staying here?" G + I + L = 7 + 9 + 12 = 28, and 28 mod 5 = 3. Room 3 again.',
    state: snap({ ask: 'gil', lines: [sumText('Gil'), `28 mod ${ROOMS} = 3`] }),
    mood: 'think',
  });
  steps.push({
    caption: 'Room 3 has Cy and Flo. No Gil. And Gil could only ever be in room 3, so Gil isn\'t staying here. We never open another door.',
    state: snap({ ask: 'gil', lines: [sumText('Gil'), `28 mod ${ROOMS} = 3`], open: 3, tag: 'not in room 3, so not here' }),
    mood: 'wow',
  });

  steps.push({
    caption: 'Check in or look up: one machine run, one room. That is O(1) on average. When bunks grow tall, a real hotel builds more rooms and re-runs the machine for everyone, so lists stay short.',
    state: snap({ lines: ['check in: O(1) on average', 'look up:  O(1) on average'] }),
    mood: 'happy',
  });
  return steps;
}

export function HashScene({ state, w, h }: SceneProps<S>) {
  const L = hotelLayout(w, ROOMS, { top: ROOMS_TOP, height: h - ROOMS_TOP - 6 });
  const deskXY = { x: 14, y: 30 };

  const guests: { id: string; x: number; y: number }[] = [];
  state.beds.forEach((b, room) => b.forEach((id, bunk) => guests.push({ id, ...L.bunkXY(room, bunk) })));
  if (state.desk && !guests.some((g) => g.id === state.desk)) guests.push({ id: state.desk, ...deskXY });

  return (
    <View style={{ width: w, height: h }}>
      {state.ask && (
        <View style={{ position: 'absolute', left: 8, top: deskXY.y - 4, width: L.d + 14, alignItems: 'center', gap: 2 }}>
          <View style={{ width: L.d, height: L.d, borderRadius: 8, backgroundColor: C.paper, borderWidth: 2, borderColor: C.ink, borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' }}>
            <T v="title" style={{ fontSize: 18, lineHeight: 22 }}>
              ?
            </T>
          </View>
          <T v="small" style={{ fontSize: 11, lineHeight: 13 }}>
            {GUEST[state.ask].name}
          </T>
        </View>
      )}
      {state.lines && (
        <View style={{ position: 'absolute', left: L.d + 30, top: 16 }}>
          <DeskMachine lines={state.lines} width={Math.min(300, w - L.d - 40)} />
        </View>
      )}

      <View style={{ position: 'absolute', left: 0, top: ROOMS_TOP - 52 }}>
        {state.tag ? (
          <View style={{ alignItems: 'center', width: w, marginBottom: 6 }}>
            <View style={{ backgroundColor: C.ink, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 2 }}>
              <T v="small" color={C.paper} style={{ fontFamily: F.mono }}>
                {state.tag}
              </T>
            </View>
          </View>
        ) : (
          <View style={{ height: 26 }} />
        )}
        <HotelSign width={w} />
      </View>

      {state.beds.map((b, room) => (
        <RoomArt key={room} L={L} room={room} bunks={b.length} hot={state.hot === room} open={state.open === room} dimmed={state.open != null && state.open !== room} />
      ))}

      {guests.map(({ id, x, y }) => (
        <Mover key={id} x={x} y={y} from={deskXY} bouncy>
          <RiderArt d={L.d} color={GUEST[id].color} letter={GUEST[id].name[0]} />
        </Mover>
      ))}
    </View>
  );
}
