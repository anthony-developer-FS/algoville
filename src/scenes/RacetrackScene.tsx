import React from 'react';
import { View } from 'react-native';
import { Chip, T } from '../components/Ink';
import { Mover } from '../components/Mover';
import { RunnerFigure } from '../components/RunnerFigure';
import { FINISH_ORDER, fmt, positionAt, RUNNERS, stepsToFinish, type RunnerId } from '../racetrack/runners';
import { C } from '../theme';
import type { SceneProps, Step } from './types';

type S = {
  n: number;
  tick: number;
  /** Runners introduced so far; the rest wait dimmed at the start line. */
  shown: RunnerId[];
  focus?: RunnerId;
  /** Show each finish as time, at one step a second. */
  clock?: boolean;
};

const ALL = FINISH_ORDER;

/** A step count as time at one step a second, rounded the way people say it. */
export function asTime(steps: number): string {
  if (steps < 60) return `${steps} ${steps === 1 ? 'second' : 'seconds'}`;
  if (steps < 3600) return `about ${Math.round(steps / 60)} minutes`;
  if (steps < 86_400) return `about ${Math.round(steps / 3600)} hours`;
  return `about ${Math.round(steps / 86_400)} days`;
}

export function buildRacetrackSteps(): Step<S>[] {
  const small = 8;
  const big = 1000;
  return [
    { caption: 'Welcome to the Big O Racetrack! The track is n items long. Here n is 8: think 8 eggs, or 8 mailboxes.', state: { n: small, tick: 0, shown: [] } },
    { caption: 'Each runner is a way of doing a job. Flash is O(1): Flash teleports to the finish in 1 step, however long the track is.', state: { n: small, tick: 0, shown: ['o1'], focus: 'o1' } },
    { caption: 'Halver is O(log n). Each jump covers half of what is left: 8 items to go, then 4, then 2, then 1. Three jumps.', state: { n: small, tick: 0, shown: ['o1', 'logn'], focus: 'logn' }, mood: 'think' },
    { caption: 'Walker is O(n): one step for every item. 8 items, 8 steps.', state: { n: small, tick: 0, shown: ['o1', 'logn', 'n'], focus: 'n' } },
    { caption: 'Doubler is O(n²). After every item, Doubler runs all the way back to the start. 8 items, a trip of 8 each: 64 steps.', state: { n: small, tick: 0, shown: ALL, focus: 'n2' }, mood: 'think' },
    { caption: 'Ready, set, go! After 1 step, Flash is already at the finish line.', state: { n: small, tick: 1, shown: ALL }, mood: 'wow' },
    { caption: 'After 3 steps Halver lands too. Walker is 3 items in. Doubler is still on item 1.', state: { n: small, tick: 3, shown: ALL } },
    { caption: 'After 8 steps Walker finishes. Doubler has done just 1 of the 8 items.', state: { n: small, tick: 8, shown: ALL } },
    { caption: 'Doubler gets there after 64 steps. With a short track, every runner finishes before long.', state: { n: small, tick: 64, shown: ALL } },
    { caption: 'Now the track is 1,000 items long. Same runners, same rules. Watch what happens.', state: { n: big, tick: 0, shown: ALL }, mood: 'think' },
    { caption: 'After 10 steps, Flash and Halver are both done. Halver needed only 10 jumps for 1,000 items!', state: { n: big, tick: 10, shown: ALL }, mood: 'wow' },
    { caption: 'After 1,000 steps Walker finishes. Doubler has done 1 item out of 1,000.', state: { n: big, tick: 1000, shown: ALL } },
    { caption: 'Doubler needs 1,000,000 steps. At one step a second: Flash 1 second, Halver 10 seconds, Walker about 17 minutes, Doubler about 12 days!', state: { n: big, tick: 1_000_000, shown: ALL, clock: true }, mood: 'wow' },
    { caption: "That's Big O: not how fast a runner is on a short track, but how the work grows as n grows. Pick the runner who stays fast when n gets big.", state: { n: big, tick: 1_000_000, shown: ALL, clock: true }, mood: 'happy' },
  ];
}

const HEAD = 38;
const LABEL_W = 84;
const COUNT_W = 74;
const FIG = 40;

