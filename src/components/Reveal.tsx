import React, { ReactNode, useEffect, useRef } from 'react';
import { AccessibilityInfo, Animated, StyleProp, ViewStyle } from 'react-native';
import { NATIVE_DRIVER } from '../theme';

/** Pops a block in after `delay` ms. Used for the one orchestrated, staggered entrance per screen. */
export function Reveal({ delay = 0, children, style }: { delay?: number; children: ReactNode; style?: StyleProp<ViewStyle> }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    let cancelled = false;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((reduce) => {
        if (cancelled) return;
        if (reduce) v.setValue(1);
        else Animated.spring(v, { toValue: 1, delay, friction: 6, tension: 60, useNativeDriver: NATIVE_DRIVER }).start();
      });
    return () => {
      cancelled = true;
    };
  }, []);
  return (
    <Animated.View
      style={[
        {
          opacity: v.interpolate({ inputRange: [0, 0.4, 1], outputRange: [0, 1, 1] }),
          transform: [
            { translateY: v.interpolate({ inputRange: [0, 1], outputRange: [28, 0] }) },
            { rotate: v.interpolate({ inputRange: [0, 1], outputRange: ['-2deg', '0deg'] }) },
            { scale: v.interpolate({ inputRange: [0, 1], outputRange: [0.92, 1] }) },
          ],
        },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
}
