import React, { useEffect, useRef, useState } from 'react';
import { AccessibilityInfo, Animated, StyleSheet, View } from 'react-native';
import { T } from './Ink';
import { C, NATIVE_DRIVER } from '../theme';

export const BADGE = 78;

/** The round marker on the road. The next stop bobs, unless the person asked for less motion. */
export function StopBadge({ x, y, icon, n, next, accent, muted }: { x: number; y: number; icon: string; n: number; next: boolean; accent: string; muted?: boolean }) {
  const bob = useRef(new Animated.Value(0)).current;
  const [reduce, setReduce] = useState(true);
  useEffect(() => {
    let off = false;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((r) => !off && setReduce(!!r));
    return () => {
      off = true;
    };
  }, []);
  useEffect(() => {
    if (!next || reduce) {
      bob.setValue(0);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(bob, { toValue: 1, duration: 600, useNativeDriver: NATIVE_DRIVER }),
        Animated.timing(bob, { toValue: 0, duration: 600, useNativeDriver: NATIVE_DRIVER }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [next, reduce]);
  return (
    <Animated.View
      pointerEvents="none"
      accessible={false}
      importantForAccessibility="no-hide-descendants"
      style={{ position: 'absolute', left: x, top: y, transform: [{ translateY: bob.interpolate({ inputRange: [0, 1], outputRange: [0, -8] }) }] }}
    >
      <View style={[styles.badge, { borderColor: C.ink, backgroundColor: muted ? '#E9E3F0' : next ? C.sun : C.paper }]}>
        <T style={{ fontSize: 34, lineHeight: 42, opacity: muted ? 0.6 : 1 }}>{icon}</T>
      </View>
      <View style={[styles.stopNo, { backgroundColor: muted ? C.shade : accent }]}>
        <T v="small" color={C.paper} style={{ fontSize: 12, lineHeight: 14 }}>
          {n}
        </T>
      </View>
      {next && (
        <View style={styles.nextTag}>
          <T v="small" color={C.paper} style={{ fontSize: 12 }}>
            next stop
          </T>
        </View>
      )}
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  badge: { width: BADGE, height: BADGE, borderRadius: BADGE / 2, borderWidth: 4, alignItems: 'center', justifyContent: 'center' },
  stopNo: { position: 'absolute', right: -4, top: -4, width: 26, height: 26, borderRadius: 13, borderWidth: 3, borderColor: C.ink, alignItems: 'center', justifyContent: 'center' },
  nextTag: { position: 'absolute', top: BADGE + 4, left: -4, right: -4, alignItems: 'center', backgroundColor: C.ink, borderRadius: 8, paddingVertical: 1 },
});