export function RacetrackScene({ state, w, h }: SceneProps<S>) {
  const laneH = (h - HEAD - 8) / ALL.length;
  const trackX = LABEL_W + 4;
  const trackW = Math.max(60, w - LABEL_W - COUNT_W - 18);
  const items = state.n <= 12 ? state.n : 10;
  const started = state.tick > 0;

  return (
    <View style={{ width: w, height: h }}>
      {/* header: track length and step clock */}
      <View style={{ position: 'absolute', top: 8, left: 10, right: 10, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Chip bg={C.ink} color={C.sun}>
          n = {fmt(state.n)} items
        </Chip>
        <Chip bg={started ? C.tomato : C.paper} color={started ? C.paper : C.ink}>
          {started ? `Step ${fmt(state.tick)}` : 'On your marks'}
        </Chip>
      </View>

      {ALL.map((id, lane) => {
        const r = RUNNERS[id];
        const shown = state.shown.includes(id);
        const total = stepsToFinish(id, state.n);
        const pos = shown ? positionAt(id, state.n, state.tick) : 0;
        const done = shown && started && pos >= 1;
        const top = HEAD + lane * laneH;
        const midY = top + laneH / 2;
        const focus = state.focus === id;
        return (
          <View key={id}>
            {/* lane strip */}
            <View
              style={{
                position: 'absolute',
                left: 4,
                right: 4,
                top: top + 2,
                height: laneH - 4,
                borderRadius: 12,
                backgroundColor: focus ? C.paper : lane % 2 ? '#F7E3C9' : '#FBEBD5',
                borderWidth: focus ? 3 : 0,
                borderColor: C.tomato,
              }}
            />
            {/* name and Big O */}
            <View style={{ position: 'absolute', left: 10, top: midY - 18, width: LABEL_W - 8, opacity: shown ? 1 : 0.35 }}>
              <T v="small" numberOfLines={1}>
                {r.name}
              </T>
              <View style={{ alignSelf: 'flex-start', backgroundColor: r.color, borderWidth: 2, borderColor: C.ink, borderRadius: 999, paddingHorizontal: 6 }}>
                <T v="small" style={{ fontSize: 11, lineHeight: 15 }}>
                  {r.label}
                </T>
              </View>
            </View>
            {/* the track: one box per item on a short track, a ruler on a long one */}
            <View style={{ position: 'absolute', left: trackX, top: midY + 8, width: trackW, height: 3, backgroundColor: C.ink, opacity: 0.6 }} />
            {Array.from({ length: items }).map((_, i) => {
              const x = trackX + ((i + 1) / items) * trackW;
              return state.n <= 12 ? (
                <View key={i} style={{ position: 'absolute', left: x - 9, top: midY + 1, width: 8, height: 8, borderRadius: 2, borderWidth: 1.5, borderColor: C.ink, backgroundColor: pos >= (i + 1) / items ? r.color : C.paper }} />
              ) : (
                <View key={i} style={{ position: 'absolute', left: x - 1, top: midY + 4, width: 2, height: 10, backgroundColor: C.ink, opacity: 0.45 }} />
              );
            })}
            {/* finish flag */}
            <View style={{ position: 'absolute', left: trackX + trackW + 2, top: midY - 14, width: 6, height: 26, borderWidth: 1.5, borderColor: C.ink, backgroundColor: C.paper }}>
              {[0, 1, 2, 3].map((k) => (
                <View key={k} style={{ height: 5.75, backgroundColor: k % 2 ? C.paper : C.ink }} />
              ))}
            </View>
            {/* Doubler's trips back to the start, drawn as a dashed return line */}
            {id === 'n2' && shown && started && !done && (
              <View pointerEvents="none" style={{ position: 'absolute', left: trackX, top: midY + 16, width: Math.max(18, pos * trackW + 8), flexDirection: 'row', alignItems: 'center' }}>
                <T v="small" style={{ fontSize: 11, lineHeight: 12 }}>↩</T>
                <View style={{ flex: 1, borderTopWidth: 2, borderStyle: 'dashed', borderColor: C.tomato, marginLeft: 2 }} />
              </View>
            )}
            {/* runner */}
            <Mover x={trackX + pos * (trackW - FIG + 6) - 4} y={midY - FIG + 8} opacity={shown ? 1 : 0.25} scale={focus ? 1.15 : 1}>
              <RunnerFigure id={id} size={FIG} done={done} />
            </Mover>
            {/* step count */}
            <View style={{ position: 'absolute', right: 8, top: midY - 13, width: COUNT_W - 6, alignItems: 'flex-end' }}>
              {shown && (started || focus) ? (
                <View
                  style={{
                    backgroundColor: done ? C.pool : C.paper,
                    borderWidth: 2,
                    borderColor: C.ink,
                    borderRadius: 8,
                    paddingHorizontal: 5,
                  }}
                  accessible
                  accessibilityLabel={`${r.name}: ${done ? `finished in ${fmt(total)} steps` : started ? `${fmt(state.tick)} steps so far` : `needs ${fmt(total)} steps`}`}
                >
                  <T v="small" style={{ fontSize: 12, lineHeight: 17 }} numberOfLines={1} adjustsFontSizeToFit>
                    {state.clock && done ? asTime(total).replace('about ', '≈ ').replace(' seconds', ' s').replace(' second', ' s').replace(' minutes', ' min') : done ? `✓ ${fmt(total)}` : started ? `${fmt(Math.min(state.tick, total))}…` : `${fmt(total)} steps`}
                  </T>
                </View>
              ) : null}
            </View>
          </View>
        );
      })}
    </View>
  );
}
