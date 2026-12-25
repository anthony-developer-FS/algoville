import React from 'react';
import type { GameProps } from '../../game/types';
import { C } from '../../theme';
import { PickGame } from '../pick/PickGame';
import { checkCounterRules, stopOrGoRules } from './practice';

const STAGE = '#E3EEF9';

export function CheckCounterGame(p: GameProps) {
  return <PickGame {...p} rules={checkCounterRules} size={4} accent={C.sun} stage={STAGE} height={270} firstTip="Linear search opens boxes in order from box 0 and stops at the find. Count every box it opens, including the one with the letter." />;
}

export function StopOrGoGame(p: GameProps) {
  return <PickGame {...p} rules={stopOrGoRules} size={4} accent={C.sky} stage={STAGE} height={260} firstTip={'A ? is a closed box. Stop the moment you see the name you want; say "not here" only once every box is open.'} />;
}
