import React, { useCallback, useEffect, useState } from 'react';
import { Pressable, View } from 'react-native';
import { Icon } from '../../components/Icon';
import { Chip, T } from '../../components/Ink';
import { RunnerFigure } from '../../components/RunnerFigure';
import { GameStage } from '../../game/GameStage';
import { Draggable, useDropZones } from '../../game/kit/drag';
import { useTapToPlace } from '../../game/kit/useTapToPlace';
import type { GameProps } from '../../game/types';
import { useGame } from '../../game/useGame';
import { fmt, RUNNERS, stepsToFinish, type RunnerId } from '../../racetrack/runners';
import { C, INK_W } from '../../theme';
import { racetrackRules, type RaceMove } from './rules';

const SIZE = 5;
const LANE_H = 66;
const BOARD_H = LANE_H * 4 + 14;
const ACCENT = C.tomato;
const STAGE = '#FBEBD5';
const PLACE = ['1st', '2nd', '3rd', '4th'];
const FIRST_TIP = 'First time here: drag a job onto the runner who works at that speed. Or tap the job, then tap the runner.';

type Slip = { kind: 'place'; task: string; runner: RunnerId } | { kind: 'finish'; runner: RunnerId };

/** Big O Racetrack: give every everyday job its runner, then call the finishing order for a big n. */
export function RacetrackGame({ onCleared, onWatchAgain, firstTime }: GameProps) {
  const { state, session, move, nextRound, startPractice, hint, guided, lastSay } = useGame(racetrackRules, SIZE, { firstTime });
  const zones = useDropZones();
  const [slip, setSlip] = useState<Slip | null>(null);

  const playing = session.phase === 'playing';
  const mistake = session.phase === 'mistake';
  const cleared = session.phase === 'cleared';

  const send = (m: RaceMove) => {
    if (move(m)) setSlip(m);
  };
  const place = useCallback((task: string, runner: string) => send({ kind: 'place', task, runner: runner as RunnerId }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [move]);
  const { selected, tapItem, tapSlot } = useTapToPlace(place);

  // A fresh round (after a mistake or a practice round) drops any card still picked up.
  useEffect(() => {
    if (selected && !state.tasks.some((t) => t.id === selected && !t.placed)) tapItem(selected);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [state]);

  useEffect(() => {
    if (cleared) onCleared();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cleared]);

  const onLane = (id: RunnerId) => {
    if (!playing) return;
    if (state.phase === 'match') tapSlot(id);
    else send({ kind: 'finish', runner: id });
  };

  const hintTask = hint?.kind === 'place' ? hint.task : null;
  const hintLane = hint ? hint.runner : null;
  const selectedTask = state.tasks.find((t) => t.id === selected);

  const tip = guided && state.phase === 'match' ? FIRST_TIP : null;
  const orderTip = state.phase === 'order' && state.finished.length === 0 && !state.done ? 'Every job has its runner. Now picture the race.' : null;
  const say = [lastSay, tip ?? orderTip].filter(Boolean).join(' ') || null;
  const doneSay = state.done
    ? `On ${fmt(state.n)} items: Flash ${fmt(stepsToFinish('o1', state.n))} step, Halver ${fmt(stepsToFinish('logn', state.n))}, Walker ${fmt(stepsToFinish('n', state.n))}, Doubler ${fmt(stepsToFinish('n2', state.n))}.`
    : null;

  const slipLabel = (s: Slip) =>
    s.kind === 'place'
      ? `You put “${state.tasks.find((t) => t.id === s.task)?.text ?? 'that job'}” on ${RUNNERS[s.runner].name}`
      : `You picked ${RUNNERS[s.runner].name}`;

  return (
    <View style={{ gap: 14 }}>
      <GameStage
        session={session}
        instruction={racetrackRules.instruction(state)}
        say={state.done ? doneSay : say}
        accent={ACCENT}
        stage={STAGE}
        height={BOARD_H}
        onNextRound={nextRound}
        onPractice={startPractice}
        onWatchAgain={onWatchAgain}
      >
        <View style={{ flex: 1, padding: 6, gap: 2 }}>
          {state.lanes.map((id) => {
            const r = RUNNERS[id];
            const rank = state.finished.indexOf(id);
            const jobs = state.tasks.filter((t) => t.placed && t.runner === id);
            const isOver = zones.over === id;
            const isHint = hintLane === id && playing;
            const canTap = playing && ((state.phase === 'match' && !!selected) || (state.phase === 'order' && rank < 0));
            const isSlip = mistake && slip?.runner === id;
            const ring = isSlip
              ? { borderColor: C.tomato, borderStyle: 'solid' as const }
              : isOver
                ? { borderColor: C.tomato, borderStyle: 'dashed' as const }
                : isHint
                  ? { borderColor: C.pool, borderStyle: 'dashed' as const }
                  : canTap && state.phase === 'match'
                    ? { borderColor: C.ink, borderStyle: 'dashed' as const }
                    : { borderColor: 'transparent', borderStyle: 'solid' as const };
            const a11y =
              state.phase === 'match'
                ? `${r.name}, ${r.label}, ${r.how}.${jobs.length ? ` Jobs: ${jobs.map((j) => j.text).join('; ')}.` : ''}${selectedTask ? ` Put “${selectedTask.text}” here.` : ''}`
                : rank >= 0
                  ? `${r.name}, ${r.label}, finished ${PLACE[rank]}.`
                  : `${r.name}, ${r.label}. Pick as the next to finish.`;
            const off = !playing || (state.phase === 'order' && rank >= 0);
            return (
              <View key={id} ref={zones.zoneRef(id)} collapsable={false} style={{ height: LANE_H - 2 }}>
                <Pressable
                  onPress={() => onLane(id)}
                  disabled={off}
                  accessibilityRole="button"
                  accessibilityLabel={isHint ? `${a11y} (hint)` : a11y}
                  style={({ focused }: any) => [
                    {
                      flex: 1,
                      flexDirection: 'row',
                      alignItems: 'center',
                      gap: 8,
                      paddingHorizontal: 8,
                      borderRadius: 14,
                      borderWidth: INK_W,
                      backgroundColor: isOver ? C.paper : rank >= 0 ? C.mint : '#FFF6E8',
                      opacity: mistake && !isSlip ? 0.5 : 1,
                    },
                    ring,
                    focused && !off && { borderColor: C.tomato, borderStyle: 'solid' },
                  ]}
                >
                  <RunnerFigure id={id} size={44} done={rank >= 0} />
                  <View style={{ width: 82 }}>
                    <T v="title" style={{ fontSize: 17, lineHeight: 20 }}>
                      {r.name}
                    </T>
                    <View style={{ alignSelf: 'flex-start', backgroundColor: r.color, borderWidth: 2, borderColor: C.ink, borderRadius: 999, paddingHorizontal: 6 }}>
                      <T v="small" style={{ fontSize: 11, lineHeight: 15 }}>
                        {r.label}
                      </T>
                    </View>
                  </View>
                  <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 4, alignItems: 'center' }}>
                    {state.phase === 'match' || !state.done
                      ? jobs.map((j) => (
                          <View key={j.id} style={{ width: 30, height: 30, borderRadius: 8, borderWidth: 2, borderColor: C.ink, backgroundColor: C.paper, alignItems: 'center', justifyContent: 'center' }}>
                            <T style={{ fontSize: 16, lineHeight: 20 }}>{j.icon}</T>
                          </View>
                        ))
                      : null}
                    {state.phase === 'match' && jobs.length === 0 && (
                      <T v="small" color={C.shade} style={{ fontFamily: undefined, fontSize: 12, lineHeight: 15 }} numberOfLines={2}>
                        {r.how}
                      </T>
                    )}
                    {state.done && (
                      <T v="small" numberOfLines={1} adjustsFontSizeToFit>
                        {fmt(stepsToFinish(id, state.n))} {stepsToFinish(id, state.n) === 1 ? 'step' : 'steps'}
                      </T>
                    )}
                  </View>
                  {rank >= 0 ? (
                    <View style={{ backgroundColor: C.pool, borderWidth: 2, borderColor: C.ink, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2 }}>
                      <T v="small" color={C.ink}>
                        {PLACE[rank]}
                      </T>
                    </View>
                  ) : isHint ? (
                    <Icon name="eye" size={20} color={C.pool} />
                  ) : null}
                </Pressable>
              </View>
            );
          })}
          {mistake && slip && (
            <View pointerEvents="none" style={{ position: 'absolute', bottom: 8, left: 8, right: 8, alignItems: 'center' }}>
              <Chip bg={C.ink} color={C.paper}>
                {slipLabel(slip)}
              </Chip>
            </View>
          )}
        </View>
      </GameStage>

      {playing && state.phase === 'match' && (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, zIndex: 10 }}>
          {state.tasks
            .filter((t) => !t.placed)
            .map((t) => {
              const isSel = selected === t.id;
              const isHint = hintTask === t.id;
              return (
                <Draggable key={`${session.round}-${t.id}`} zones={zones} onDrop={(z) => place(t.id, z)} style={{ flexGrow: 1, flexBasis: 260, maxWidth: '100%' }}>
                  <Pressable
                    onPress={() => tapItem(t.id)}
                    accessibilityRole="button"
                    accessibilityLabel={`Job: ${t.text}.${isSel ? ' Picked up. Now tap a runner.' : ' Tap to pick up, then tap a runner.'}${isHint ? ' (hint)' : ''}`}
                    accessibilityState={{ selected: isSel }}
                    style={({ focused }: any) => [
                      {
                        minHeight: 52,
                        flexDirection: 'row',
                        alignItems: 'center',
                        gap: 10,
                        paddingHorizontal: 12,
                        paddingVertical: 8,
                        borderRadius: 14,
                        borderWidth: INK_W,
                        borderColor: C.ink,
                        backgroundColor: isSel ? C.sun : isHint ? C.mint : C.paper,
                        transform: [{ rotate: isSel ? '-1.5deg' : '0deg' }],
                      },
                      isSel && { borderColor: C.tomato },
                      isHint && !isSel && { borderColor: C.pool, borderStyle: 'dashed' },
                      focused && { borderColor: C.tomato },
                    ]}
                  >
                    <T style={{ fontSize: 24, lineHeight: 30 }}>{t.icon}</T>
                    <T v="bodyBold" style={{ flex: 1, fontSize: 15, lineHeight: 20 }}>
                      {t.text}
                    </T>
                    {isSel && <Icon name="check" size={18} />}
                    {isHint && !isSel && <Icon name="eye" size={18} color={C.pool} />}
                  </Pressable>
                </Draggable>
              );
            })}
        </View>
      )}

      {playing && state.phase === 'order' && (
        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
          <Chip bg={C.ink} color={C.sun}>
            Track: {fmt(state.n)} items
          </Chip>
          <T v="small" color={C.shade}>
            Tap the runners, first to finish first.
          </T>
        </View>
      )}
    </View>
  );
}
