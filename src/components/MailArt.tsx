import React from 'react';
import { View } from 'react-native';
import Svg, { Path, Rect } from 'react-native-svg';
import { C, F, INK_W } from '../theme';
import { T } from './Ink';

export const MAIL_BLUE = '#1F4E8C';
const BOX = '#4F86C6';
const POST = '#9B6B43';

/**
 * A street mailbox on a post, seen from the front: an arched box with a little door and a flag.
 * Closed, the door is shut and the flag is up (there is mail inside). Open, the door hangs down
 * and the dark inside shows. Height is about 1.6 × width.
 */
export function MailboxArt({ w, open = false, hot = false, dashed = false, done = false }: { w: number; open?: boolean; hot?: boolean; dashed?: boolean; done?: boolean }) {
  const h = w * 1.6;
  const stroke = hot ? C.tomato : dashed ? C.pool : C.ink;
  const sw = hot ? 4 : 3;
  return (
    <Svg width={w} height={h} viewBox="0 0 40 64">
      {/* post */}
      <Rect x={17} y={30} width={6} height={32} fill={POST} stroke={C.ink} strokeWidth={2.5} />
      {/* flag: up while the box still holds an unchecked letter */}
      {!open && <Path d="M33 26 L33 8 L39 8 L39 14 L35 14 L35 26 Z" fill={C.tomato} stroke={C.ink} strokeWidth={2} />}
      {/* box */}
      <Path
        d="M4 32 L4 14 C4 6 11 3 20 3 C29 3 36 6 36 14 L36 32 Z"
        fill={done ? '#9CC7EA' : BOX}
        stroke={stroke}
        strokeWidth={sw}
        strokeDasharray={dashed && !hot ? '5 3' : undefined}
      />
      {open ? (
        <>
          <Path d="M9 30 L9 15 C9 10 14 8 20 8 C26 8 31 10 31 15 L31 30 Z" fill={C.ink} />
          {/* the door, dropped open below the box */}
          <Rect x={8} y={32} width={24} height={6} rx={2} fill={BOX} stroke={C.ink} strokeWidth={2} />
        </>
      ) : (
        <>
          <Path d="M9 30 L9 15 C9 10 14 8 20 8 C26 8 31 10 31 15 L31 30 Z" fill="none" stroke={C.ink} strokeWidth={2} />
          <Rect x={18} y={17} width={4} height={6} rx={2} fill={C.ink} />
        </>
      )}
    </Svg>
  );
}

/** An envelope with the resident's name on it. The stamp carries their color. */
export function LetterArt({ w, name, color, hot = false, faded = false }: { w: number; name: string; color: string; hot?: boolean; faded?: boolean }) {
  const h = Math.round(w * 0.68);
  return (
    <View style={{ width: w, height: h, opacity: faded ? 0.7 : 1 }}>
      <Svg width={w} height={h} viewBox="0 0 50 34" style={{ position: 'absolute' }}>
        <Rect x={1.5} y={1.5} width={47} height={31} rx={3} fill={C.paper} stroke={hot ? C.tomato : C.ink} strokeWidth={hot ? 3.5 : 2.5} />
        <Path d="M2 3 L25 18 L48 3" fill="none" stroke={C.ink} strokeWidth={2} />
        <Rect x={38} y={5} width={7} height={8} fill={color} stroke={C.ink} strokeWidth={1.5} />
      </Svg>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 2, alignItems: 'center' }}>
        <T v="bodyBold" numberOfLines={1} style={{ fontSize: Math.max(10, Math.round(w * 0.26)), lineHeight: Math.max(12, Math.round(w * 0.3)) }}>
          {name}
        </T>
      </View>
    </View>
  );
}

