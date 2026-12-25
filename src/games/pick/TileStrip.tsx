import React from 'react';
import { View } from 'react-native';
import { T } from '../../components/Ink';
import { C, F } from '../../theme';
import type { Tiles } from './rules';

/** Pieces on a practice board: a pile (top first), a line (front first), a chain of cars (head first) or numbered slots. */
export function TileStrip({ tiles }: { tiles: Tiles }) {
  const { items, dir, ends } = tiles;
  const said =
    dir === 'pile'
      ? `A pile, top first: ${items.join(', ')}`
      : dir === 'chain'
        ? `A chain: ${items.join(' hooked to ')}`
        : dir === 'slots'
          ? `Slots: ${items.map((x, i) => `${i}, ${x || 'empty'}`).join('; ')}`
        : `A line${ends ? `, ${ends[0]} first` : ''}: ${items.join(', ')}`;
  const short = items.every((x) => x.length <= 2);
  const tile = (x: string, k: number) => (
    <View key={k} style={{ backgroundColor: C.paper, borderWidth: 2, borderColor: C.ink, borderRadius: 10, paddingHorizontal: short ? 12 : 8, paddingVertical: dir === 'pile' ? 2 : 6, minWidth: dir === 'pile' ? 120 : short ? 44 : 0, alignItems: 'center' }}>
      <T v="bodyBold" style={short ? { fontSize: 24, lineHeight: 30 } : { fontSize: 15, lineHeight: 20 }}>
        {x}
      </T>
    </View>
  );
  const end = (x?: string) =>
    x ? (
      <T v="small" color={C.shade}>
        {x}
      </T>
    ) : null;

  return (
    <View accessible accessibilityLabel={said} style={{ alignItems: 'center', gap: 4 }}>
      {dir === 'slots' ? (
        <View style={{ flexDirection: 'row', justifyContent: 'center', gap: 3 }}>
          {items.map((x, k) => (
            <View key={k} style={{ alignItems: 'center', gap: 2 }}>
              <View style={{ backgroundColor: x ? C.paper : C.dim, borderWidth: 2, borderColor: C.ink, borderRadius: 10, minWidth: short ? 40 : 28, paddingHorizontal: 3, paddingVertical: 6, alignItems: 'center' }}>
                <T v="bodyBold" style={short ? { fontSize: 22, lineHeight: 28 } : { fontSize: 12, lineHeight: 18 }}>
                  {x || ' '}
                </T>
              </View>
              <T v="small" color={C.shade} style={{ fontFamily: F.mono }}>
                {k}
              </T>
            </View>
          ))}
        </View>
      ) : dir === 'pile' ? (
        <>
          {end(ends?.[0] ?? 'top')}
          <View style={{ gap: 3, alignItems: 'center' }}>{items.map(tile)}</View>
        </>
      ) : (
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'center', gap: 4 }}>
          {end(ends?.[0])}
          {items.map((x, k) => (
            <React.Fragment key={k}>
              {k > 0 && dir === 'chain' ? (
                <T v="bodyBold" color={C.ink}>
                  →
                </T>
              ) : null}
              {tile(x, k)}
            </React.Fragment>
          ))}
          {end(ends?.[1])}
        </View>
      )}
    </View>
  );
}
