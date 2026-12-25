import React from 'react';
import type { GameProps } from '../../game/types';
import { C } from '../../theme';
import { PickGame } from '../pick/PickGame';
import { passRules, swapRules } from './practice';

const STAGE = '#FFE0EA';

export function OnePassGame(p: GameProps) {
  return <PickGame {...p} rules={passRules} size={3} accent="#E0457B" stage={STAGE} height={170} firstTip="Compare the first two, swap if needed, then move one step right. Keep going to the end." />;
}

export function SwapCounterGame(p: GameProps) {
  return <PickGame {...p} rules={swapRules} size={4} accent={C.blush} stage={STAGE} height={170} firstTip="Walk the pairs left to right and count every swap. A tall kid can swap more than once." />;
}
