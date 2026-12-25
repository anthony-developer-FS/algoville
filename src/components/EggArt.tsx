import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Ellipse, Path } from 'react-native-svg';
import { C, INK_W } from '../theme';

/** A cartoon egg: plum outline, a shine, and freckles on the speckled one. Height is about 1.3 × width. */
export function EggArt({ w, color, speckled = false, hot = false }: { w: number; color: string; speckled?: boolean; hot?: boolean }) {
  const h = w * 1.3;
  return (
    <Svg width={w} height={h} viewBox="0 0 40 52">
      <Path
        d="M20 2 C31 2 38 21 38 33 C38 44 30 50 20 50 C10 50 2 44 2 33 C2 21 9 2 20 2 Z"
        fill={color}
        stroke={hot ? C.tomato : C.ink}
        strokeWidth={hot ? 4 : 3}
      />
      <Ellipse cx={13} cy={18} rx={3.5} ry={6} fill={C.paper} opacity={0.75} transform="rotate(20 13 18)" />
      {speckled && (
        <>
          <Circle cx={24} cy={16} r={1.6} fill="#8A5A2B" />
          <Circle cx={28} cy={30} r={2} fill="#8A5A2B" />
          <Circle cx={15} cy={36} r={1.6} fill="#8A5A2B" />
          <Circle cx={23} cy={42} r={1.3} fill="#8A5A2B" />
          <Circle cx={31} cy={39} r={1.2} fill="#8A5A2B" />
        </>
      )}
    </Svg>
  );
}

/** One cup of the carton: a rounded pulp-card well that eggs sit in. */
export function CartonCup({ w, h, hot = false, dashed = false }: { w: number; h: number; hot?: boolean; dashed?: boolean }) {
  return (
    <View
      style={{
        width: w,
        height: h,
        backgroundColor: '#E9D3AE',
        borderWidth: INK_W,
        borderColor: hot ? C.tomato : C.ink,
        borderStyle: dashed ? 'dashed' : 'solid',
        borderBottomLeftRadius: w / 2,
        borderBottomRightRadius: w / 2,
        borderTopLeftRadius: 6,
        borderTopRightRadius: 6,
      }}
    />
  );
}
