import React from 'react';
import { View } from 'react-native';
import { T } from '../components/Ink';
import { Mover } from '../components/Mover';
import { C } from '../theme';
import type { SceneProps, Step } from './types';

type Plate = { id: string; label: string; color: string; slot: number | null; served: number | null };
type S = { plates: Plate[]; highlight?: string };

const FLAVORS: [string, string][] = [
  ['Blueberry', C.sky],
  ['Strawberry', C.blush],
  ['Banana', C.sun],
  ['Matcha', C.mint],
];

export function buildStackSteps(): Step<S>[] {
  const plates: Plate[] = [];
  const stack: Plate[] = [];
  let served = 0;
  const snap = (): Plate[] => plates.map((p) => ({ ...p }));
  const steps: Step<S>[] = [
    { caption: "The diner's plate stack is empty. Plates can only be added to, or taken from, the top.", state: { plates: [] }, mood: 'happy' },
  ];
  const ops: (number | 'pop')[] = [0, 1, 2, 'pop', 3, 'pop', 'pop'];
  for (const op of ops) {
    if (op === 'pop') {
      const p = stack.pop()!;
      p.slot = null;
      p.served = served++;
      steps.push({
        caption: `pop(): a hungry customer grabs the top plate, ${p.label}. It was the most recent one added.`,
        state: { plates: snap(), highlight: p.id },
        mood: 'wow',
      });
    } else {
      const [label, color] = FLAVORS[op];
      const p: Plate = { id: label, label, color, slot: stack.length, served: null };
      plates.push(p);
      stack.push(p);
      steps.push({ caption: `push(${label}): the cook drops a fresh plate on top of the pile.`, state: { plates: snap(), highlight: p.id } });
    }
  }
  steps.push({
    caption: 'Last in, first out (LIFO). Blueberry went in first, so it is still waiting at the bottom.',
    state: { plates: plates.map((p) => ({ ...p })) },
    mood: 'happy',
  });
  return steps;
}

export function StackScene({ state, w, h }: SceneProps<S>) {
  const pw = Math.min(150, w * 0.38);
  const ph = 30;
  const cx = w * 0.32;
  const floorY = h - 38;
  const tableX = w * 0.8;
  const stackSize = state.plates.filter((p) => p.slot !== null).length;
  const topY = stackSize === 0 ? floorY - 22 : floorY - stackSize * (ph + 4) + 4;

  return (
    <View style={{ width: w, height: h }}>
      {/* counter */}
      <View style={{ position: 'absolute', left: cx - pw * 0.75, top: floorY, width: pw * 1.5, height: 46, backgroundColor: C.tomato, borderColor: C.ink, borderWidth: 3, borderTopLeftRadius: 10, borderTopRightRadius: 10 }} />
      <T v="small" style={{ position: 'absolute', left: cx - 40, width: 80, textAlign: 'center', top: floorY + 6 }} color={C.paper}>
        stack
      </T>
      {/* customer table */}
      <View style={{ position: 'absolute', left: tableX - 46, top: floorY - 20, width: 92, height: 12, backgroundColor: C.paper, borderColor: C.ink, borderWidth: 3, borderRadius: 6 }} />
      <View style={{ position: 'absolute', left: tableX - 5, top: floorY - 10, width: 10, height: 50, backgroundColor: C.ink }} />
      <T v="small" style={{ position: 'absolute', left: tableX - 50, width: 100, textAlign: 'center', top: 10 }} color={C.shade}>
        served
      </T>

      {state.plates.map((p) => {
        const inStack = p.slot !== null;
        const x = inStack ? cx - pw / 2 : tableX - pw / 2;
        const y = inStack ? floorY - (p.slot! + 1) * (ph + 4) : floorY - 20 - ph * 0.7 - p.served! * 12;
        const hot = state.highlight === p.id;
        return (
          <Mover key={p.id} x={x} y={y} scale={inStack ? 1 : 0.62} from={{ x, y: -60 }} bouncy>
            <View
              style={{
                width: pw,
                height: ph,
                borderRadius: ph / 2,
                backgroundColor: C.paper,
                borderWidth: 3,
                borderColor: hot ? C.tomato : C.ink,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <View style={{ position: 'absolute', left: 14, right: 14, top: 4, bottom: 4, borderRadius: 99, backgroundColor: p.color, borderWidth: 2, borderColor: C.ink }} />
              <T v="small">{p.label}</T>
            </View>
          </Mover>
        );
      })}

      <Mover x={cx + pw / 2 + 8} y={topY} opacity={1}>
        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
          <View style={{ width: 0, height: 0, borderTopWidth: 8, borderBottomWidth: 8, borderRightWidth: 12, borderTopColor: 'transparent', borderBottomColor: 'transparent', borderRightColor: C.ink }} />
          <View style={{ backgroundColor: C.ink, paddingHorizontal: 8, paddingVertical: 2, borderRadius: 6 }}>
            <T v="small" color={C.paper}>
              {stackSize === 0 ? 'empty' : 'top'}
            </T>
          </View>
        </View>
      </Mover>
    </View>
  );
}
