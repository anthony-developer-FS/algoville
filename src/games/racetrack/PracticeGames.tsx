import React from 'react';
import { C } from '../../theme';
import type { GameProps } from '../../game/types';
import { PickGame } from '../pick/PickGame';
import { codeRules, doublingRules, labelRules } from './practice';

const STAGE = '#FBEBD5';

export function DoublingGame(p: GameProps) {
  return <PickGame {...p} rules={doublingRules} size={4} accent={C.pool} stage={STAGE} firstTip="Think about each runner's rule: what does twice the items do to the work?" />;
}

export function CodeSpotterGame(p: GameProps) {
  return <PickGame {...p} rules={codeRules} size={5} accent={C.sky} stage={STAGE} firstTip="Look for loops: none, one that halves, one over the items, or one inside another." />;
}

export function ShrinkLabelGame(p: GameProps) {
  return <PickGame {...p} rules={labelRules} size={5} accent={C.blush} stage={STAGE} firstTip="Keep only the part that grows fastest, and drop any number in front of it." />;
}
