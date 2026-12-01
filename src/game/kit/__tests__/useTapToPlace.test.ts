import { tapToPlaceReducer } from '../useTapToPlace';

describe('tapToPlaceReducer', () => {
  it('places when an item then a slot are tapped', () => {
    const a = tapToPlaceReducer(null, { kind: 'item', id: 'x' });
    expect(a).toEqual({ sel: 'x' });
    expect(tapToPlaceReducer(a.sel, { kind: 'slot', id: 's1' })).toEqual({
      sel: null,
      placed: { item: 'x', slot: 's1' },
    });
  });
  it('deselects when the same item is tapped twice', () => {
    expect(tapToPlaceReducer('x', { kind: 'item', id: 'x' })).toEqual({ sel: null });
  });
  it('ignores a slot when nothing is selected', () => {
    expect(tapToPlaceReducer(null, { kind: 'slot', id: 's1' })).toEqual({ sel: null });
  });
  it('switches selection to a second item', () => {
    expect(tapToPlaceReducer('x', { kind: 'item', id: 'y' })).toEqual({ sel: 'y' });
  });
});
