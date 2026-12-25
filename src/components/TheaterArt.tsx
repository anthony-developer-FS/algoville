import React from 'react';
import { View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { C, F, INK_W } from '../theme';
import { T } from './Ink';

export const VELVET = '#B3263B';
export const VELVET_DEEP = '#7E1427';

/**
 * Where everything in the hall sits: the stage across the top, row numbers down the left wall,
 * seats in a grid, and seat numbers under the back row. Shared by the scene and the game so
 * guests can be drawn (and animated) on top of the seats.
 */
export function hallLayout(w: number, rows: number, width: number, { top = 0, maxSeat = 46 }: { top?: number; maxSeat?: number } = {}) {
  const gap = 6;
  const labelW = 46;
  const stageH = 30;
  const s = Math.max(24, Math.min(maxSeat, (w - labelW - 18 - gap * (width - 1)) / width));
  const gridW = s * width + gap * (width - 1);
  const left = Math.max(labelW + 6, (w - gridW) / 2 + labelW / 2);
  const rowsTop = top + stageH + 16;
  const xOf = (seat: number) => left + seat * (s + gap);
  const yOf = (row: number) => rowsTop + row * (s + gap);
  return {
    s,
    gap,
    left,
    gridW,
    stageH,
    stageTop: top,
    rowsTop,
    /** Under the back row, where seat numbers go. */
    bottom: rowsTop + rows * (s + gap) - gap,
    xOf,
    yOf,
    labelX: left - labelW - 4,
    labelW,
  };
}

export type Hall = ReturnType<typeof hallLayout>;

/** The stage: a lit apron with velvet curtains drawn back at both sides. */
export function StageArt({ x, y, width, height }: { x: number; y: number; width: number; height: number }) {
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: x, top: y, width, height }}>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, backgroundColor: '#FFE7A3', borderWidth: INK_W, borderColor: C.ink, borderRadius: 8 }} />
      <Svg width={width} height={height} style={{ position: 'absolute', left: 0, top: 0 }}>
        <Path d={`M3 3 H${width * 0.2} Q${width * 0.1} ${height * 0.55} ${width * 0.16} ${height - 3} H3 Z`} fill={VELVET} stroke={C.ink} strokeWidth={2} />
        <Path d={`M${width - 3} 3 H${width * 0.8} Q${width * 0.9} ${height * 0.55} ${width * 0.84} ${height - 3} H${width - 3} Z`} fill={VELVET} stroke={C.ink} strokeWidth={2} />
        <Rect x={3} y={3} width={width - 6} height={6} fill={VELVET_DEEP} />
      </Svg>
      <View style={{ position: 'absolute', left: 0, right: 0, top: 0, bottom: 0, alignItems: 'center', justifyContent: 'center' }}>
        <T v="small" style={{ letterSpacing: 3, fontSize: 12, lineHeight: 15 }}>
          STAGE
        </T>
      </View>
    </View>
  );
}

/** One velvet theater seat: a rounded back and a cushion. Guests are drawn by the caller on top. */
export function SeatArt({ s, hot = false, dashed = false, lit = false }: { s: number; hot?: boolean; dashed?: boolean; lit?: boolean }) {
  const edge = hot ? C.tomato : C.ink;
  return (
    <View style={{ width: s, height: s }} pointerEvents="none">
      <View
        style={{
          position: 'absolute',
          left: s * 0.08,
          right: s * 0.08,
          top: 0,
          height: s * 0.78,
          backgroundColor: lit ? '#E05A70' : VELVET,
          borderWidth: hot ? 3 : 2,
          borderColor: edge,
          borderStyle: dashed ? 'dashed' : 'solid',
          borderTopLeftRadius: s * 0.4,
          borderTopRightRadius: s * 0.4,
          borderBottomLeftRadius: 4,
          borderBottomRightRadius: 4,
        }}
      />
      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          height: s * 0.32,
          backgroundColor: VELVET_DEEP,
          borderWidth: hot ? 3 : 2,
          borderColor: edge,
          borderStyle: dashed ? 'dashed' : 'solid',
          borderRadius: 6,
        }}
      />
    </View>
  );
}

/** Row numbers down the left wall and seat numbers under the back row. `hotRow`/`hotSeat` print in tomato. */
export function HallLabels({ L, rows, width, hotRow, hotSeat }: { L: Hall; rows: number; width: number; hotRow?: number | null; hotSeat?: number | null }) {
  return (
    <>
      {Array.from({ length: rows }, (_, r) => (
        <View key={`r${r}`} pointerEvents="none" style={{ position: 'absolute', left: L.labelX, top: L.yOf(r) + L.s / 2 - 11, width: L.labelW, alignItems: 'flex-end' }}>
          <T v="small" color={hotRow === r ? C.tomato : C.ink} style={{ fontFamily: F.mono, fontSize: 13, lineHeight: 20 }}>
            row {r}
          </T>
        </View>
      ))}
      {Array.from({ length: width }, (_, c) => (
        <T
          key={`c${c}`}
          v="small"
          color={hotSeat === c ? C.tomato : C.ink}
          style={{ position: 'absolute', left: L.xOf(c), width: L.s, textAlign: 'center', top: L.bottom + 4, fontFamily: F.mono, fontSize: 14, lineHeight: 18 }}
        >
          {c}
        </T>
      ))}
    </>
  );
}

/** A ticket stub: a perforated paper slip with what is printed on it. */
export function TicketStub({ text, bg = C.paper }: { text: string; bg?: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'stretch', borderWidth: 2, borderColor: C.ink, borderRadius: 6, backgroundColor: bg }}>
      <View style={{ width: 10, borderRightWidth: 2, borderStyle: 'dashed', borderColor: C.ink, backgroundColor: C.sun, borderTopLeftRadius: 4, borderBottomLeftRadius: 4 }} />
      <T v="small" style={{ paddingHorizontal: 8, paddingVertical: 2, fontFamily: F.mono, fontSize: 13, lineHeight: 18 }}>
        {text}
      </T>
    </View>
  );
}
