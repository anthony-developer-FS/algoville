import React from 'react';
import { View } from 'react-native';
import { C } from '../theme';
import { Icon } from './Icon';
import { T } from './Ink';

export const KID_W = 48;

/** Full height of a kid (head plus body plus a little air), used to stand them on the floor line. */
export const kidTotalH = (height: number, unit: number) => 34 + height * unit + 32;

/**
 * A Photo Day kid: a head and a name-tagged body whose height shows their value.
 * `highlight` gives a tomato outline. `locked` draws a pool floor tile with a check under them,
 * so being locked in never shows by color alone.
 */
export function KidFigure({
  name,
  height,
  color,
  hair,
  unit,
  highlight = false,
  locked = false,
}: {
  name: string;
  height: number;
  color: string;
  hair: string;
  unit: number;
  highlight?: boolean;
  locked?: boolean;
}) {
  const bodyH = 34 + height * unit;
  return (
    <View style={{ width: KID_W, alignItems: 'center' }}>
      <View style={{ width: 30, height: 30, borderRadius: 15, backgroundColor: '#F7D2B0', borderWidth: 3, borderColor: C.ink, overflow: 'hidden', zIndex: 2 }}>
        <View style={{ height: 9, backgroundColor: hair }} />
        <View style={{ flexDirection: 'row', gap: 6, justifyContent: 'center', marginTop: 3 }}>
          <View style={{ width: 4, height: 5, borderRadius: 2, backgroundColor: C.ink }} />
          <View style={{ width: 4, height: 5, borderRadius: 2, backgroundColor: C.ink }} />
        </View>
      </View>
      <View style={{ width: 36, height: bodyH, marginTop: -3, borderTopLeftRadius: 14, borderTopRightRadius: 14, backgroundColor: color, borderWidth: 3, borderColor: highlight ? C.tomato : C.ink, alignItems: 'center', paddingTop: 6 }}>
        <T v="small">{name}</T>
      </View>
      {locked && (
        <View
          style={{ position: 'absolute', top: kidTotalH(height, unit) + 6, width: 44, height: 18, borderRadius: 6, backgroundColor: C.pool, borderWidth: 2, borderColor: C.ink, alignItems: 'center', justifyContent: 'center' }}
        >
          <Icon name="check" size={14} />
        </View>
      )}
    </View>
  );
}
