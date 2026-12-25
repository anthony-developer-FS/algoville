import React, { ReactNode, useEffect, useRef } from 'react';
import { Animated, Easing, StyleProp, ViewStyle } from 'react-native';
import { NATIVE_DRIVER } from '../theme';
import { MOVE_MS, usePace } from './Player';

/**
 * An absolutely positioned actor that springs to wherever the current step says it should be.
 * Scenes just declare positions per step; Mover makes the cartoon motion between them.
 * Travel is timed (not a free spring) so it is slow enough to follow and scales with the player's pace.
 */
export function Mover({
  x,
  y,
  scale = 1,
  opacity = 1,
  rotate = 0,
  from,
  children,
  style,
  bouncy = false,
}: {
  x: number;
  y: number;
  scale?: number;
  opacity?: number;
  rotate?: number;
  from?: { x: number; y: number };
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  bouncy?: boolean;
}) {
  const start = from ?? { x, y: y - 36 };
  const pos = useRef(new Animated.ValueXY(start)).current;
  const sc = useRef(new Animated.Value(scale * 0.6)).current;
  const op = useRef(new Animated.Value(0)).current;
  const rot = useRef(new Animated.Value(rotate)).current;

  const pace = usePace();
  useEffect(() => {
    const d = MOVE_MS / pace;
    // ease out with a small cartoon overshoot; bouncy actors overshoot more
    const glide = Easing.out(Easing.back(bouncy ? 1.6 : 1.1));
    Animated.parallel([
      Animated.timing(pos, { toValue: { x, y }, duration: d, easing: glide, useNativeDriver: NATIVE_DRIVER }),
      Animated.timing(sc, { toValue: scale, duration: d * 0.8, easing: Easing.out(Easing.back(1.8)), useNativeDriver: NATIVE_DRIVER }),
      Animated.timing(op, { toValue: opacity, duration: d * 0.5, useNativeDriver: NATIVE_DRIVER }),
      Animated.timing(rot, { toValue: rotate, duration: d, easing: glide, useNativeDriver: NATIVE_DRIVER }),
    ]).start();
  }, [x, y, scale, opacity, rotate, pace]);

  const spin = rot.interpolate({ inputRange: [-360, 360], outputRange: ['-360deg', '360deg'] });
  return (
    <Animated.View
      pointerEvents="none"
      style={[
        { position: 'absolute', left: 0, top: 0, opacity: op, transform: [{ translateX: pos.x }, { translateY: pos.y }, { scale: sc }, { rotate: spin }] },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
}
