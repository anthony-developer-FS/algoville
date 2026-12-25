import React from 'react';
import type { GameProps } from '../../game/types';
import { C } from '../../theme';
import { OrderGame } from '../order/OrderGame';
import { PickGame } from '../pick/PickGame';
import { fewestRules, rippleRules } from './practice';

const STAGE = '#E3F5D8';

export function RippleOrderGame(p: GameProps) {
  return <OrderGame {...p} rules={rippleRules} size={3} accent="#2F8F3A" stage={STAGE} height={330} firstTip="Start with the places on Home's line. Then the places next to those." />;
}

export function FewestRoadsGame(p: GameProps) {
  return <PickGame {...p} rules={fewestRules} size={4} accent={C.mint} stage={STAGE} height={240} firstTip="Find the place on the map, then count the roads back to Home the short way." />;
}
