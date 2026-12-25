import React from 'react';
import { View } from 'react-native';
import { C, F, INK_W } from '../theme';
import { T } from './Ink';

export const BUS_BODY = '#FFC233';

/** Where everything on a bus sits, so riders can be drawn (and animated) on top of it. */
export function busLayout(cap: number, seatW: number) {
  const pad = 6;
  const nose = Math.round(seatW * 0.9);
  const winTop = 8;
  const winH = Math.round(seatW * 1.05);
  const width = pad + cap * seatW + nose;
  const height = winTop + winH + 32;
  return {
    width,
    height,
    /** Left edge of seat i's window, from the bus's left. Seat 0 is at the back (left); the nose points right. */
    seatX: (i: number) => pad + i * seatW,
    winTop,
    winH,
    nose,
  };
}

/**
 * A cartoon bus: one window per seat, a rounded nose on the right, two wheels and seat numbers.
 * Riders are drawn by the caller on top of the windows, so they can glide from one bus to another.
 */
export function BusArt({
  cap,
  seatW,
  hot,
  dashed = false,
  label,
}: {
  cap: number;
  seatW: number;
  /** A seat window outlined in tomato. */
  hot?: number | null;
  /** A bus that has just pulled up and is still empty. */
  dashed?: boolean;
  /** A small sign on the roof, e.g. "4 seats". */
  label?: string;
}) {
  const L = busLayout(cap, seatW);
  const wheel = Math.round(seatW * 0.62);
  return (
    <View style={{ width: L.width, height: L.height + wheel / 2 }} pointerEvents="none">
      <View
        style={{
          position: 'absolute',
          left: 0,
          top: 0,
          width: L.width,
          height: L.height,
          backgroundColor: BUS_BODY,
          borderWidth: INK_W,
          borderColor: C.ink,
          borderStyle: dashed ? 'dashed' : 'solid',
          borderTopLeftRadius: 10,
          borderBottomLeftRadius: 8,
          borderTopRightRadius: L.nose * 0.9,
          borderBottomRightRadius: 8,
        }}
      />
      {/* the stripe along the side */}
      <View style={{ position: 'absolute', left: INK_W, right: INK_W, top: L.winTop + L.winH + 18, height: 5, backgroundColor: C.tomato }} />
      {Array.from({ length: cap }, (_, i) => (
        <View
          key={i}
          style={{
            position: 'absolute',
            left: L.seatX(i) + 2,
            top: L.winTop,
            width: seatW - 4,
            height: L.winH,
            backgroundColor: '#E8F6FC',
            borderWidth: hot === i ? 3 : 2,
            borderColor: hot === i ? C.tomato : C.ink,
            borderRadius: 6,
          }}
        />
      ))}
      {/* windshield */}
      <View
        style={{
          position: 'absolute',
          left: L.seatX(cap) + 4,
          top: L.winTop,
          width: L.nose - 10,
          height: L.winH * 0.7,
          backgroundColor: '#E8F6FC',
          borderWidth: 2,
          borderColor: C.ink,
          borderTopRightRadius: L.nose * 0.6,
          borderRadius: 6,
        }}
      />
      {Array.from({ length: cap }, (_, i) => (
        <T
          key={`n${i}`}
          v="small"
          color={hot === i ? C.tomato : C.ink}
          style={{ position: 'absolute', left: L.seatX(i), width: seatW, textAlign: 'center', top: L.winTop + L.winH + 2, fontFamily: F.mono, fontSize: 11, lineHeight: 13 }}
        >
          {i}
        </T>
      ))}
      {[L.seatX(0) + seatW * 0.6, L.width - L.nose - wheel * 0.2].map((x, k) => (
        <View
          key={`w${k}`}
          style={{ position: 'absolute', left: x - wheel / 2, top: L.height - wheel / 2, width: wheel, height: wheel, borderRadius: wheel / 2, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}
        >
          <View style={{ width: wheel * 0.4, height: wheel * 0.4, borderRadius: wheel, backgroundColor: C.dim }} />
        </View>
      ))}
      {label != null && (
        <View style={{ position: 'absolute', left: 4, top: -18, backgroundColor: C.paper, borderWidth: 2, borderColor: C.ink, borderRadius: 7, paddingHorizontal: 6 }}>
          <T v="small" style={{ fontSize: 11, lineHeight: 14 }}>
            {label}
          </T>
        </View>
      )}
    </View>
  );
}

/** A rider: a round face with their first letter, so color is never the only signal. */
export function RiderArt({ d, color, letter, hot = false }: { d: number; color: string; letter: string; hot?: boolean }) {
  return (
    <View
      style={{
        width: d,
        height: d,
        borderRadius: d / 2,
        backgroundColor: color,
        borderWidth: hot ? 3 : 2,
        borderColor: hot ? C.tomato : C.ink,
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <T v="title" style={{ fontSize: Math.round(d * 0.5), lineHeight: Math.round(d * 0.62) }}>
        {letter}
      </T>
    </View>
  );
}
