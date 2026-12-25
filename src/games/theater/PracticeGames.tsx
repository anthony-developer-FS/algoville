import React from 'react';
import type { GameProps } from '../../game/types';
import { C } from '../../theme';
import { PickGame } from '../pick/PickGame';
import { seatSpotterRules, ticketMachineRules } from './practice';

const STAGE = '#FBE9EC';

export function SeatSpotterGame(p: GameProps) {
  return <PickGame {...p} rules={seatSpotterRules} size={4} accent={C.sun} stage={STAGE} height={300} firstTip="Each box is a seat and each letter is a guest. Row numbers run down the left, seat numbers along the bottom. Row first, then seat." />;
}

export function TicketMachineGame(p: GameProps) {
  return <PickGame {...p} rules={ticketMachineRules} size={4} accent={C.sky} stage={STAGE} height={260} firstTip="Seats are numbered row by row from 0. Row = number ÷ seats per row; seat = the remainder. Going back: row × seats per row + seat." />;
}
