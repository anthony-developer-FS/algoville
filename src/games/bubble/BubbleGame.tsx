import React, { useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { Chip, T } from '../../components/Ink';
import { KID_W, KidFigure, kidTotalH } from '../../components/KidFigure';
import { Mover } from '../../components/Mover';
import { GameStage } from '../../game/GameStage';
import { ChoiceBar } from '../../game/kit/ChoiceBar';
import { useReducedMotion } from '../../game/kit/useReducedMotion';
import type { GameProps } from '../../game/types';
import { useGame } from '../../game/useGame';
import { C } from '../../theme';
import { bubbleRules, type BubbleMove, type BubbleState } from './rules';

const SIZE = 5;
const BOARD_H = 300;
const ACCENT = '#E0457B';
const STAGE = '#FFE0EA';
const COLORS = [C.sky, C.blush, C.mint, C.sun, C.paper];
const HAIR = ['#5B3A29', C.ink, '#2E2E2E', '#C2562B', '#7A4E2D'];

const LABELS: Record<BubbleMove, string> = { swap: 'Swap', keep: 'Keep', again: 'Another pass', done: 'Done!' };
const FIRST_TIP = "First time here: tap Swap if they're out of order, Keep if they're fine.";

type Stats = { comparisons: number; swaps: number; passes: number };

const isFresh = (s: BubbleState) => s.j === 0 && s.passEnd === s.kids.length && !s.swappedThisPass && !s.atPassEnd;
const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Photo Day: sort the line by hand, one neighbor comparison at a time. */
export function BubbleGame({ onCleared, onWatchAgain, firstTime }: GameProps) {
  const { state, session, move, nextRound, startPractice, hint } = useGame(bubbleRules, SIZE, { firstTime });
  const reduce = useReducedMotion();
  const [w, setW] = useState(0);
  const [result, setResult] = useState<string | null>(null);
  const [tapped, setTapped] = useState<BubbleMove | null>(null);
  const [stats, setStats] = useState<Stats | null>(null);

  // A tap acts on the line the kid can see. A second tap on the same rendered line is ignored,
  // so a rapid double tap on Swap never applies two moves.
  const actedOn = useRef<BubbleState | null>(null);
  const choose = (id: string) => {
    if (actedOn.current === state) return;
    actedOn.current = state;
    setTapped(id as BubbleMove);
    move(id as BubbleMove);
  };

  // Turn each change of the line into a spoken result, and count the round's work.
  const prev = useRef(state);
  const prevPractice = useRef(session.practice);
  const counts = useRef({ comparisons: 0, swaps: 0 });
  useEffect(() => {
    const a = prev.current;
    const wasPractice = prevPractice.current;
    prev.current = state;
    prevPractice.current = session.practice;
    if (a === state) return;
    if (isFresh(state)) {
      counts.current = { comparisons: 0, swaps: 0 };
      setStats(null);
      setResult(wasPractice && !session.practice ? 'Nice practice! Now a real round, no hints.' : null);
      return;
    }
    if (state.finished) {
      setStats({ ...counts.current, passes: SIZE - a.passEnd + 1 });
      setResult('Everyone is in order!');
      return;
    }
    if (state.passEnd < a.passEnd) {
      setResult(`${state.kids[state.passEnd].name} is locked in at the end. Pass ${SIZE - state.passEnd + 1} starts.`);
      return;
    }
    const left = a.kids[a.j];
    const right = a.kids[a.j + 1];
    counts.current.comparisons += 1;
    if (state.kids[a.j] !== left) {
      counts.current.swaps += 1;
      setResult(`Swap! ${right.name} steps left, ${left.name} steps right.`);
    } else {
      setResult(`${left.name} and ${right.name} stay put.`);
    }
  }, [state, session.practice]);

  const cleared = session.phase === 'cleared';
  useEffect(() => {
    if (cleared) onCleared();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cleared]);

  const n = state.kids.length;
  const passNo = n - state.passEnd + 1;
  const playing = session.phase === 'playing';
  const mistake = session.phase === 'mistake';
  const tip = firstTime && session.round === 1 && playing && !state.atPassEnd ? FIRST_TIP : null;
  const say = [result, tip].filter(Boolean).join(' ') || null;
  const doneSay = stats
    ? `You did bubble sort by hand: ${plural(stats.comparisons, 'comparison', 'comparisons')}, ${plural(stats.swaps, 'swap', 'swaps')}, ${plural(stats.passes, 'pass', 'passes')}.`
    : null;

  // Layout matches SortScene: equal slots, a floor line, and tiles under the floor.
  const slot = Math.min(76, (w - 20) / n);
  const left = (w - slot * n) / 2;
  const floorY = BOARD_H - 34;
  const unit = Math.min(26, (BOARD_H - 120) / n);
  const comparing = (i: number) => !state.atPassEnd && !state.finished && (i === state.j || i === state.j + 1);
  const locked = (i: number) => state.finished || i >= state.passEnd;
  const order = [...state.kids.map((k) => k.name)].sort();
  const look = (name: string) => order.indexOf(name) % COLORS.length;

  const pairTop = Math.min(...[state.j, state.j + 1].map((i) => floorY - kidTotalH(state.kids[i]?.height ?? 0, unit) - 10));
  const lineLabel = `The line, left to right: ${state.kids
    .map((k, i) => `${k.name}, height ${k.height}${locked(i) ? ', locked in' : ''}${comparing(i) ? ', comparing' : ''}`)
    .join('; ')}.`;

  const choices: BubbleMove[] = state.atPassEnd ? ['again', 'done'] : ['swap', 'keep'];

  return (
    <View style={{ gap: 14 }}>
      <GameStage
        session={session}
        instruction={state.finished ? 'Everyone is in order!' : bubbleRules.instruction(state)}
        say={state.finished ? doneSay : say}
        accent={ACCENT}
        stage={STAGE}
        height={BOARD_H}
        onNextRound={nextRound}
        onPractice={startPractice}
        onWatchAgain={onWatchAgain}
      >
        <View style={{ flex: 1 }} onLayout={(e) => setW(e.nativeEvent.layout.width)} accessible accessibilityLabel={lineLabel}>
          {w > 0 && (
            <>
              <View style={{ position: 'absolute', left: 0, right: 0, top: floorY, height: 3, backgroundColor: C.ink }} />
              {state.kids.map((_, i) => (
                <View
                  key={i}
                  style={{ position: 'absolute', left: left + i * slot + (slot - 44) / 2, top: floorY + 6, width: 44, height: 18, borderRadius: 6, borderWidth: 2, borderColor: C.ink, opacity: 0.35 }}
                />
              ))}
              {state.kids.map((k, i) => {
                const x = left + i * slot + (slot - KID_W) / 2;
                const y = floorY - kidTotalH(k.height, unit) - (comparing(i) ? 14 : 0);
                const dim = mistake && !comparing(i) ? 0.45 : 1;
                const fig = (
                  <KidFigure name={k.name} height={k.height} color={COLORS[look(k.name)]} hair={HAIR[look(k.name)]} unit={unit} highlight={comparing(i)} locked={locked(i)} />
                );
                const key = `${session.round}-${k.name}`;
                return reduce ? (
                  <View key={key} pointerEvents="none" style={{ position: 'absolute', left: x, top: y, opacity: dim }}>
                    {fig}
                  </View>
                ) : (
                  <Mover key={key} x={x} y={y} opacity={dim} bouncy>
                    {fig}
                  </Mover>
                );
              })}
              {playing && !state.atPassEnd && !state.finished && (
                <View pointerEvents="none" style={{ position: 'absolute', top: Math.max(34, pairTop - 28), left: left + state.j * slot, width: slot * 2, alignItems: 'center' }}>
                  <Chip bg={C.tomato} color={C.paper}>comparing</Chip>
                </View>
              )}
              <View pointerEvents="none" style={{ position: 'absolute', top: 8, left: 10, right: 10, alignItems: mistake ? 'center' : 'flex-start' }}>
                {mistake && tapped ? (
                  <Chip bg={C.ink} color={C.paper}>You tapped: {LABELS[tapped]}</Chip>
                ) : !state.finished ? (
                  <T v="small" color={C.shade}>
                    {state.atPassEnd ? `Pass ${passNo} over` : `Pass ${passNo} · pair ${state.j + 1} of ${state.passEnd - 1}`}
                  </T>
                ) : null}
              </View>
            </>
          )}
        </View>
      </GameStage>

      {playing && (
        <ChoiceBar choices={choices.map((id) => ({ id, label: LABELS[id], hinted: hint === id }))} onChoose={choose} />
      )}
    </View>
  );
}
