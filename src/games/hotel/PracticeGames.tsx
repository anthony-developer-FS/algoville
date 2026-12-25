import React from 'react';
import type { GameProps } from '../../game/types';
import { C } from '../../theme';
import { PickGame } from '../pick/PickGame';
import { bunkBedsRules, roomMachineRules } from './practice';

const STAGE = '#E7F2EC';

export function RoomMachineGame(p: GameProps) {
  return <PickGame {...p} rules={roomMachineRules} size={4} accent={C.sun} stage={STAGE} height={260} firstTip="Add up the letters (A = 1 … Z = 26), then divide by the number of rooms. The remainder is the room, from 0 up to rooms − 1." />;
}

export function BunkBedsGame(p: GameProps) {
  return <PickGame {...p} rules={bunkBedsRules} size={4} accent={C.sky} stage={STAGE} height={300} firstTip="Each arch is a room, numbered underneath. Letters are guests; a room with two letters is a shared room, bottom bunk at the bottom." />;
}
