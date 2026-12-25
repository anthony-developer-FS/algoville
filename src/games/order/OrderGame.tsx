import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { Chip, T } from '../../components/Ink';
import { GameStage } from '../../game/GameStage';
import { TapTarget } from '../../game/kit/TapTarget';
import type { GameProps, GameRules } from '../../game/types';
import { useGame } from '../../game/useGame';
import { C, F } from '../../theme';
import type { OrderState } from './rules';

/** A practice game: tap the tiles in the right order. Tapped tiles get their number. */
export function OrderGame({
  rules,
  size,
  accent,
  stage,
  firstTip,
  height = 260,
  onCleared,
  onWatchAgain,
  firstTime,
}: GameProps & { rules: GameRules<OrderState, string>; size: number; accent: string; stage: string; firstTip: string; height?: number }) {
  const { state, session, move, nextRound, startPractice, hint, guided, lastSay } = useGame(rules, size, { firstTime });
  const [tapped, setTapped] = useState<string | null>(null);
  const cleared = session.phase === 'cleared';
  useEffect(() => {
    if (cleared) onCleared();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cleared]);

  const pz = state.ps[Math.min(state.p, state.ps.length - 1)];
  const playing = session.phase === 'playing';
  const mistake = session.phase === 'mistake';
  const first = guided && state.p === 0 && state.taken.length === 0;
  const say = [lastSay, first ? firstTip : null].filter(Boolean).join(' ') || null;
  const tap = (id: string) => {
    if (move(id)) setTapped(id);
  };
  const labelOf = (id: string) => pz.tiles.find((t) => t.id === id)?.label ?? id;

  return (
    <GameStage
      session={session}
      instruction={rules.instruction(state)}
      say={state.done ? `${state.ps.length} out of ${state.ps.length}, all in order.` : say}
      accent={accent}
      stage={stage}
      height={height}
      onNextRound={nextRound}
      onPractice={startPractice}
      onWatchAgain={onWatchAgain}
      goal="Nothing is lost. Get one round with no mistakes to finish this practice."
    >
      <View style={{ flex: 1, padding: 12, gap: 10 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <T v="small" color={C.shade}>
            {state.done ? 'Round done' : `Puzzle ${state.p + 1} of ${state.ps.length}`}
          </T>
          <View style={{ flexDirection: 'row', gap: 4 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
            {state.ps.map((_, k) => (
              <View key={k} style={{ width: 14, height: 14, borderRadius: 7, borderWidth: 2, borderColor: C.ink, backgroundColor: k < state.p || state.done ? C.pool : k === state.p ? C.sun : C.paper }} />
            ))}
          </View>
        </View>
        {pz.note && (
          <View style={{ backgroundColor: C.ink, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, gap: 2 }} accessible accessibilityLabel={pz.note.join('. ')}>
            {pz.note.map((line, k) => (
              <T key={k} style={{ fontFamily: F.mono, fontSize: 13, lineHeight: 18 }} color={C.paper}>
                {line}
              </T>
            ))}
          </View>
        )}
        <View style={{ flex: 1, flexDirection: 'row', flexWrap: 'wrap', gap: 10, alignContent: 'center', justifyContent: 'center', opacity: mistake ? 0.75 : 1 }}>
          {pz.tiles.map((t) => {
            const n = state.taken.indexOf(t.id);
            const done = n >= 0;
            return (
              <TapTarget
                key={t.id}
                onPress={() => (playing ? tap(t.id) : undefined)}
                label={done ? `${t.label}, number ${n + 1}` : t.label}
                state={done ? 'selected' : hint === t.id ? 'hinted' : 'idle'}
              >
                <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: done ? C.mint : C.paper, borderWidth: 2, borderColor: C.ink, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 8 }}>
                  {done && (
                    <View style={{ width: 22, height: 22, borderRadius: 11, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}>
                      <T v="small" color={C.paper} style={{ fontSize: 12, lineHeight: 14 }}>
                        {n + 1}
                      </T>
                    </View>
                  )}
                  <T v="bodyBold">{t.label}</T>
                </View>
              </TapTarget>
            );
          })}
        </View>
        {mistake && tapped && (
          <View pointerEvents="none" style={{ alignItems: 'center' }}>
            <Chip bg={C.ink} color={C.paper}>
              You tapped: {labelOf(tapped)}
            </Chip>
          </View>
        )}
      </View>
    </GameStage>
  );
}
