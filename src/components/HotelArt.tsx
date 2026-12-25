import React from 'react';
import { View } from 'react-native';
import { C, F, INK_W } from '../theme';
import { T } from './Ink';

export const HOTEL_GREEN = '#1E5B4A';
export const HOTEL_WALL = '#F6E7C8';
export const BRASS = '#D9A93B';
const WOOD = '#8A5A2B';

/**
 * Where everything in the hotel sits: one row of rooms along the bottom, each with a brass number
 * plate and a bunk bed. Shared by the scene and the game so guests can be drawn (and animated) on the bunks.
 * Bunk 0 is the bottom bed; more guests in the same room stack upward (the chain).
 */
export function hotelLayout(w: number, rooms: number, { top, height }: { top: number; height: number }) {
  const pad = 8;
  const gap = 4;
  const rw = Math.min(64, (w - pad * 2 - gap * (rooms - 1)) / rooms);
  const rowW = rw * rooms + gap * (rooms - 1);
  const left = (w - rowW) / 2;
  const d = Math.round(Math.min(34, rw * 0.66));
  const plateH = 22;
  const floor = top + height - 8;
  const xOf = (room: number) => left + room * (rw + gap);
  return {
    rw,
    gap,
    left,
    rowW,
    top,
    height,
    plateH,
    d,
    xOf,
    /** Where guest `bunk` (0 = bottom bed) lies in a room, top-left of their face. */
    bunkXY: (room: number, bunk: number) => ({ x: xOf(room) + (rw - d) / 2, y: floor - 10 - d - bunk * (d + 8) }),
    /** The bed rail under bunk `i`, measured from the room's top. */
    railY: (i: number) => height - 8 - 6 - i * (d + 8),
  };
}

export type HotelL = ReturnType<typeof hotelLayout>;

/**
 * One room, cut away so you can see in: wallpaper, a brass number plate over the doorway and a bunk bed
 * whose rails stack up as more guests share the room. `open` lights the room up (it's being checked);
 * `dimmed` greys it out (a room nobody needs to open).
 */
export function RoomArt({
  L,
  room,
  bunks,
  hot = false,
  dashed = false,
  open = false,
  dimmed = false,
}: {
  L: HotelL;
  room: number;
  /** How many bed rails to draw: at least one, one per guest. */
  bunks: number;
  hot?: boolean;
  dashed?: boolean;
  open?: boolean;
  dimmed?: boolean;
}) {
  const edge = hot ? C.tomato : C.ink;
  const rails = Math.max(1, bunks);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: L.xOf(room), top: L.top, width: L.rw, height: L.height, opacity: dimmed ? 0.45 : 1 }}>
      <View
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: L.plateH / 2,
          bottom: 0,
          backgroundColor: open ? '#FFF6D6' : HOTEL_WALL,
          borderWidth: hot ? 3 : INK_W - 1,
          borderColor: edge,
          borderStyle: dashed ? 'dashed' : 'solid',
          borderTopLeftRadius: L.rw * 0.4,
          borderTopRightRadius: L.rw * 0.4,
          borderBottomLeftRadius: 4,
          borderBottomRightRadius: 4,
          overflow: 'hidden',
        }}
      >
        {/* wallpaper stripes */}
        {[0.25, 0.5, 0.75].map((f) => (
          <View key={f} style={{ position: 'absolute', top: 0, bottom: 0, left: L.rw * f - 1, width: 2, backgroundColor: open ? '#F3DFA0' : '#EAD3A4' }} />
        ))}
      </View>
      {/* a little round window, high on the wall */}
      <View style={{ position: 'absolute', top: L.plateH + 8, left: L.rw / 2 - L.rw * 0.18, width: L.rw * 0.36, height: L.rw * 0.36, borderRadius: L.rw, backgroundColor: open ? C.sun : C.sky, borderWidth: 2, borderColor: C.ink }} />
      {/* bed posts and rails */}
      <View style={{ position: 'absolute', left: 3, width: 4, bottom: 6, height: rails * (L.d + 8) + 4, backgroundColor: WOOD, borderRadius: 2 }} />
      <View style={{ position: 'absolute', right: 3, width: 4, bottom: 6, height: rails * (L.d + 8) + 4, backgroundColor: WOOD, borderRadius: 2 }} />
      {Array.from({ length: rails }, (_, i) => (
        <View
          key={i}
          style={{ position: 'absolute', left: 3, right: 3, top: L.railY(i), height: 7, backgroundColor: '#FFFFFF', borderWidth: 2, borderColor: C.ink, borderRadius: 4 }}
        />
      ))}
      {/* the brass number plate */}
      <View style={{ position: 'absolute', top: 0, left: 0, right: 0, alignItems: 'center' }}>
        <View style={{ minWidth: 26, height: L.plateH, paddingHorizontal: 5, backgroundColor: hot ? C.tomato : BRASS, borderWidth: 2, borderColor: C.ink, borderRadius: 11, alignItems: 'center', justifyContent: 'center' }}>
          <T v="small" style={{ fontFamily: F.mono, fontSize: 13, lineHeight: 16 }}>
            {room}
          </T>
        </View>
      </View>
    </View>
  );
}

/**
 * The front-desk machine: a green cabinet with a paper readout. Each line is one step of the hash:
 * the letters, the sum, then the sum mod the rooms. A line can be left as "?" for the player to work out.
 */
export function DeskMachine({ lines, width, hot = false }: { lines: string[]; width: number; hot?: boolean }) {
  return (
    <View style={{ width, backgroundColor: HOTEL_GREEN, borderWidth: INK_W - 1, borderColor: C.ink, borderRadius: 12, padding: 5, gap: 4 }}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 4 }}>
        <T v="small" color={C.paper} style={{ letterSpacing: 2, fontSize: 11, lineHeight: 14 }}>
          FRONT DESK MACHINE
        </T>
        <View style={{ flexDirection: 'row', gap: 4 }}>
          {[C.tomato, BRASS, C.pool].map((c) => (
            <View key={c} style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: c, borderWidth: 1.5, borderColor: C.ink }} />
          ))}
        </View>
      </View>
      <View style={{ backgroundColor: '#FFFDF4', borderWidth: 2, borderColor: hot ? C.tomato : C.ink, borderRadius: 6, paddingHorizontal: 6, paddingVertical: 3 }}>
        {lines.map((line, i) => (
          <T key={i} v="small" style={{ fontFamily: F.mono, fontSize: 12.5, lineHeight: 17 }} numberOfLines={1} adjustsFontSizeToFit>
            {line}
          </T>
        ))}
      </View>
    </View>
  );
}

/** The hotel's sign: a green awning with a brass name board. */
export function HotelSign({ width }: { width: number }) {
  return (
    <View pointerEvents="none" style={{ width, alignItems: 'center' }}>
      <View style={{ backgroundColor: HOTEL_GREEN, borderWidth: 2, borderColor: C.ink, borderRadius: 8, paddingHorizontal: 12, paddingVertical: 1 }}>
        <T v="small" color={C.sun} style={{ letterSpacing: 4, fontFamily: F.display, fontSize: 13, lineHeight: 18 }}>
          HASH HOTEL
        </T>
      </View>
    </View>
  );
}
