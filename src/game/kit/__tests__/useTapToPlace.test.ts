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

describe('useTapToPlace', () => {
  // Imported here so the pure reducer tests above stay free of React.
  const { act, renderHook } = require('@testing-library/react-native');
  const { useTapToPlace } = require('../useTapToPlace');

  it('places an item and reset() drops a pick', async () => {
    const onPlace = jest.fn();
    const { result } = await renderHook(() => useTapToPlace(onPlace));
    await act(async () => result.current.tapItem('card'));
    expect(result.current.selected).toBe('card');
    await act(async () => result.current.reset());
    expect(result.current.selected).toBeNull();
    // After a reset, a slot tap places nothing.
    await act(async () => result.current.tapSlot('lane'));
    expect(onPlace).not.toHaveBeenCalled();
    await act(async () => result.current.tapItem('card'));
    await act(async () => result.current.tapSlot('lane'));
    expect(onPlace).toHaveBeenCalledWith('card', 'lane');
  });
});
