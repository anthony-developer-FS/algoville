import { useCallback, useRef, useState } from 'react';

export type Tap = { kind: 'item' | 'slot'; id: string };
export type TapResult = { sel: string | null; placed?: { item: string; slot: string } };

/** Pure tap-to-place logic: tap an item to pick it up, then a slot to put it down. */
export function tapToPlaceReducer(sel: string | null, tap: Tap): TapResult {
  if (tap.kind === 'item') return { sel: sel === tap.id ? null : tap.id };
  if (sel === null) return { sel: null };
  return { sel: null, placed: { item: sel, slot: tap.id } };
}

export function useTapToPlace(onPlace: (item: string, slot: string) => void) {
  const selRef = useRef<string | null>(null);
  const [selected, setSelected] = useState<string | null>(null);
  const tap = useCallback(
    (t: Tap) => {
      const r = tapToPlaceReducer(selRef.current, t);
      selRef.current = r.sel;
      setSelected(r.sel);
      if (r.placed) onPlace(r.placed.item, r.placed.slot);
    },
    [onPlace],
  );
  const tapItem = useCallback((id: string) => tap({ kind: 'item', id }), [tap]);
  const tapSlot = useCallback((id: string) => tap({ kind: 'slot', id }), [tap]);
  /** Drops whatever is picked up. Call it when a new round starts, so a pick never carries over. */
  const reset = useCallback(() => {
    selRef.current = null;
    setSelected(null);
  }, []);
  return { selected, tapItem, tapSlot, reset };
}
