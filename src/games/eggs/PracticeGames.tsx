import React from 'react';
import type { GameProps } from '../../game/types';
import { C } from '../../theme';
import { PickGame } from '../pick/PickGame';
import { slideRules, spotRules } from './practice';

const STAGE = '#FFF4DC';

export function SlotSpotterGame(p: GameProps) {
  return <PickGame {...p} rules={spotRules} size={4} accent={C.sun} stage={STAGE} height={290} firstTip="The small number under each slot is its index. The first one is 0." />;
}

export function SlideCounterGame(p: GameProps) {
  return <PickGame {...p} rules={slideRules} size={4} accent={C.sky} stage={STAGE} height={290} firstTip="Count the eggs that are in the way. Only eggs after the slot have to move." />;
}
