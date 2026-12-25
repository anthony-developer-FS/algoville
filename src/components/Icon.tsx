import React from 'react';
import Svg, { Circle, Path, Polygon, Rect } from 'react-native-svg';
import { C } from '../theme';

export type IconName = 'play' | 'pause' | 'next' | 'prev' | 'restart' | 'back' | 'star' | 'starEmpty' | 'check' | 'cross' | 'lock' | 'eye' | 'code' | 'list' | 'map';

export function Icon({ name, size = 22, color = C.ink }: { name: IconName; size?: number; color?: string }) {
  const sw = 2.6;
  return (
    <Svg width={size} height={size} viewBox="0 0 24 24">
      {name === 'play' && <Polygon points="7,4 20,12 7,20" fill={color} stroke={C.ink} strokeWidth={sw} strokeLinejoin="round" />}
      {name === 'pause' && (
        <>
          <Rect x={5} y={4} width={5} height={16} rx={1.5} fill={color} stroke={C.ink} strokeWidth={sw} />
          <Rect x={14} y={4} width={5} height={16} rx={1.5} fill={color} stroke={C.ink} strokeWidth={sw} />
        </>
      )}
      {name === 'next' && (
        <>
          <Polygon points="4,5 15,12 4,19" fill={color} stroke={C.ink} strokeWidth={sw} strokeLinejoin="round" />
          <Rect x={16.5} y={5} width={3} height={14} rx={1} fill={C.ink} />
        </>
      )}
      {name === 'prev' && (
        <>
          <Polygon points="20,5 9,12 20,19" fill={color} stroke={C.ink} strokeWidth={sw} strokeLinejoin="round" />
          <Rect x={4.5} y={5} width={3} height={14} rx={1} fill={C.ink} />
        </>
      )}
      {name === 'restart' && (
        <>
          <Path d="M19 12a7 7 0 1 1-2.05-4.95" stroke={C.ink} strokeWidth={3} fill="none" strokeLinecap="round" />
          <Polygon points="20,3 20,10 13,10" fill={C.ink} />
        </>
      )}
      {name === 'back' && <Path d="M15 4 L7 12 L15 20" stroke={C.ink} strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      {(name === 'star' || name === 'starEmpty') && (
        <Polygon
          points="12,2.5 14.9,8.6 21.5,9.3 16.5,13.8 17.9,20.4 12,17 6.1,20.4 7.5,13.8 2.5,9.3 9.1,8.6"
          fill={name === 'star' ? color : 'transparent'}
          stroke={C.ink}
          strokeWidth={2.2}
          strokeLinejoin="round"
        />
      )}
      {name === 'check' && <Path d="M4 13 L10 18 L20 6" stroke={C.ink} strokeWidth={3.5} fill="none" strokeLinecap="round" strokeLinejoin="round" />}
      {name === 'code' && (
        <Path d="M8 6 L2.5 12 L8 18 M16 6 L21.5 12 L16 18 M13.5 4 L10.5 20" stroke={color} strokeWidth={3} fill="none" strokeLinecap="round" strokeLinejoin="round" />
      )}
      {name === 'cross' && <Path d="M6 6 L18 18 M18 6 L6 18" stroke={C.ink} strokeWidth={3.5} strokeLinecap="round" />}
      {name === 'lock' && (
        <>
          <Path d="M7 11 V8 a5 5 0 0 1 10 0 V11" stroke={C.ink} strokeWidth={3} fill="none" strokeLinecap="round" />
          <Rect x={4.5} y={11} width={15} height={10} rx={2.5} fill={color} stroke={C.ink} strokeWidth={sw} />
        </>
      )}
      {name === 'list' && (
        <Path d="M4 6 H5 M9 6 H20 M4 12 H5 M9 12 H20 M4 18 H5 M9 18 H20" stroke={color} strokeWidth={3} fill="none" strokeLinecap="round" />
      )}
      {name === 'map' && (
        <Path d="M3 6 L9 3.5 L15 6 L21 3.5 V18 L15 20.5 L9 18 L3 20.5 Z M9 3.5 V18 M15 6 V20.5" stroke={color} strokeWidth={2.4} fill="none" strokeLinejoin="round" />
      )}
      {name === 'eye' && (
        <>
          <Path d="M2 12 C 6 5, 18 5, 22 12 C 18 19, 6 19, 2 12 Z" fill={C.paper} stroke={C.ink} strokeWidth={2.4} strokeLinejoin="round" />
          <Circle cx={12} cy={12} r={3.6} fill={color} stroke={C.ink} strokeWidth={2.2} />
        </>
      )}
    </Svg>
  );
}

export function Stars({ count, size = 18 }: { count: number; size?: number }) {
  return (
    <>
      {[0, 1, 2].map((i) => (
        <Icon key={i} name={i < count ? 'star' : 'starEmpty'} size={size} color={C.marigold} />
      ))}
    </>
  );
}
