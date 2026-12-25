import React from 'react';
import { View } from 'react-native';
import { CartonCup, EggArt } from '../components/EggArt';
import { T } from '../components/Ink';
import { Mover } from '../components/Mover';
import { C, F } from '../theme';
import type { SceneProps, Step } from './types';

/** The scene's eggs. Kept in step with the sample code in samples.ts (egg-market). */
const EGG: Record<string, { name: string; color: string; speckled?: boolean }> = {
  brown: { name: 'Brown', color: '#C98A4B' },
  white: { name: 'White', color: '#FFFFFF' },
  blue: { name: 'Blue', color: '#A6E1F5' },
  gold: { name: 'Gold', color: '#FFC233' },
  pink: { name: 'Pink', color: '#FFB8C6' },
};
const SLOTS = 6;

type S = {
  /** Egg id in each slot, slot 0 first. */
  slots: (string | null)[];
  /** The new egg waiting above the carton, and the slot it is headed for. */
  floating?: { id: string; slot: number };
  /** The slot the grocer is reaching into or sliding from. */
  hot?: number;
  /** A tag over the hot slot, such as eggs[2]. */
  tag?: string;
  slides: number;
};

export function buildArraySteps(): Step<S>[] {
  const slots: (string | null)[] = ['brown', 'white', 'blue', 'gold', null, null];
  const snap = (extra: Partial<S> = {}): S => ({ slots: [...slots], slides: 0, ...extra });
  const steps: Step<S>[] = [
    { caption: 'Welcome to the Egg Market! This carton is an array: 6 slots in a row, each with a number. Counting starts at 0, so the slots are 0 to 5.', state: snap(), mood: 'happy' },
    { caption: 'Order up: the egg in slot 2. The grocer reaches straight into slot 2 and finds Blue. No counting along the carton: eggs[2] is one move.', state: snap({ hot: 2, tag: 'eggs[2]' }), mood: 'wow' },
    { caption: 'Slot 0 is the first slot, not slot 1. eggs[0] is Brown. A carton of 6 or 6,000 eggs, the reach is just as quick.', state: snap({ hot: 0, tag: 'eggs[0]' }) },
    { caption: 'New order: squeeze the Pink egg into slot 1. Slots can\'t stretch, so every egg from slot 1 on must slide one slot right to make room.', state: snap({ floating: { id: 'pink', slot: 1 } }), mood: 'think' },
  ];
  let slides = 0;
  for (let i = 3; i >= 1; i--) {
    const id = slots[i]!;
    slots[i + 1] = id;
    slots[i] = null;
    slides++;
    const caption =
      i === 3
        ? 'Start from the end. Gold slides from slot 3 into the empty slot 4. Sliding White first would crush Blue!'
        : i === 2
          ? 'Now Blue has room: it slides from slot 2 to slot 3.'
          : 'Then White slides from slot 1 to slot 2. Slot 1 is free.';
    steps.push({ caption, state: { slots: [...slots], floating: { id: 'pink', slot: 1 }, hot: i + 1, slides } });
  }
  slots[1] = 'pink';
  steps.push({ caption: 'Pink drops into slot 1. That took 3 slides, one for every egg after slot 1.', state: { slots: [...slots], hot: 1, slides }, mood: 'happy' });
  steps.push({
    caption: 'Notice: Blue was in slot 2, and now it is in slot 3. Reaching any slot is instant, O(1). Squeezing in near the front moves almost every egg, O(n).',
    state: { slots: [...slots], hot: 3, tag: 'eggs[3]', slides },
    mood: 'wow',
  });
  return steps;
}

export function ArrayScene({ state, w, h }: SceneProps<S>) {
  const gap = 6;
  const cw = Math.min(58, (w - 24 - gap * (SLOTS - 1)) / SLOTS);
  const ch = cw * 0.9;
  const left = (w - (cw * SLOTS + gap * (SLOTS - 1))) / 2;
  const xOf = (i: number) => left + i * (cw + gap);
  const cupTop = h - ch - 40;
  const ew = cw * 0.74;
  const eh = ew * 1.3;
  const eggY = cupTop - eh * 0.45;
  const floatY = Math.max(8, cupTop - eh - 56);

  const ids = [...state.slots.filter((x): x is string => !!x), ...(state.floating ? [state.floating.id] : [])];

  return (
    <View style={{ width: w, height: h }}>
      <View style={{ position: 'absolute', right: 10, top: 10, backgroundColor: C.ink, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 }}>
        <T v="small" color={C.paper}>
          Slides: {state.slides}
        </T>
      </View>

      {/* carton lid hinge and tray */}
      <View style={{ position: 'absolute', left: left - 10, top: cupTop + ch * 0.35, width: cw * SLOTS + gap * (SLOTS - 1) + 20, height: ch * 0.65 + 6, backgroundColor: '#D9BE8F', borderWidth: 3, borderColor: C.ink, borderRadius: 10 }} />
      {Array.from({ length: SLOTS }, (_, i) => (
        <View key={i} style={{ position: 'absolute', left: xOf(i), top: cupTop }}>
          <CartonCup w={cw} h={ch} hot={state.hot === i} />
        </View>
      ))}
      {Array.from({ length: SLOTS }, (_, i) => (
        <T key={`n${i}`} v="title" color={state.hot === i ? C.tomato : C.ink} style={{ position: 'absolute', left: xOf(i), width: cw, textAlign: 'center', top: cupTop + ch + 8 }}>
          {i}
        </T>
      ))}

      {ids.map((id) => {
        const egg = EGG[id];
        const inSlot = state.slots.indexOf(id);
        const floating = inSlot < 0;
        const slot = floating ? state.floating!.slot : inSlot;
        const x = xOf(slot) + (cw - ew) / 2;
        const y = floating ? floatY : eggY;
        return (
          <Mover key={id} x={x} y={y} from={{ x, y: -70 }} rotate={floating ? -8 : 0} bouncy>
            <EggArt w={ew} color={egg.color} speckled={egg.speckled} hot={state.hot === slot && !floating} />
          </Mover>
        );
      })}

      {state.floating && (
        <Mover x={xOf(state.floating.slot) + cw / 2 + ew / 2 + 2} y={floatY + 6}>
          <View style={{ backgroundColor: C.paper, borderWidth: 2, borderColor: C.ink, borderRadius: 8, paddingHorizontal: 6 }}>
            <T v="small">new</T>
          </View>
        </Mover>
      )}

      {state.tag != null && state.hot != null && (
        <Mover x={Math.min(w - 84, Math.max(4, xOf(state.hot) + cw / 2 - 40))} y={eggY - 40}>
          <View style={{ width: 80, alignItems: 'center' }}>
            <View style={{ backgroundColor: C.tomato, borderWidth: 2, borderColor: C.ink, borderRadius: 8, paddingHorizontal: 8, paddingVertical: 1 }}>
              <T v="small" color={C.ink} style={{ fontFamily: F.mono }}>
                {state.tag}
              </T>
            </View>
            <View style={{ width: 0, height: 0, borderLeftWidth: 7, borderRightWidth: 7, borderTopWidth: 9, borderLeftColor: 'transparent', borderRightColor: 'transparent', borderTopColor: C.ink }} />
          </View>
        </Mover>
      )}
    </View>
  );
}
