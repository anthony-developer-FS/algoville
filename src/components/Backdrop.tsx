import React from 'react';
import { StyleSheet, View } from 'react-native';
import Svg, { Circle, Defs, G, Path, Pattern, Polygon, Rect } from 'react-native-svg';
import { C } from '../theme';

/**
 * Layered town sky: marigold base, sunburst rays, halftone print dots, and ink-lined hills.
 * Rendered once behind every screen.
 */
export function Backdrop() {
  const rays = Array.from({ length: 14 }, (_, i) => {
    const a0 = (i / 14) * Math.PI * 2;
    const a1 = a0 + Math.PI / 28;
    const R = 2400;
    const cx = 160;
    const cy = 120;
    return `${cx},${cy} ${cx + Math.cos(a0) * R},${cy + Math.sin(a0) * R} ${cx + Math.cos(a1) * R},${cy + Math.sin(a1) * R}`;
  });
  return (
    <View style={StyleSheet.absoluteFill} pointerEvents="none">
      <Svg width="100%" height="100%" viewBox="0 0 1000 1600" preserveAspectRatio="xMidYMax slice">
        <Defs>
          <Pattern id="dots" x={0} y={0} width={18} height={18} patternUnits="userSpaceOnUse">
            <Circle cx={4} cy={4} r={2.2} fill={C.marigoldDeep} />
            <Circle cx={13} cy={13} r={2.2} fill={C.marigoldDeep} />
          </Pattern>
        </Defs>
        <Rect x={0} y={0} width={1000} height={1600} fill={C.marigold} />
        <G opacity={0.55}>
          {rays.map((p, i) => (
            <Polygon key={i} points={p} fill={C.sun} />
          ))}
        </G>
        <Circle cx={160} cy={120} r={90} fill={C.sun} stroke={C.ink} strokeWidth={6} opacity={0.9} />
        <Rect x={0} y={700} width={1000} height={900} fill="url(#dots)" opacity={0.45} />
        {/* far hills */}
        <Path d="M0 1330 C 180 1220, 330 1240, 480 1310 C 640 1380, 800 1230, 1000 1270 L 1000 1600 L 0 1600 Z" fill={C.mint} stroke={C.ink} strokeWidth={6} />
        {/* near hills */}
        <Path d="M0 1450 C 220 1380, 400 1420, 560 1470 C 720 1520, 860 1420, 1000 1430 L 1000 1600 L 0 1600 Z" fill={C.pool} stroke={C.ink} strokeWidth={6} />
        {/* tiny skyline */}
        <G stroke={C.ink} strokeWidth={6} fill={C.paper}>
          <Rect x={640} y={1230} width={60} height={110} />
          <Rect x={710} y={1190} width={46} height={150} fill={C.blush} />
          <Rect x={766} y={1250} width={70} height={90} fill={C.sky} />
          <Polygon points="636,1230 670,1195 704,1230" fill={C.tomato} />
        </G>
      </Svg>
    </View>
  );
}
