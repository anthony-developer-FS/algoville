import React from 'react';
import type { GameProps } from '../../game/types';
import { C } from '../../theme';
import { PickGame } from '../pick/PickGame';
import { kindRules, lineRules } from './practice';

const STAGE = '#D9F4EE';

export function FrontOfLineGame(p: GameProps) {
  return <PickGame {...p} rules={lineRules} size={4} accent={C.pool} stage={STAGE} height={230} firstTip="Joining happens at the back. Serving happens at the front." />;
}

export function StackOrQueueGame(p: GameProps) {
  return <PickGame {...p} rules={kindRules} size={5} accent={C.sky} stage={STAGE} firstTip="Ask: does the newest one go first (stack) or the oldest one (queue)?" />;
}
