import React from 'react';
import { View } from 'react-native';
import Svg, { Polygon, Rect } from 'react-native-svg';
import { C } from '../theme';

/** Yellow and ink caution stripes, the tape band across a construction site. */
export function Tape({ height = 14 }: { height?: number }) {
  const stripes = Array.from({ length: 42 }, (_, k) => k * 24);
  return (
    <View style={{ height, borderBottomWidth: 3, borderColor: C.ink, overflow: 'hidden' }} accessible={false} importantForAccessibility="no-hide-descendants">
      <Svg width="100%" height={height} viewBox={`0 0 720 ${height}`} preserveAspectRatio="xMinYMid slice">
        <Rect x={0} y={0} width={720} height={height} fill={C.marigold} />
        {stripes.map((x) => (
          <Polygon key={x} points={`${x + 12},0 ${x + 24},0 ${x + 12 - height},${height} ${x - height},${height}`} fill={C.ink} />
        ))}
      </Svg>
    </View>
  );
}
