import React from 'react';
import { View } from 'react-native';
import { KID_W, KidFigure, kidTotalH } from '../components/KidFigure';
import { Mover } from '../components/Mover';
import { C } from '../theme';
import type { SceneProps, Step } from './types';

type Kid = { id: string; height: number; color: string; hair: string };
const KIDS: Kid[] = [
  { id: 'Mo', height: 4, color: C.sky, hair: '#5B3A29' },
  { id: 'Ivy', height: 1, color: C.blush, hair: C.ink },
  { id: 'Raj', height: 5, color: C.mint, hair: '#2E2E2E' },
  { id: 'Lu', height: 2, color: C.sun, hair: '#C2562B' },
  { id: 'Zed', height: 3, color: C.paper, hair: '#7A4E2D' },
];
type S = { order: string[]; compare: [number, number] | null; swap: boolean; sortedFrom: number };

export function buildSortSteps(): Step<S>[] {
  const order = KIDS.map((k) => k.id);
  const hOf = (id: string) => KIDS.find((k) => k.id === id)!.height;
  const n = order.length;
  let sortedFrom = n;
  const steps: Step<S>[] = [
    { caption: 'Photo day! Line up shortest to tallest. Rule: only neighbors can compare and swap.', state: { order: [...order], compare: null, swap: false, sortedFrom } },
  ];
  for (let pass = 0; pass < n - 1; pass++) {
    let swapped = false;
    for (let j = 0; j < n - 1 - pass; j++) {
      const a = order[j];
      const b = order[j + 1];
      if (hOf(a) > hOf(b)) {
        steps.push({ caption: `Is ${a} taller than ${b}? Yes, so they need to swap.`, state: { order: [...order], compare: [j, j + 1], swap: false, sortedFrom }, mood: 'think' });
        [order[j], order[j + 1]] = [order[j + 1], order[j]];
        swapped = true;
        steps.push({ caption: `Swap! ${b} steps left, ${a} steps right.`, state: { order: [...order], compare: [j, j + 1], swap: true, sortedFrom }, mood: 'wow' });
      } else {
        steps.push({ caption: `Is ${a} taller than ${b}? No, they stay put.`, state: { order: [...order], compare: [j, j + 1], swap: false, sortedFrom } });
      }
    }
    sortedFrom = n - 1 - pass;
    steps.push({
      caption: `End of pass ${pass + 1}: the tallest unsorted kid, ${order[sortedFrom]}, has bubbled to the end and is locked in.`,
      state: { order: [...order], compare: null, swap: false, sortedFrom },
    });
    if (!swapped) break;
  }
  steps.push({ caption: 'Everyone is in order! Big kids bubble right one pass at a time, which is why this is called bubble sort.', state: { order: [...order], compare: null, swap: false, sortedFrom: 0 }, mood: 'happy' });
  return steps;
}

export function SortScene({ state, w, h }: SceneProps<S>) {
  const n = KIDS.length;
  const slot = Math.min(76, (w - 20) / n);
  const left = (w - slot * n) / 2;
  const floorY = h - 34;
  const unit = Math.min(26, (h - 120) / 5);
  return (
    <View style={{ width: w, height: h }}>
      {/* ruler wall */}
      {[1, 2, 3, 4, 5].map((k) => (
        <View key={k} style={{ position: 'absolute', left: 0, right: 0, top: floorY - 46 - k * unit, height: 1.5, backgroundColor: C.ink, opacity: 0.15 }} />
      ))}
      <View style={{ position: 'absolute', left: 0, right: 0, top: floorY, height: 3, backgroundColor: C.ink }} />
      {Array.from({ length: n }).map((_, i) => (
        <View
          key={i}
          style={{ position: 'absolute', left: left + i * slot + 4, top: floorY + 6, width: slot - 8, height: 18, borderRadius: 6, backgroundColor: i >= state.sortedFrom ? C.pool : 'transparent', borderWidth: 2, borderColor: C.ink, opacity: i >= state.sortedFrom ? 1 : 0.35 }}
        />
      ))}
      {state.order.map((id, idx) => {
        const kid = KIDS.find((k) => k.id === id)!;
        const totalH = kidTotalH(kid.height, unit);
        const comparing = !!state.compare && (state.compare[0] === idx || state.compare[1] === idx);
        return (
          <Mover key={id} x={left + idx * slot + (slot - KID_W) / 2} y={floorY - totalH - (comparing ? 10 : 0)} bouncy>
            <KidFigure name={id} height={kid.height} color={kid.color} hair={kid.hair} unit={unit} highlight={comparing} />
          </Mover>
        );
      })}
    </View>
  );
}
