import React from 'react';
import { View } from 'react-native';
import { Bit } from '../components/Bit';
import { T } from '../components/Ink';
import { BoxNumber, HouseRow, LetterArt, MAIL_BLUE, MailboxArt, SidewalkArt, WantedCard } from '../components/MailArt';
import { Mover } from '../components/Mover';
import { C, F } from '../theme';
import type { SceneProps, Step } from './types';

/** The scene's street, box 0 first. Kept in step with the sample code in samples.ts (mail-street). */
export const SCENE_BOXES = ['Bo', 'Ezra', 'Ada', 'Dot', 'Gil', 'Cy', 'Flo'];
const COLORS: Record<string, string> = {
  Bo: '#A6E1F5',
  Ezra: '#D9C9F0',
  Ada: '#FFB8C6',
  Dot: '#FFDB70',
  Gil: '#B8E986',
  Cy: '#C9F0DC',
  Flo: '#FFD0A8',
  Kit: '#CDE7FF',
};

type S = {
  /** How many boxes are open, from box 0. */
  opened: number;
  /** Who Bit is looking for. */
  want?: string;
  /** Where Bit is standing. */
  at: number;
  /** The box holding the letter we want, once found. */
  find?: number;
  /** Checks so far, shown on the counter. */
  checks?: number;
  /** A tag under the street, e.g. "4 checks". */
  tag?: string;
  /** A little row of street lengths and their worst-case checks. */
  table?: boolean;
};

export function buildLinearSearchSteps(): Step<S>[] {
  const n = SCENE_BOXES.length;
  const steps: Step<S>[] = [];
  steps.push({
    caption: 'Welcome to Mail Street! Seven mailboxes, numbered from 0, each with one letter inside. The letters went in any old way: no order at all.',
    state: { opened: 0, at: 0 },
    mood: 'happy',
  });
  steps.push({
    caption: 'Bit has to find the letter for Dot. With no order, a box can\'t tell you anything about the others. So start at box 0 and check them one by one.',
    state: { opened: 0, at: 0, want: 'Dot', checks: 0 },
    mood: 'think',
  });
  steps.push({ caption: 'Box 0: a letter for Bo. Not Dot. Move on to the next box.', state: { opened: 1, at: 0, want: 'Dot', checks: 1 } });
  steps.push({ caption: 'Box 1: Ezra. Box 2: Ada. Still not Dot. That is 3 checks so far.', state: { opened: 3, at: 2, want: 'Dot', checks: 3 } });
  steps.push({
    caption: 'Box 3: Dot! Stop right here. The letter is found, so boxes 4, 5 and 6 never need opening.',
    state: { opened: 4, at: 3, want: 'Dot', find: 3, checks: 4, tag: 'found at box 3 · 4 checks' },
    mood: 'wow',
  });
  steps.push({
    caption: 'Now a letter for Kit. The boxes are shut again, so Bit starts over at box 0.',
    state: { opened: 0, at: 0, want: 'Kit', checks: 0 },
    mood: 'think',
  });
  steps.push({ caption: 'Bo, Ezra, Ada, Dot... no Kit yet. Could Bit give up now? No! Kit\'s letter could still be in any closed box.', state: { opened: 4, at: 3, want: 'Kit', checks: 4 }, mood: 'think' });
  steps.push({
    caption: `Gil, Cy, Flo. That was the last box. Only now, after all ${n} checks, can Bit say: "Kit's letter is not on this street."`,
    state: { opened: n, at: n - 1, want: 'Kit', checks: n, tag: `not here · ${n} checks` },
  });
  steps.push({
    caption: `That is linear search. Lucky: the letter is in box 0, one check. Unlucky: it's in the last box, or missing, and you check all ${n}. On average, about half.`,
    state: { opened: n, at: 0, find: 0, tag: `best 1 · worst ${n}` },
    mood: 'happy',
  });
  steps.push({
    caption: 'Double the street and the worst case doubles too. One check per box: O(n). Locker Hall shows how sorting the boxes first lets you skip most of them.',
    state: { opened: 0, at: 0, table: true },
    mood: 'wow',
  });
  return steps;
}

export function LinearSearchScene({ state, w, h }: SceneProps<S>) {
  const n = SCENE_BOXES.length;
  const slot = (w - 20) / n;
  const mw = Math.min(50, slot - 8);
  const mh = mw * 1.6;
  const lw = Math.min(58, slot - 2);
  const walkTop = h - 22 - (state.table ? 64 : state.tag ? 46 : 18);
  const boxTop = walkTop - mh + 6;
  const letterTop = boxTop - lw * 0.68 - 6;
  const xOf = (i: number) => 10 + i * slot;

  return (
    <View style={{ width: w, height: h }}>
      {state.want && (
        <View style={{ position: 'absolute', left: 10, top: 10 }}>
          <WantedCard name={state.want} color={COLORS[state.want]} />
        </View>
      )}
      {state.checks != null && (
        <View style={{ position: 'absolute', right: 10, top: 10, backgroundColor: C.ink, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 }}>
          <T v="small" color={C.paper}>
            Checks: {state.checks}
          </T>
        </View>
      )}

      <Mover x={Math.min(w - 50, Math.max(0, xOf(state.at) + slot / 2 - 25))} y={Math.max(40, letterTop - 58)}>
        <Bit size={50} mood="think" color={MAIL_BLUE} />
      </Mover>

      <HouseRow left={10} slot={slot} count={n} bottom={walkTop} height={Math.round(mh + 34)} />
      <SidewalkArt x={4} y={walkTop} width={w - 8} />
      {SCENE_BOXES.map((name, i) => {
        const open = i < state.opened;
        const isFind = state.find === i;
        return (
          <React.Fragment key={i}>
            <View style={{ position: 'absolute', left: xOf(i) + (slot - mw) / 2, top: boxTop }}>
              <MailboxArt w={mw} open={open} hot={isFind} done={open && !isFind} />
            </View>
            <View style={{ position: 'absolute', left: xOf(i), width: slot, top: walkTop + 2, alignItems: 'center' }}>
              <BoxNumber n={i} hot={isFind} />
            </View>
            {open && (
              <Mover x={xOf(i) + (slot - lw) / 2} y={letterTop} from={{ x: xOf(i) + (slot - lw) / 2, y: boxTop + 10 }} bouncy>
                <LetterArt w={lw} name={name} color={COLORS[name]} hot={isFind} faded={state.find != null && !isFind} />
              </Mover>
            )}
          </React.Fragment>
        );
      })}

      {state.tag && (
        <View style={{ position: 'absolute', left: 0, right: 0, top: walkTop + 30, alignItems: 'center' }}>
          <View style={{ backgroundColor: C.ink, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 3 }}>
            <T v="small" color={C.paper} style={{ fontFamily: F.mono }}>
              {state.tag}
            </T>
          </View>
        </View>
      )}
      {state.table && (
        <View style={{ position: 'absolute', left: 0, right: 0, top: walkTop + 28, flexDirection: 'row', flexWrap: 'wrap', justifyContent: 'center', gap: 6, paddingHorizontal: 8 }}>
          {['7', '14', '1,000'].map((boxes) => (
            <View key={boxes} style={{ backgroundColor: C.paper, borderWidth: 2, borderColor: C.ink, borderRadius: 8, paddingHorizontal: 6, paddingVertical: 1 }}>
              <T v="small" style={{ fontFamily: F.mono, fontSize: 12, lineHeight: 16 }}>
                {boxes} boxes: {boxes} checks
              </T>
            </View>
          ))}
        </View>
      )}
    </View>
  );
}
