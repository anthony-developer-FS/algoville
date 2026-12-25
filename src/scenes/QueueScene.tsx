import React from 'react';
import { View } from 'react-native';
import { T } from '../components/Ink';
import { Mover } from '../components/Mover';
import { C } from '../theme';
import type { SceneProps, Step } from './types';

type Person = { id: string; color: string; slot: number | null; gone: boolean };
type S = { people: Person[]; highlight?: string };

const PEOPLE: [string, string][] = [
  ['Ana', C.blush],
  ['Ben', C.sky],
  ['Cy', C.mint],
  ['Dee', C.sun],
  ['Eli', C.paper],
];

export function buildQueueSteps(): Step<S>[] {
  const people: Person[] = [];
  const line: Person[] = [];
  const snap = () => people.map((p) => ({ ...p }));
  const steps: Step<S>[] = [{ caption: 'The café opens. The barista serves whoever has waited longest: the front of the line.', state: { people: [] } }];
  const ops: (number | 'serve')[] = [0, 1, 2, 'serve', 3, 'serve', 4, 'serve'];
  for (const op of ops) {
    if (op === 'serve') {
      const p = line.shift()!;
      p.slot = null;
      p.gone = true;
      line.forEach((q, i) => (q.slot = i));
      steps.push({ caption: `dequeue(): ${p.id} was first in line, so ${p.id} gets coffee first. Everyone shuffles forward.`, state: { people: snap(), highlight: p.id }, mood: 'wow' });
    } else {
      const [id, color] = PEOPLE[op];
      const p: Person = { id, color, slot: line.length, gone: false };
      people.push(p);
      line.push(p);
      steps.push({ caption: `enqueue(${id}): ${id} walks in and joins the back of the line.`, state: { people: snap(), highlight: id } });
    }
  }
  steps.push({ caption: 'First in, first out (FIFO). Nobody cuts the line, so service is fair.', state: { people: snap() }, mood: 'happy' });
  return steps;
}

export function Person({ color, name, hot }: { color: string; name: string; hot: boolean }) {
  return (
    <View style={{ alignItems: 'center', width: 54 }}>
      <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: '#F7D2B0', borderWidth: 3, borderColor: C.ink, zIndex: 2, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', gap: 6 }}>
        <View style={{ width: 4, height: 5, borderRadius: 2, backgroundColor: C.ink }} />
        <View style={{ width: 4, height: 5, borderRadius: 2, backgroundColor: C.ink }} />
      </View>
      <View style={{ width: 40, height: 44, marginTop: -4, borderTopLeftRadius: 18, borderTopRightRadius: 18, borderBottomLeftRadius: 6, borderBottomRightRadius: 6, backgroundColor: color, borderWidth: 3, borderColor: hot ? C.tomato : C.ink }} />
      <T v="small" style={{ marginTop: 2 }}>
        {name}
      </T>
    </View>
  );
}

export function QueueScene({ state, w, h }: SceneProps<S>) {
  const counterW = Math.max(70, w * 0.2);
  const gap = Math.min(64, (w - counterW - 20) / 5);
  const floorY = h - 40;
  const personY = floorY - 96;
  const count = state.people.filter((p) => !p.gone).length;
  const slotX = (i: number) => counterW + 6 + i * gap;
  return (
    <View style={{ width: w, height: h }}>
      <View style={{ position: 'absolute', left: 0, right: 0, top: floorY, height: 3, backgroundColor: C.ink }} />
      {/* counter + barista */}
      <View style={{ position: 'absolute', left: 6, top: floorY - 58, width: counterW - 12, height: 58, backgroundColor: C.pool, borderWidth: 3, borderColor: C.ink, borderTopLeftRadius: 8, borderTopRightRadius: 8, alignItems: 'center', paddingTop: 6 }}>
        <T v="small" color={C.paper}>
          barista
        </T>
      </View>
      <View style={{ position: 'absolute', left: counterW / 2 - 12, top: floorY - 80, width: 24, height: 22, backgroundColor: C.paper, borderWidth: 3, borderColor: C.ink, borderBottomLeftRadius: 8, borderBottomRightRadius: 8 }} />

      {state.people.map((p) => {
        const x = p.gone ? 0 : slotX(p.slot!);
        const y = p.gone ? 0 : personY;
        return (
          <Mover key={p.id} x={x} y={y} from={{ x: w + 20, y: personY }} opacity={p.gone ? 0 : 1} scale={p.gone ? 0.5 : 1}>
            <Person color={p.color} name={p.id} hot={state.highlight === p.id} />
          </Mover>
        );
      })}

      {count > 0 && (
        <>
          <Mover x={slotX(0) + 4} y={floorY + 8}>
            <Tag text="front" bg={C.tomato} />
          </Mover>
          <Mover x={slotX(count - 1) + 4} y={floorY + 8} opacity={count > 1 ? 1 : 0}>
            <Tag text="back" bg={C.ink} />
          </Mover>
        </>
      )}
    </View>
  );
}

function Tag({ text, bg }: { text: string; bg: string }) {
  return (
    <View style={{ backgroundColor: bg, borderRadius: 6, paddingHorizontal: 8, paddingVertical: 1 }}>
      <T v="small" color={C.paper}>
        {text}
      </T>
    </View>
  );
}
