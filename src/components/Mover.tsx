import React, { ReactNode, useEffect, useRef } from 'react';
import { Animated, StyleProp, ViewStyle } from 'react-native';
import { NATIVE_DRIVER } from '../theme';

/**
 * An absolutely positioned actor that springs to wherever the current step says it should be.
 * Scenes just declare positions per step; Mover makes the cartoon motion between them.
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

  useEffect(() => {
    Animated.parallel([
      Animated.spring(pos, { toValue: { x, y }, useNativeDriver: NATIVE_DRIVER, friction: bouncy ? 5 : 7, tension: 70 }),
      Animated.spring(sc, { toValue: scale, useNativeDriver: NATIVE_DRIVER, friction: 5, tension: 90 }),
      Animated.timing(op, { toValue: opacity, duration: 260, useNativeDriver: NATIVE_DRIVER }),
      Animated.spring(rot, { toValue: rotate, useNativeDriver: NATIVE_DRIVER, friction: 6 }),
    ]).start();
  }, [x, y, scale, opacity, rotate]);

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
