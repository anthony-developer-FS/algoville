import React, { useEffect, useRef, useState } from 'react';
import { Animated, Pressable, StyleSheet, View } from 'react-native';
import { BIG_O_LABEL, Growth, raceBars } from '../bigO';
import { useReducedMotion } from '../game/kit/useReducedMotion';
import { C } from '../theme';
import { textOn } from '../contrast';
import { Chip, InkCard, T } from './Ink';

export type SpeedCase = { growth: Growth; plain: string };
export type SpeedInfo = {
  best: SpeedCase;
  average: SpeedCase;
  worst: SpeedCase;
  space: string;
  stable?: boolean;
  example: string;
  race: { label: string; growth: Growth }[];
};

const RACE_NS = [10, 100, 1000, 1_000_000];

/** Thousands separators without toLocaleString, which differs on Android Hermes. */
export function formatCount(n: number): string {
  return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}

const CASES: ['best' | 'average' | 'worst', string][] = [
  ['best', 'Best'],
  ['average', 'Average'],
  ['worst', 'Worst'],
];

function Bar({ fraction, color, reduce }: { fraction: number; color: string; reduce: boolean }) {
  const v = useRef(new Animated.Value(fraction)).current;
  useEffect(() => {
    if (reduce) {
      v.setValue(fraction);
      return;
    }
    Animated.timing(v, { toValue: fraction, duration: 450, useNativeDriver: false }).start();
  }, [fraction, reduce]);
  return (
    <View style={styles.track}>
      <Animated.View
        style={[styles.bar, { backgroundColor: color, width: v.interpolate({ inputRange: [0, 1], outputRange: ['0%', '100%'] }) }]}
      />
    </View>
  );
}

export function SpeedPanel({ speed }: { speed: SpeedInfo }) {
  const [n, setN] = useState(10);
  const [narrow, setNarrow] = useState(false);
  const reduce = useReducedMotion();
  const bars = raceBars(
    speed.race.map((r) => r.growth),
    n,
  );
  const slowest = Math.max(...bars.map((b) => b.steps));

  return (
    <InkCard style={{ marginTop: 22 }}>
      <View style={{ padding: 16, gap: 12 }} onLayout={(e) => setNarrow(e.nativeEvent.layout.width < 330)}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
          <T v="title" accessibilityRole="header">
            How fast is it?
          </T>
          <Chip bg={C.sun}>Big O</Chip>
        </View>

        {CASES.map(([k, label]) => {
          const c = speed[k];
          const chip = (
            <View style={[styles.bigO, { backgroundColor: k === 'best' ? C.pool : C.tomato }]} accessibilityLabel={BIG_O_LABEL[c.growth]}>
              <T v="small" color={textOn(k === 'best' ? C.pool : C.tomato)} style={{ textAlign: 'center' }}>
                {BIG_O_LABEL[c.growth]}
              </T>
            </View>
          );
          return narrow ? (
            <View key={k} style={{ gap: 4 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                <T v="bodyBold" style={{ width: 78 }}>
                  {label}
                </T>
                {chip}
              </View>
              <T v="body" style={styles.plain}>
                {c.plain}
              </T>
            </View>
          ) : (
            <View key={k} style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 8 }}>
              <T v="bodyBold" style={{ width: 78 }}>
                {label}
              </T>
              <View style={{ width: 88 }}>{chip}</View>
              <T v="body" style={[styles.plain, { flex: 1 }]}>
                {c.plain}
              </T>
            </View>
          );
        })}

        <View style={{ borderTopWidth: 2, borderStyle: 'dashed', borderColor: C.dim, paddingTop: 10, gap: 2 }}>
          <T v="body">{speed.space}</T>
          {speed.stable && (
            <T v="body">
              <T v="bodyBold">Stable: </T>
              yes, equal heights keep their order.
            </T>
          )}
        </View>

        <View style={{ backgroundColor: '#FFF1C2', borderWidth: 2, borderColor: C.ink, borderRadius: 12, padding: 10 }}>
          <T v="body">{speed.example}</T>
        </View>

        <View style={{ gap: 8 }}>
          <T v="bodyBold">Race: how many steps for n items?</T>
          <View accessibilityRole="radiogroup" style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
            {RACE_NS.map((v) => {
              const on = v === n;
              return (
                <Pressable
                  key={v}
                  onPress={() => setN(v)}
                  accessibilityRole="radio"
                  accessibilityLabel={`n equals ${formatCount(v)}`}
                  accessibilityState={{ selected: on, checked: on }}
                  aria-checked={on}
                  style={[styles.nChip, on && { backgroundColor: C.ink, borderWidth: 4 }]}
                >
                  <T v="bodyBold" color={on ? C.paper : C.ink}>
                    {on ? '✓ ' : ''}
                    {formatCount(v)}
                  </T>
                </Pressable>
              );
            })}
          </View>

          <View style={{ gap: 6 }} accessibilityLiveRegion="polite">
            {bars.map((b, i) => (
              <View
                key={speed.race[i].label}
                style={{ gap: 4 }}
                accessible
                accessibilityLabel={`${speed.race[i].label}, ${BIG_O_LABEL[b.growth]}, ${formatCount(b.steps)} steps`}
              >
                <T v="small">
                  {speed.race[i].label} · {BIG_O_LABEL[b.growth]}
                </T>
                <Bar fraction={b.fraction} color={b.steps === slowest && bars.length > 1 && b.steps > Math.min(...bars.map((x) => x.steps)) ? C.tomato : C.pool} reduce={reduce} />
                <T v="small" style={{ textAlign: 'right' }}>
                  {formatCount(b.steps)} steps
                </T>
              </View>
            ))}
          </View>
        </View>
      </View>
    </InkCard>
  );
}

const styles = StyleSheet.create({
  bigO: { borderWidth: 2, borderColor: C.ink, borderRadius: 999, paddingHorizontal: 8, paddingVertical: 2, alignSelf: 'flex-start', minWidth: 76 },
  plain: { lineHeight: 21 },
  nChip: { minHeight: 44, minWidth: 44, paddingHorizontal: 12, alignItems: 'center', justifyContent: 'center', flexDirection: 'row', backgroundColor: C.paper, borderWidth: 2, borderColor: C.ink, borderRadius: 999 },
  track: { height: 22, borderWidth: 2, borderColor: C.ink, borderRadius: 8, backgroundColor: C.paper, overflow: 'hidden' },
  bar: { height: '100%', minWidth: 8 },
});
