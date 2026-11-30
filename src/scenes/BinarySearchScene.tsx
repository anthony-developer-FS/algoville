import React from 'react';
import { View } from 'react-native';
import { Bit } from '../components/Bit';
import { T } from '../components/Ink';
import { Mover } from '../components/Mover';
import { C } from '../theme';
import type { SceneProps, Step } from './types';

const LOCKERS = [4, 9, 15, 22, 28, 35, 41, 50, 57, 63, 72];
const TARGET = 63;
type S = { lo: number; hi: number; mid: number | null; found: boolean; peeks: number };

export function buildBinarySearchSteps(): Step<S>[] {
  const steps: Step<S>[] = [
    { caption: `Find locker ${TARGET}. The locker numbers are sorted, so we can be clever about where to look.`, state: { lo: 0, hi: LOCKERS.length - 1, mid: null, found: false, peeks: 0 }, mood: 'think' },
  ];
  let lo = 0;
  let hi = LOCKERS.length - 1;
  let peeks = 0;
  while (lo <= hi) {
    const mid = Math.floor((lo + hi) / 2);
    peeks++;
    const v = LOCKERS[mid];
    steps.push({ caption: `Peek at the middle locker of what's left: ${v}.`, state: { lo, hi, mid, found: false, peeks }, mood: 'think' });
    if (v === TARGET) {
      steps.push({
        caption: `Found ${TARGET} in ${peeks} peeks! Opening lockers one by one would have taken ${mid + 1}. Each peek halves the search.`,
        state: { lo, hi, mid, found: true, peeks },
        mood: 'wow',
      });
      break;
    }
    if (v < TARGET) {
      lo = mid + 1;
      steps.push({ caption: `${v} is smaller than ${TARGET}, so ${TARGET} must be to the right. The whole left side is out.`, state: { lo, hi, mid: null, found: false, peeks } });
    } else {
      hi = mid - 1;
      steps.push({ caption: `${v} is bigger than ${TARGET}, so the whole right side is out.`, state: { lo, hi, mid: null, found: false, peeks } });
    }
  }
  return steps;
}

export function BinarySearchScene({ state, w, h }: SceneProps<S>) {
  const n = LOCKERS.length;
  const gap = 4;
  const lw = (w - 20 - gap * (n - 1)) / n;
  const lh = Math.min(96, h * 0.38);
  const top = h - lh - 52;
  const xOf = (i: number) => 10 + i * (lw + gap);
  const focus = state.mid ?? Math.floor((state.lo + state.hi) / 2);

  return (
    <View style={{ width: w, height: h }}>
      <View style={{ position: 'absolute', left: 10, top: 10, backgroundColor: C.paper, borderColor: C.ink, borderWidth: 3, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 }}>
        <T v="small">Looking for {TARGET}</T>
      </View>
      <View style={{ position: 'absolute', right: 10, top: 10, backgroundColor: C.ink, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 }}>
        <T v="small" color={C.paper}>
          Peeks: {state.peeks}
        </T>
      </View>

      {LOCKERS.map((v, i) => {
        const out = i < state.lo || i > state.hi;
        const isMid = state.mid === i;
        const bg = isMid ? (state.found ? C.pool : C.tomato) : out ? C.dim : C.paper;
        return (
          <Mover key={v} x={xOf(i)} y={out ? top + 18 : isMid ? top - 8 : top} opacity={out ? 0.45 : 1} from={{ x: xOf(i), y: top + 40 }}>
            <View style={{ width: lw, height: lh, backgroundColor: bg, borderWidth: 3, borderColor: C.ink, borderRadius: 6, alignItems: 'center', paddingTop: 6 }}>
              <View style={{ width: lw * 0.5, height: 3, backgroundColor: C.ink, marginBottom: 3, borderRadius: 2 }} />
              <View style={{ width: lw * 0.5, height: 3, backgroundColor: C.ink, borderRadius: 2 }} />
              <View style={{ position: 'absolute', right: 4, top: lh * 0.5, width: 4, height: 12, backgroundColor: C.ink, borderRadius: 2 }} />
              <T v="small" style={{ position: 'absolute', bottom: 4, fontSize: lw < 26 ? 11 : 14 }} color={isMid ? C.paper : C.ink}>
                {v}
              </T>
            </View>
          </Mover>
        );
      })}

      {/* search range bracket */}
      <Mover x={xOf(state.lo)} y={top + lh + 26}>
        <View style={{ width: Math.max(lw, xOf(state.hi) + lw - xOf(state.lo)), height: 10, borderLeftWidth: 3, borderRightWidth: 3, borderBottomWidth: 3, borderColor: C.ink, borderBottomLeftRadius: 4, borderBottomRightRadius: 4 }} />
      </Mover>

      <Mover x={xOf(focus) + lw / 2 - 26} y={top - 64} bouncy>
        <Bit size={52} mood={state.found ? 'wow' : 'think'} />
      </Mover>
    </View>
  );
}
