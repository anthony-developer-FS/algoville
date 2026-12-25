import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { RUNNERS, type RunnerId } from '../racetrack/runners';
import { C } from '../theme';
import { T } from './Ink';

/**
 * A Racetrack runner: a round sticker body mid-stride with a glyph on the chest.
 * Each runner has its own color, glyph and silhouette detail, so they never differ by color alone.
 */
export function RunnerFigure({ id, size = 40, done = false }: { id: RunnerId; size?: number; done?: boolean }) {
  const r = RUNNERS[id];
  return (
    <View style={{ width: size, height: size }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Svg width={size} height={size} viewBox="0 0 100 100">
        <Ellipse cx={50} cy={94} rx={26} ry={4} fill={C.ink} opacity={0.2} />
        {/* legs mid-stride */}
        <Path d="M40 74 L28 90" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
        <Path d="M60 74 L72 86" stroke={C.ink} strokeWidth={7} strokeLinecap="round" />
        {/* silhouette details */}
        {id === 'o1' && <Path d="M10 40 L24 44 M6 56 L22 56 M10 72 L24 66" stroke={C.ink} strokeWidth={5} strokeLinecap="round" />}
        {id === 'logn' && <Path d="M50 14 C 46 4, 60 2, 58 12" stroke={C.ink} strokeWidth={5} fill="none" strokeLinecap="round" />}
        {id === 'n' && <Path d="M18 84 L36 84 M64 82 L82 82" stroke={C.ink} strokeWidth={8} strokeLinecap="round" />}
        {id === 'n2' && <Path d="M84 30 C 98 40, 98 62, 84 70" stroke={C.ink} strokeWidth={5} fill="none" strokeLinecap="round" />}
        {/* body */}
        <Path
          d="M50 14 C 74 14, 84 32, 84 50 C 84 70, 70 80, 50 80 C 30 80, 16 70, 16 50 C 16 32, 26 14, 50 14 Z"
          fill={r.color}
          stroke={C.ink}
          strokeWidth={5}
        />
        {/* eyes, looking toward the finish */}
        <Ellipse cx={52} cy={38} rx={7} ry={8} fill={C.paper} stroke={C.ink} strokeWidth={3} />
        <Ellipse cx={70} cy={38} rx={7} ry={8} fill={C.paper} stroke={C.ink} strokeWidth={3} />
        <Circle cx={55} cy={39} r={3.4} fill={C.ink} />
        <Circle cx={73} cy={39} r={3.4} fill={C.ink} />
        {done ? (
          <Path d="M54 54 Q 62 62 72 54" stroke={C.ink} strokeWidth={4} fill="none" strokeLinecap="round" />
        ) : (
          <Path d="M56 56 L70 56" stroke={C.ink} strokeWidth={4} strokeLinecap="round" />
        )}
        {/* chest badge */}
        <Circle cx={32} cy={58} r={13} fill={C.paper} stroke={C.ink} strokeWidth={3.5} />
      </Svg>
      <View pointerEvents="none" style={{ position: 'absolute', left: size * 0.19, top: size * 0.45, width: size * 0.26, height: size * 0.26, alignItems: 'center', justifyContent: 'center' }}>
        <T v="small" style={{ fontSize: Math.max(8, size * 0.17), lineHeight: Math.max(10, size * 0.22) }}>
          {r.glyph}
        </T>
      </View>
    </View>
  );
}
