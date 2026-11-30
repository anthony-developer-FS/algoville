import React from 'react';
import { View } from 'react-native';
import Svg, { Line, Polygon } from 'react-native-svg';
import { T } from '../components/Ink';
import { Mover } from '../components/Mover';
import { C } from '../theme';
import type { SceneProps, Step } from './types';

type Car = { id: string; label: string; color: string; slot: number; row: 0 | 1; gone?: boolean };
type S = { cars: Car[]; links: [string, string, boolean?][]; pointer: string | null };

const base: Record<string, Omit<Car, 'slot' | 'row'>> = {
  E: { id: 'E', label: 'Engine', color: C.tomato },
  A: { id: 'A', label: 'Apples', color: C.blush },
  B: { id: 'B', label: 'Books', color: C.sky },
  C: { id: 'C', label: 'Corn', color: C.sun },
  D: { id: 'D', label: 'Ducks', color: C.mint },
};
const car = (id: string, slot: number, row: 0 | 1 = 0, gone = false): Car => ({ ...base[id], slot, row, gone });

export function buildLinkedListSteps(): Step<S>[] {
  return [
    {
      caption: "Each car knows only one thing: which car is hooked behind it. That hook is the 'next' pointer. The engine is the head.",
      state: { cars: [car('E', 0), car('A', 1), car('B', 2), car('D', 3)], links: [['E', 'A'], ['A', 'B'], ['B', 'D']], pointer: null },
    },
    {
      caption: 'Goal: add Corn right after Books. There is no shortcut to Books, so the conductor starts at the head.',
      state: { cars: [car('E', 0), car('A', 1), car('B', 2), car('D', 3)], links: [['E', 'A'], ['A', 'B'], ['B', 'D']], pointer: 'E' },
      mood: 'think',
    },
    {
      caption: "Follow the engine's hook to Apples...",
      state: { cars: [car('E', 0), car('A', 1), car('B', 2), car('D', 3)], links: [['E', 'A', true], ['A', 'B'], ['B', 'D']], pointer: 'A' },
      mood: 'think',
    },
    {
      caption: "...then Apples' hook to Books. Found it! Walking the list takes one step per car.",
      state: { cars: [car('E', 0), car('A', 1), car('B', 2), car('D', 3)], links: [['E', 'A'], ['A', 'B', true], ['B', 'D']], pointer: 'B' },
    },
    {
      caption: 'Corn rolls in. First, hook Corn to whatever Books points at: Ducks.',
      state: { cars: [car('E', 0), car('A', 1), car('B', 2), car('C', 2.5, 1), car('D', 3)], links: [['E', 'A'], ['A', 'B'], ['B', 'D'], ['C', 'D', true]], pointer: 'B' },
    },
    {
      caption: 'Now unhook Books from Ducks and hook it to Corn. No other car had to move!',
      state: { cars: [car('E', 0), car('A', 1), car('B', 2), car('C', 2.5, 1), car('D', 3)], links: [['E', 'A'], ['A', 'B'], ['B', 'C', true], ['C', 'D']], pointer: 'B' },
      mood: 'wow',
    },
    {
      caption: 'Straighten up. Inserting cost a walk to the spot plus just two hook changes.',
      state: { cars: [car('E', 0), car('A', 1), car('B', 2), car('C', 3), car('D', 4)], links: [['E', 'A'], ['A', 'B'], ['B', 'C'], ['C', 'D']], pointer: null },
    },
    {
      caption: 'Removing Apples is even easier: hook the engine straight to Books.',
      state: { cars: [car('E', 0), car('A', 1, 1), car('B', 2), car('C', 3), car('D', 4)], links: [['E', 'B', true], ['B', 'C'], ['C', 'D']], pointer: 'E' },
    },
    {
      caption: 'Apples rolls away. The train is now Engine, Books, Corn, Ducks.',
      state: { cars: [car('E', 0), car('A', 1, 1, true), car('B', 1), car('C', 2), car('D', 3)], links: [['E', 'B'], ['B', 'C'], ['C', 'D']], pointer: null },
      mood: 'happy',
    },
  ];
}

