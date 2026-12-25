import React from 'react';
import { View } from 'react-native';
import { T } from '../../components/Ink';
import { C, F } from '../../theme';
import type { Tiles } from './rules';

/** Splits a grid's items into rows of `width`, row 0 first. */
function rowsOf(items: string[], width = items.length): string[][] {
  const rows: string[][] = [];
  for (let i = 0; i < items.length; i += width) rows.push(items.slice(i, i + width));
  return rows;
}

/** Pieces on a practice board: a pile (top first), a line (front first), a chain of cars (head first), numbered slots, a grid of rows and seats or hotel rooms with bunks. */
export function TileStrip({ tiles }: { tiles: Tiles }) {
  const { items, dir, ends } = tiles;
  const said =
    dir === 'pile'
      ? `A pile, top first: ${items.join(', ')}`
      : dir === 'chain'
        ? `A chain: ${items.join(' hooked to ')}`
        : dir === 'slots'
          ? `Slots: ${items.map((x, i) => `${i}, ${x || 'empty'}`).join('; ')}`
        : dir === 'rooms'
          ? `Rooms: ${items.map((x, i) => `room ${i}, ${x ? x.split(',').join(' then ') : 'empty'}`).join('; ')}`
        : dir === 'grid'
          ? `A grid of ${rowsOf(items, tiles.width).length} rows. ${rowsOf(items, tiles.width).map((r, k) => `Row ${k}: ${r.map((x, i) => `seat ${i}, ${x || 'empty'}`).join('; ')}`).join('. ')}`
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
      {dir === 'rooms' ? (
        <View style={{ flexDirection: 'row', justifyContent: 'center', alignItems: 'flex-end', gap: 4 }}>
          {items.map((x, k) => (
            <View key={k} style={{ alignItems: 'center', gap: 2 }}>
              <View style={{ width: 40, minHeight: 46, paddingVertical: 3, backgroundColor: x ? '#F6E7C8' : C.dim, borderWidth: 2, borderColor: C.ink, borderTopLeftRadius: 16, borderTopRightRadius: 16, borderRadius: 4, alignItems: 'center', justifyContent: 'flex-end', gap: 2 }}>
                {(x ? x.split(',') : []).reverse().map((g, i) => (
                  <View key={i} style={{ width: 28, height: 22, borderRadius: 11, backgroundColor: C.paper, borderWidth: 2, borderColor: C.ink, alignItems: 'center', justifyContent: 'center' }}>
                    <T v="bodyBold" style={{ fontSize: 14, lineHeight: 18 }}>
                      {g}
                    </T>
                  </View>
                ))}
              </View>
              <T v="small" color={C.shade} style={{ fontFamily: F.mono }}>
                {k}
              </T>
            </View>
          ))}
        </View>
      ) : dir === 'grid' ? (
        <View style={{ gap: 3 }}>
          {rowsOf(items, tiles.width).map((r, k) => (
            <View key={k} style={{ flexDirection: 'row', alignItems: 'center', gap: 3 }}>
              <T v="small" color={C.shade} style={{ fontFamily: F.mono, width: 44, textAlign: 'right', marginRight: 2 }}>
                row {k}
              </T>
              {r.map((x, i) => (
                <View key={i} style={{ backgroundColor: x ? C.paper : C.dim, borderWidth: 2, borderColor: C.ink, borderRadius: 8, width: 36, height: 34, alignItems: 'center', justifyContent: 'center' }}>
                  <T v="bodyBold" style={{ fontSize: 18, lineHeight: 24 }}>
                    {x || ' '}
                  </T>
                </View>
              ))}
            </View>
          ))}
          <View style={{ flexDirection: 'row', gap: 3 }}>
            <View style={{ width: 46 }} />
            {(rowsOf(items, tiles.width)[0] ?? []).map((_, i) => (
              <T key={i} v="small" color={C.shade} style={{ fontFamily: F.mono, width: 36, textAlign: 'center' }}>
                {i}
              </T>
            ))}
          </View>
        </View>
      ) : dir === 'slots' ? (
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