/** The sidewalk the mailboxes stand on, with a curb line and paving joints. */
export function SidewalkArt({ x, y, width, height = 22 }: { x: number; y: number; width: number; height?: number }) {
  const joints = Math.max(2, Math.floor(width / 46));
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: x, top: y, width, height, backgroundColor: '#D9D2C5', borderWidth: INK_W - 1, borderColor: C.ink, borderRadius: 4, overflow: 'hidden' }}>
      <View style={{ position: 'absolute', left: 0, right: 0, bottom: 0, height: 5, backgroundColor: '#B3AA9A' }} />
      {Array.from({ length: joints - 1 }, (_, k) => (
        <View key={k} style={{ position: 'absolute', top: 0, bottom: 5, left: ((k + 1) * width) / joints, width: 2, backgroundColor: '#B3AA9A' }} />
      ))}
    </View>
  );
}

/** A little box number painted on the post. */
export function BoxNumber({ n, hot = false }: { n: number; hot?: boolean }) {
  return (
    <View style={{ backgroundColor: hot ? C.tomato : C.paper, borderWidth: 2, borderColor: C.ink, borderRadius: 6, paddingHorizontal: 4, minWidth: 20, alignItems: 'center' }}>
      <T v="small" color={C.ink} style={{ fontFamily: F.mono, fontSize: 11, lineHeight: 15 }}>
        {n}
      </T>
    </View>
  );
}

/** "Looking for" card: the name the carrier is hunting for. */
export function WantedCard({ name, color }: { name: string; color: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: C.paper, borderWidth: 2, borderColor: C.ink, borderRadius: 10, paddingHorizontal: 8, paddingVertical: 2 }}>
      <View style={{ width: 10, height: 12, backgroundColor: color, borderWidth: 1.5, borderColor: C.ink }} />
      <T v="small" style={{ fontFamily: F.bold }}>
        For: {name}
      </T>
    </View>
  );
}

const HOUSE = ['#F6D9B8', '#D8E8C8', '#F3CFD6', '#D6DDF2', '#F7E7B0', '#DCCFEA', '#CFE8E4', '#F2D6C4'];
const ROOF = ['#C8553D', '#6C8E4E', '#A6466B', '#4A6FA5', '#C98A1B', '#7A5A9E', '#3E8A82', '#A86444'];

/**
 * A row of little houses behind the mailboxes, one per box, so every box clearly belongs to a home.
 * Pale fronts keep the letters in front of them easy to read.
 */
export function HouseRow({ left, slot, count, bottom, height }: { left: number; slot: number; count: number; bottom: number; height: number }) {
  const hw = Math.min(slot - 4, 64);
  const roofH = Math.min(26, hw * 0.45);
  return (
    <View pointerEvents="none" style={{ position: 'absolute', left: 0, top: 0 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      {Array.from({ length: count }, (_, i) => {
        const tall = i % 3 === 1 ? 10 : i % 3 === 2 ? 4 : 0;
        const h = height + tall;
        const x = left + i * slot + (slot - hw) / 2;
        const y = bottom - h;
        return (
          <View key={i} style={{ position: 'absolute', left: x, top: y, width: hw, height: h }}>
            <Svg width={hw} height={roofH + 2} viewBox={`0 0 ${hw} ${roofH + 2}`} style={{ position: 'absolute', top: 0 }}>
              <Path d={`M1 ${roofH + 1} L${hw / 2} 1 L${hw - 1} ${roofH + 1} Z`} fill={ROOF[i % ROOF.length]} stroke={C.ink} strokeWidth={2} strokeLinejoin="round" />
            </Svg>
            <View style={{ position: 'absolute', top: roofH, left: 3, right: 3, bottom: 0, backgroundColor: HOUSE[i % HOUSE.length], borderWidth: 2, borderColor: C.ink, borderBottomWidth: 0 }}>
              <View style={{ position: 'absolute', top: 5, left: (hw - 6) / 2 - 7, width: 14, height: 12, backgroundColor: '#FFF6D6', borderWidth: 2, borderColor: C.ink, borderRadius: 2 }} />
            </View>
          </View>
        );
      })}
    </View>
  );
}
