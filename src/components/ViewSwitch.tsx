import React from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import type { TownView } from '../townView';
import { C } from '../theme';
import { Icon } from './Icon';
import { T } from './Ink';

const OPTIONS: { id: TownView; label: string; icon: 'list' | 'map' }[] = [
  { id: 'list', label: 'List', icon: 'list' },
  { id: 'map', label: 'Map', icon: 'map' },
];

/** Two-way pill that flips the town between the neighborhood list and the road map. */
export function ViewSwitch({ value, onChange }: { value: TownView; onChange: (v: TownView) => void }) {
  return (
    <View style={styles.wrap} accessibilityRole="radiogroup" accessibilityLabel="Show the town as">
      <View style={styles.shadow} />
      <View style={styles.pill}>
        {OPTIONS.map((o) => {
          const on = o.id === value;
          return (
            <Pressable
              key={o.id}
              onPress={() => !on && onChange(o.id)}
              accessibilityRole="radio"
              accessibilityState={{ checked: on, selected: on }}
              accessibilityLabel={`${o.label} view`}
              style={({ focused }: any) => [styles.seg, on && styles.segOn, focused && styles.focus]}
            >
              <Icon name={o.icon} size={18} color={on ? C.paper : C.ink} />
              <T v="bodyBold" color={on ? C.paper : C.ink} style={{ fontSize: 15 }}>
                {o.label}
              </T>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { alignSelf: 'flex-end', marginRight: 4, marginBottom: 4 },
  shadow: { position: 'absolute', top: 4, left: 4, right: -4, bottom: -4, backgroundColor: C.ink, borderRadius: 24 },
  pill: { flexDirection: 'row', backgroundColor: C.paper, borderWidth: 3, borderColor: C.ink, borderRadius: 24, padding: 3, gap: 3 },
  seg: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 14, minHeight: 44, borderRadius: 18 },
  segOn: { backgroundColor: C.ink },
  focus: { outlineColor: C.tomato, outlineWidth: 3, outlineStyle: 'solid', outlineOffset: 2 } as any,
});
