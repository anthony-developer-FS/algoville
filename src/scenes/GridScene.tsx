import React from 'react';
import { View } from 'react-native';
import { RiderArt } from '../components/BusArt';
import { T } from '../components/Ink';
import { Mover } from '../components/Mover';
import { HallLabels, SeatArt, StageArt, TicketStub, hallLayout } from '../components/TheaterArt';
import { C, F } from '../theme';
import type { SceneProps, Step } from './types';

/** The scene's guests. Kept in step with the sample code in samples.ts (theater). */
const GUEST: Record<string, { name: string; color: string }> = {
  ada: { name: 'Ada', color: '#FFB8C6' },
  bo: { name: 'Bo', color: '#A6E1F5' },
  cy: { name: 'Cy', color: '#C9F0DC' },
  dot: { name: 'Dot', color: '#FFDB70' },
};

const ROWS = 3;
const WIDTH = 4;

type S = {
  /** grid[row][seat]: a guest id, or null for a free seat. */
  grid: (string | null)[][];
  /** The guest at the door and what their ticket says. */
  door?: { id: string; text: string };
  /** A whole row lit up, while finding the row. */
  row?: number;
  /** One seat outlined in tomato. */
  hot?: { row: number; seat: number };
  /** Each seat's single number printed on it. */
  nums?: boolean;
  /** The hall unrolled into one long line of seats, the way memory holds it. */
  strip?: boolean;
  /** A tag under the hall, e.g. "seats[1][2]". */
  tag?: string;
};

export function buildGridSteps(): Step<S>[] {
  const grid: (string | null)[][] = Array.from({ length: ROWS }, () => Array.from({ length: WIDTH }, () => null));
  const snap = (extra: Partial<S> = {}): S => ({ grid: grid.map((r) => [...r]), ...extra });
  const steps: Step<S>[] = [];

  steps.push({
    caption: 'Welcome to the Theater! The hall is a 2D grid: 3 rows of 4 seats. Rows count back from the stage, starting at 0. Seats count across from the left, also from 0.',
    state: snap(),
    mood: 'happy',
  });

  steps.push({ caption: 'Ada\'s ticket says row 1, seat 2. Find the row first: row 1 is the second row back.', state: snap({ door: { id: 'ada', text: 'ROW 1 · SEAT 2' }, row: 1 }), mood: 'think' });
  grid[1][2] = 'ada';
  steps.push({ caption: 'Then go across that row to seat 2. Ada sits in seats[1][2]: two numbers, one jump.', state: snap({ hot: { row: 1, seat: 2 }, tag: 'seats[1][2]' }) });

  steps.push({ caption: 'Bo has row 2, seat 0: the back row, on the left wall.', state: snap({ door: { id: 'bo', text: 'ROW 2 · SEAT 0' }, row: 2 }) });
  grid[2][0] = 'bo';
  steps.push({ caption: 'Bo sits in seats[2][0].', state: snap({ hot: { row: 2, seat: 0 }, tag: 'seats[2][0]' }) });

  steps.push({
    caption: 'Cy has row 0, seat 3. Careful: that is not row 3, seat 0. There is no row 3! Order matters: row first, then seat.',
    state: snap({ door: { id: 'cy', text: 'ROW 0 · SEAT 3' }, row: 0 }),
    mood: 'think',
  });
  grid[0][3] = 'cy';
  steps.push({ caption: 'Cy takes the front row, far right: seats[0][3].', state: snap({ hot: { row: 0, seat: 3 }, tag: 'seats[0][3]' }), mood: 'happy' });

  steps.push({
    caption: 'The box office printer can only print one number. It counts seats row by row: row 0 is 0 to 3, row 1 is 4 to 7, row 2 is 8 to 11.',
    state: snap({ nums: true }),
  });
  steps.push({
    caption: 'Dot\'s ticket says 9. Each row has 4 seats, so 9 ÷ 4 = 2 rows, remainder 1. Row 2, seat 1.',
    state: snap({ nums: true, door: { id: 'dot', text: 'No. 9' }, row: 2 }),
    mood: 'think',
  });
  grid[2][1] = 'dot';
  steps.push({ caption: 'Dot sits in row 2, seat 1. Going back: row × width + seat = 2 × 4 + 1 = 9.', state: snap({ nums: true, hot: { row: 2, seat: 1 }, tag: '2 × 4 + 1 = 9' }) });

  steps.push({
    caption: 'This is how a computer keeps a grid: one long line of memory, row 0, then row 1, then row 2. Ada\'s seat, row 1, seat 2, is spot 1 × 4 + 2 = 6.',
    state: snap({ nums: true, strip: true, hot: { row: 1, seat: 2 }, tag: '1 × 4 + 2 = 6' }),
    mood: 'wow',
  });
  steps.push({
    caption: 'Any seat is one jump: O(1), by row and seat or by number. Visiting every seat takes rows × width steps: 3 × 4 = 12.',
    state: snap({ strip: true }),
    mood: 'happy',
  });
  return steps;
}

