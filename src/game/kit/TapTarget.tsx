import React, { ReactNode, useEffect, useRef } from 'react';
import { Animated, Pressable, StyleProp, View, ViewStyle } from 'react-native';
import { Icon } from '../../components/Icon';
import { C, INK_W, NATIVE_DRIVER } from '../../theme';
import { useReducedMotion } from './useReducedMotion';

export type TapState = 'idle' | 'selected' | 'hinted' | 'disabled';

/** A tappable piece of a board (min 44x44). State shows by outline and badge, never color alone. */
export function TapTarget({
  onPress,
  label,
  state = 'idle',
  children,
  style,
}: {
  onPress(): void;
  label: string;
  state?: TapState;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const reduce = useReducedMotion();
  const pulse = useRef(new Animated.Value(1)).current;
  useEffect(() => {
    if (state !== 'hinted' || reduce) {
      pulse.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.25, duration: 600, useNativeDriver: NATIVE_DRIVER }),
        Animated.timing(pulse, { toValue: 1, duration: 600, useNativeDriver: NATIVE_DRIVER }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [state, reduce, pulse]);

  const disabled = state === 'disabled';
  const ring =
    state === 'selected'
      ? { borderColor: C.tomato, borderStyle: 'solid' as const }
      : state === 'hinted'
        ? { borderColor: C.pool, borderStyle: 'dashed' as const }
        : { borderColor: 'transparent', borderStyle: 'solid' as const };
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={state === 'hinted' ? `${label} (hint)` : label}
      accessibilityState={{ disabled, selected: state === 'selected' }}
      style={[{ minWidth: 44, minHeight: 44, opacity: disabled ? 0.4 : 1, alignItems: 'center', justifyContent: 'center' }, style]}
    >
      <View style={[{ borderWidth: INK_W, borderRadius: 14, padding: 2, minWidth: 44, minHeight: 44, alignItems: 'center', justifyContent: 'center' }, ring]}>
        {children}
      </View>
      {state === 'selected' && (
        <View style={badge(C.tomato)}>
          <Icon name="check" size={12} />
        </View>
      )}
      {state === 'hinted' && (
        <Animated.View style={[badge(C.pool), { transform: [{ scale: pulse }] }]}>
          <Icon name="eye" size={14} color={C.paper} />
        </Animated.View>
      )}
    </Pressable>
  );
}

const badge = (bg: string): ViewStyle => ({
  position: 'absolute',
  top: -6,
  right: -6,
  width: 22,
  height: 22,
  borderRadius: 11,
  backgroundColor: bg,
  borderWidth: 2,
  borderColor: C.ink,
  alignItems: 'center',
  justifyContent: 'center',
});
