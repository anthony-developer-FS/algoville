import React from 'react';
import type { GameProps } from '../../game/types';
import { C } from '../../theme';
import { PickGame } from '../pick/PickGame';
import { copyRules, nextBusRules } from './practice';

const STAGE = '#E4F0F6';

export function NextBusGame(p: GameProps) {
  return <PickGame {...p} rules={nextBusRules} size={4} accent={C.sun} stage={STAGE} height={290} firstTip="Each box is a seat. A letter is a rider, an empty box is a free seat. Swap only when every seat is taken." />;
}

export function CopyCounterGame(p: GameProps) {
  return <PickGame {...p} rules={copyRules} size={4} accent={C.sky} stage={STAGE} height={290} firstTip="A swap copies every rider on the old bus, one copy each. Empty seats cost nothing." />;
}