export function LinkedListScene({ state, w, h }: SceneProps<S>) {
  const gapX = 18;
  const cw = Math.min(104, (w - 16 - gapX * 4) / 5);
  const ox = Math.max(8, (w - (cw * 5 + gapX * 4)) / 2);
  const ch = 50;
  const y0 = h * 0.62 - ch / 2;
  const y1 = y0 - 92;
  const pos = (c: Car) => ({ x: ox + c.slot * (cw + gapX), y: c.row === 0 ? y0 : y1 });
  const byId = Object.fromEntries(state.cars.map((c) => [c.id, c]));
  const pointerCar = state.pointer ? byId[state.pointer] : null;

  return (
    <View style={{ width: w, height: h }}>
      {/* track */}
      <View style={{ position: 'absolute', left: 0, right: 0, top: y0 + ch + 12, height: 4, backgroundColor: C.ink }} />
      {Array.from({ length: Math.ceil(w / 22) }).map((_, i) => (
        <View key={i} style={{ position: 'absolute', left: i * 22, top: y0 + ch + 8, width: 10, height: 12, backgroundColor: C.shade, borderRadius: 2, opacity: 0.6 }} />
      ))}

      <Svg width={w} height={h} style={{ position: 'absolute', left: 0, top: 0 }}>
        {state.links.map(([a, b, hot]) => {
          const pa = pos(byId[a]);
          const pb = pos(byId[b]);
          const ra = byId[a].row;
          const rb = byId[b].row;
          let x1 = pa.x + cw;
          let y1 = pa.y + ch / 2;
          let x2 = pb.x - 2;
          let y2 = pb.y + ch / 2;
          if (ra === 0 && rb === 1) {
            x1 = pa.x + cw * 0.75;
            y1 = pa.y - 2;
            x2 = pb.x + cw * 0.25;
            y2 = pb.y + ch + 12;
          } else if (ra === 1 && rb === 0) {
            x1 = pa.x + cw * 0.75;
            y1 = pa.y + ch + 12;
            x2 = pb.x + cw * 0.4;
            y2 = pb.y - 4;
          }
          const ang = Math.atan2(y2 - y1, x2 - x1);
          const ah = 9;
          const p1 = `${x2},${y2}`;
          const p2 = `${x2 - ah * Math.cos(ang - 0.5)},${y2 - ah * Math.sin(ang - 0.5)}`;
          const p3 = `${x2 - ah * Math.cos(ang + 0.5)},${y2 - ah * Math.sin(ang + 0.5)}`;
          const col = hot ? C.tomato : C.ink;
          return (
            <React.Fragment key={a + b}>
              <Line x1={x1} y1={y1} x2={x2} y2={y2} stroke={col} strokeWidth={hot ? 5 : 3.5} strokeLinecap="round" />
              <Polygon points={`${p1} ${p2} ${p3}`} fill={col} />
            </React.Fragment>
          );
        })}
      </Svg>

      {state.cars.map((c) => {
        const p = pos(c);
        const engine = c.id === 'E';
        return (
          <Mover key={c.id} x={c.gone ? p.x - 40 : p.x} y={c.gone ? p.y - 30 : p.y} opacity={c.gone ? 0 : 1} from={{ x: w + 20, y: p.y }}>
            <View style={{ width: cw, height: ch, backgroundColor: c.color, borderWidth: 3, borderColor: C.ink, borderRadius: engine ? 14 : 6, borderTopRightRadius: engine ? 24 : 6, alignItems: 'center', justifyContent: 'center' }}>
              <T v="small" style={{ fontSize: cw < 64 ? 11 : 14 }} color={engine ? C.paper : C.ink}>
                {c.label}
              </T>
            </View>
            <View style={{ flexDirection: 'row', justifyContent: 'space-around', marginTop: -6 }}>
              <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: C.ink }} />
              <View style={{ width: 14, height: 14, borderRadius: 7, backgroundColor: C.ink }} />
            </View>
          </Mover>
        );
      })}

      <Mover x={pointerCar ? pos(pointerCar).x + cw / 2 - 30 : -80} y={pointerCar ? pos(pointerCar).y + ch + 26 : y0 + ch + 26} opacity={pointerCar ? 1 : 0}>
        <View style={{ width: 60, alignItems: 'center' }}>
          <View style={{ width: 0, height: 0, borderLeftWidth: 8, borderRightWidth: 8, borderBottomWidth: 10, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderBottomColor: C.ink }} />
          <View style={{ backgroundColor: C.ink, paddingHorizontal: 6, paddingVertical: 1, borderRadius: 6 }}>
            <T v="small" color={C.paper} style={{ fontSize: 12 }}>
              conductor
            </T>
          </View>
        </View>
      </Mover>
    </View>
  );
}
