import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Chip, T } from '../../components/Ink';
import { GameStage } from '../../game/GameStage';
import { ChoiceBar } from '../../game/kit/ChoiceBar';
import type { GameProps, GameRules } from '../../game/types';
import { useGame } from '../../game/useGame';
import { C, F } from '../../theme';
import type { PickState } from './rules';

const BOARD_H = 210;

/** A quick-fire practice game: a question on the board, big answer buttons underneath. */
export function PickGame({
  rules,
  size,
  accent,
  stage,
  firstTip,
  onCleared,
  onWatchAgain,
  firstTime,
}: GameProps & { rules: GameRules<PickState, string>; size: number; accent: string; stage: string; firstTip: string }) {
  const { state, session, move, nextRound, startPractice, hint, guided, lastSay } = useGame(rules, size, { firstTime });
  const [tapped, setTapped] = useState<string | null>(null);
  const cleared = session.phase === 'cleared';
  useEffect(() => {
    if (cleared) onCleared();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cleared]);

  const q = state.qs[Math.min(state.i, state.qs.length - 1)];
  const playing = session.phase === 'playing';
  const mistake = session.phase === 'mistake';
  const say = [lastSay, guided && state.i === 0 ? firstTip : null].filter(Boolean).join(' ') || null;
  const choose = (id: string) => {
    if (move(id)) setTapped(id);
  };

  return (
    <View style={{ gap: 14 }}>
      <GameStage
        session={session}
        instruction={rules.instruction(state)}
        say={state.done ? `${state.qs.length} out of ${state.qs.length}, no mistakes.` : say}
        accent={accent}
        stage={stage}
        height={BOARD_H}
        onNextRound={nextRound}
        onPractice={startPractice}
        onWatchAgain={onWatchAgain}
        goal="Nothing is lost. Get one round with no mistakes to finish this practice."
      >
        <View style={{ flex: 1, padding: 12, gap: 10 }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
            <T v="small" color={C.shade}>
              {state.done ? 'Round done' : `Question ${state.i + 1} of ${state.qs.length}`}
            </T>
            <View style={{ flexDirection: 'row', gap: 4 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
              {state.qs.map((_, k) => (
                <View key={k} style={{ width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: C.ink, backgroundColor: k < state.i ? C.pool : k === state.i && !state.done ? C.sun : C.paper }} />
              ))}
            </View>
          </View>
          <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center', opacity: mistake ? 0.75 : 1 }}>
            {q.code ? (
              <View style={{ alignSelf: 'stretch', backgroundColor: C.ink, borderRadius: 12, padding: 12, gap: 2 }} accessible accessibilityLabel={`Code: ${q.code.join('. ')}`}>
                {q.code.map((line, k) => (
                  <T key={k} style={{ fontFamily: F.mono, fontSize: 14, lineHeight: 20 }} color={C.paper}>
                    {line}
                  </T>
                ))}
              </View>
            ) : q.big ? (
              <View style={{ backgroundColor: C.paper, borderWidth: 3, borderColor: C.ink, borderRadius: 16, paddingHorizontal: 18, paddingVertical: 10, transform: [{ rotate: '-1.5deg' }] }}>
                <T v="display" style={{ fontSize: 30, lineHeight: 38, textAlign: 'center' }}>
                  {q.big}
                </T>
              </View>
            ) : null}
          </View>
          {mistake && tapped && (
            <View pointerEvents="none" style={{ alignItems: 'center' }}>
              <Chip bg={C.ink} color={C.paper}>
                You picked: {(q.options.find((o) => o.id === tapped)?.label ?? tapped).replace('\n', ' ')}
              </Chip>
            </View>
          )}
        </View>
      </GameStage>

      {playing && !state.done && (
        <ChoiceBar choices={q.options.map((o) => ({ id: o.id, label: o.label, hinted: hint === o.id }))} onChoose={choose} />
      )}
    </View>
  );
}