export function GridScene({ state, w, h }: SceneProps<S>) {
  const L = hallLayout(w, ROWS, WIDTH, { top: 44, maxSeat: 50 });
  const d = Math.round(L.s * 0.62);
  const seatXY = (row: number, seat: number) => ({ x: L.xOf(seat) + (L.s - d) / 2, y: L.yOf(row) + L.s * 0.1 });
  const doorXY = { x: w - d - 14, y: 8 };

  const guests: { id: string; x: number; y: number }[] = [];
  state.grid.forEach((r, row) => r.forEach((id, seat) => id && guests.push({ id, ...seatXY(row, seat) })));
  if (state.door) guests.push({ id: state.door.id, ...doorXY });

  // The unrolled hall: 12 little boxes in one line.
  const n = ROWS * WIDTH;
  const cell = Math.min(34, (w - 24) / n);
  const stripLeft = (w - cell * n) / 2;
  const stripTop = h - cell - 24;

  return (
    <View style={{ width: w, height: h }}>
      {state.door && (
        <View style={{ position: 'absolute', right: d + 22, top: 12 }}>
          <TicketStub text={state.door.text} />
        </View>
      )}

      <StageArt x={L.left - 6} y={L.stageTop} width={L.gridW + 12} height={L.stageH} />
      {state.row != null && (
        <View pointerEvents="none" style={{ position: 'absolute', left: L.left - 6, top: L.yOf(state.row) - 3, width: L.gridW + 12, height: L.s + 6, backgroundColor: C.sun, borderRadius: 10, borderWidth: 2, borderColor: C.ink, borderStyle: 'dashed' }} />
      )}
      <HallLabels L={L} rows={ROWS} width={WIDTH} hotRow={state.row ?? state.hot?.row} hotSeat={state.hot?.seat} />
      {state.grid.map((r, row) =>
        r.map((_, seat) => (
          <View key={`s${row}-${seat}`} style={{ position: 'absolute', left: L.xOf(seat), top: L.yOf(row) }}>
            <SeatArt s={L.s} hot={state.hot?.row === row && state.hot?.seat === seat} />
            {state.nums && (
              <View style={{ position: 'absolute', right: -4, bottom: -4, backgroundColor: C.paper, borderWidth: 2, borderColor: C.ink, borderRadius: 8, paddingHorizontal: 3 }}>
                <T v="small" style={{ fontFamily: F.mono, fontSize: 11, lineHeight: 14 }}>
                  {row * WIDTH + seat}
                </T>
              </View>
            )}
          </View>
        )),
      )}

      {guests.map(({ id, x, y }) => (
        <Mover key={id} x={x} y={y} from={{ x: w, y: 8 }} bouncy>
          <RiderArt d={d} color={GUEST[id].color} letter={GUEST[id].name[0]} />
        </Mover>
      ))}

      {state.tag && (
        <View style={{ position: 'absolute', left: 0, right: 0, top: L.bottom + 26, alignItems: 'center' }}>
          <View style={{ backgroundColor: C.ink, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3 }}>
            <T v="small" color={C.paper} style={{ fontFamily: F.mono }}>
              {state.tag}
            </T>
          </View>
        </View>
      )}

      {state.strip && (
        <Mover x={stripLeft} y={stripTop - 18} from={{ x: stripLeft, y: h }}>
          <View style={{ flexDirection: 'row' }}>
            {Array.from({ length: ROWS }, (_, r) => (
              <View key={r} style={{ width: cell * WIDTH, alignItems: 'center' }}>
                <T v="small" color={C.shade} style={{ fontFamily: F.mono, fontSize: 11, lineHeight: 16 }}>
                  row {r}
                </T>
              </View>
            ))}
          </View>
          <View style={{ flexDirection: 'row' }}>
            {Array.from({ length: n }, (_, i) => {
              const row = Math.floor(i / WIDTH);
              const id = state.grid[row][i % WIDTH];
              const hot = state.hot && state.hot.row * WIDTH + state.hot.seat === i;
              return (
                <View key={i} style={{ width: cell, alignItems: 'center' }}>
                  <View
                    style={{
                      width: cell - 2,
                      height: cell - 2,
                      backgroundColor: id ? GUEST[id].color : row % 2 ? '#F3D2D8' : C.paper,
                      borderWidth: hot ? 3 : 2,
                      borderColor: hot ? C.tomato : C.ink,
                      borderRadius: 5,
                      alignItems: 'center',
                      justifyContent: 'center',
                    }}
                  >
                    <T v="small" style={{ fontSize: 12, lineHeight: 15 }}>
                      {id ? GUEST[id].name[0] : ''}
                    </T>
                  </View>
                  <T v="small" color={hot ? C.tomato : C.shade} style={{ fontFamily: F.mono, fontSize: 10, lineHeight: 13 }}>
                    {i}
                  </T>
                </View>
              );
            })}
          </View>
        </Mover>
      )}
    </View>
  );
}
