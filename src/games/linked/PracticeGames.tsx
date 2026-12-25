import React from 'react';
import type { GameProps } from '../../game/types';
import { C } from '../../theme';
import { OrderGame } from '../order/OrderGame';
import { PickGame } from '../pick/PickGame';
import { hookRules, hooksRules } from './practice';

const STAGE = '#DCEBFF';

export function FollowHooksGame(p: GameProps) {
  return <OrderGame {...p} rules={hooksRules} size={3} accent="#3B7DD8" stage={STAGE} firstTip="Each car only knows the car hooked behind it. Start from the engine's hook." />;
}

export function HookFixerGame(p: GameProps) {
  return <PickGame {...p} rules={hookRules} size={4} accent={C.sky} stage={STAGE} height={200} firstTip="Changing hooks is quick. Getting to a car means walking from the engine." />;
}
