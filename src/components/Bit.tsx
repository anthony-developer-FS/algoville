import React from 'react';
import Svg, { Circle, Ellipse, G, Path, Rect } from 'react-native-svg';
import { C } from '../theme';

export type Mood = 'happy' | 'think' | 'wow' | 'sad';

/** Bit, the town's guide: a tomato-red byte-blob with an antenna. */
export function Bit({ size = 64, mood = 'happy', color = C.tomato }: { size?: number; mood?: Mood; color?: string }) {
  const pupilDx = mood === 'think' ? 3 : 0;
  const pupilDy = mood === 'think' ? -3 : 0;
  return (
    <Svg width={size} height={size} viewBox="0 -4 100 104">
      {/* antenna */}
      <Path d="M52 22 C 54 12, 62 8, 66 6" stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
      <Circle cx={67} cy={6} r={5.5} fill={C.sun} stroke={C.ink} strokeWidth={3.5} />
      {/* shadow */}
      <Ellipse cx={50} cy={94} rx={28} ry={4} fill={C.ink} opacity={0.2} />
      {/* body */}
      <Path
        d="M50 20 C 78 20, 88 40, 88 60 C 88 80, 72 90, 50 90 C 28 90, 12 80, 12 60 C 12 40, 22 20, 50 20 Z"
        fill={color}
        stroke={C.ink}
        strokeWidth={4}
      />
      {/* belly shine */}
      <Path d="M24 50 C 26 40, 32 34, 40 31" stroke={C.paper} strokeWidth={4} strokeLinecap="round" fill="none" opacity={0.7} />
      {/* eyes */}
      <G>
        <Ellipse cx={38} cy={54} rx={9} ry={mood === 'wow' ? 12 : 10.5} fill={C.paper} stroke={C.ink} strokeWidth={3} />
        <Ellipse cx={62} cy={54} rx={9} ry={mood === 'wow' ? 12 : 10.5} fill={C.paper} stroke={C.ink} strokeWidth={3} />
        <Circle cx={39 + pupilDx} cy={56 + pupilDy} r={4.2} fill={C.ink} />
        <Circle cx={63 + pupilDx} cy={56 + pupilDy} r={4.2} fill={C.ink} />
      </G>
      {/* mouth */}
      {mood === 'happy' && <Path d="M40 71 Q 50 80 60 71" stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" />}
      {mood === 'think' && <Path d="M43 74 L 57 72" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />}
      {mood === 'wow' && <Ellipse cx={50} cy={75} rx={5} ry={6} fill={C.ink} />}
      {mood === 'sad' && <Path d="M41 77 Q 50 69 59 77" stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" />}
      {/* cheeks */}
      <Rect x={22} y={66} width={9} height={5} rx={2.5} fill={C.blush} opacity={0.9} />
      <Rect x={69} y={66} width={9} height={5} rx={2.5} fill={C.blush} opacity={0.9} />
    </Svg>
  );
}
