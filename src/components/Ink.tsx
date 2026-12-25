import React, { ReactNode } from 'react';
import { Pressable, StyleProp, StyleSheet, Text, TextProps, View, ViewStyle } from 'react-native';
import { C, DROP, F, INK_W, S } from '../theme';
import { textOn } from '../contrast';

/** A white panel with a thick ink outline and a hard offset shadow, like a printed sticker. */
export function InkCard({
  children,
  style,
  bg = C.paper,
  radius = 18,
  drop = DROP,
}: {
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  bg?: string;
  radius?: number;
  drop?: number;
}) {
  return (
    <View style={[{ marginRight: drop, marginBottom: drop }, style]}>
      <View
        style={[StyleSheet.absoluteFill, { top: drop, left: drop, right: -drop, bottom: -drop, backgroundColor: C.ink, borderRadius: radius }]}
      />
      <View style={{ flex: 1, backgroundColor: bg, borderWidth: INK_W, borderColor: C.ink, borderRadius: radius, overflow: 'hidden' }}>
        {children}
      </View>
    </View>
  );
}

/** A chunky button that physically presses into its shadow. */
export function InkButton({
  onPress,
  children,
  bg = C.paper,
  radius = 14,
  style,
  innerStyle,
  disabled,
  label,
}: {
  onPress?: () => void;
  children: ReactNode;
  bg?: string;
  radius?: number;
  style?: StyleProp<ViewStyle>;
  innerStyle?: StyleProp<ViewStyle>;
  disabled?: boolean;
  label?: string;
}) {
  const d = 4;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={label}
      style={({ focused }: any) => [{ marginRight: d, marginBottom: d, opacity: disabled ? 0.45 : 1 }, focused && styles.focus, style]}
    >
      {({ pressed }) => (
        <View>
          <View style={[StyleSheet.absoluteFill, { top: d, left: d, right: -d, bottom: -d, backgroundColor: C.ink, borderRadius: radius }]} />
          <View
            style={[
              {
                backgroundColor: bg,
                borderWidth: INK_W,
                borderColor: C.ink,
                borderRadius: radius,
                paddingVertical: 10,
                paddingHorizontal: 16,
                alignItems: 'center',
                justifyContent: 'center',
                flexDirection: 'row',
                gap: 8,
                transform: [{ translateX: pressed ? d : 0 }, { translateY: pressed ? d : 0 }],
              },
              innerStyle,
            ]}
          >
            {children}
          </View>
        </View>
      )}
    </Pressable>
  );
}

type Variant = 'hero' | 'display' | 'title' | 'body' | 'bodyBold' | 'small';
const variants: Record<Variant, any> = {
  hero: { fontFamily: F.display, fontSize: S.hero, lineHeight: S.hero * 1.05, letterSpacing: 0.5 },
  display: { fontFamily: F.display, fontSize: S.xxl, lineHeight: S.xxl * 1.1 },
  title: { fontFamily: F.display, fontSize: S.lg, lineHeight: S.lg * 1.2 },
  body: { fontFamily: F.body, fontSize: S.md, lineHeight: S.md * 1.5 },
  bodyBold: { fontFamily: F.bold, fontSize: S.md, lineHeight: S.md * 1.45 },
  small: { fontFamily: F.bold, fontSize: S.sm, lineHeight: S.sm * 1.35 },
};

export function T({ v = 'body', color = C.ink, style, ...rest }: TextProps & { v?: Variant; color?: string }) {
  return <Text {...rest} style={[variants[v], { color }, style]} />;
}

/** A small rounded tag, e.g. "Stack" or "O(1)". */
/** A pill label. Its text is ink or paper, whichever is readable on `bg` (WCAG AA). */
export function Chip({ children, bg = C.paper, color = textOn(bg) }: { children: ReactNode; bg?: string; color?: string }) {
  return (
    <View style={{ backgroundColor: bg, borderColor: C.ink, borderWidth: 2, borderRadius: 999, paddingHorizontal: 10, paddingVertical: 2, alignSelf: 'flex-start' }}>
      <T v="small" color={color}>
        {children}
      </T>
    </View>
  );
}

const styles = StyleSheet.create({
  focus: { outlineColor: C.tomato, outlineWidth: 3, outlineStyle: 'solid', outlineOffset: 3, borderRadius: 16 } as any,
});
