import React from 'react';
import type { GameProps } from '../../game/types';
import { C } from '../../theme';
import { OrderGame } from '../order/OrderGame';
import { PickGame } from '../pick/PickGame';
import { servingRules, topRules } from './practice';

const STAGE = '#FFE3D6';

export function ServingOrderGame(p: GameProps) {
  return <OrderGame {...p} rules={servingRules} size={3} accent={C.tomato} stage={STAGE} firstTip="Play the moves in your head. Each pop serves the plate on top right then." />;
}

export function TopOfPileGame(p: GameProps) {
  return <PickGame {...p} rules={topRules} size={4} accent={C.sun} stage={STAGE} height={290} firstTip="Push puts a plate on top. Pop takes the top one off." />;
}
