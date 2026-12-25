import React from 'react';
import { C } from '../../theme';
import type { GameProps } from '../../game/types';
import { PickGame } from '../pick/PickGame';
import { caseRules, guessRules, peekRules } from './practice';

const STAGE = '#FFF1C2';

export function GuessNumberGame(p: GameProps) {
  return <PickGame {...p} rules={guessRules} size={4} accent={C.sun} stage={STAGE} firstTip="Whatever the answer, the best guess cuts what's left in half. Find the middle." />;
}

export function PeekCounterGame(p: GameProps) {
  return <PickGame {...p} rules={peekRules} size={5} accent={C.sky} stage={STAGE} firstTip="Count how many times you can halve the hall before one locker is left, then add the last peek." />;
}

export function SortedOrNotGame(p: GameProps) {
  return <PickGame {...p} rules={caseRules} size={6} accent={C.blush} stage={STAGE} firstTip="Binary search only works when things are in order. Is this sorted?" />;
}
