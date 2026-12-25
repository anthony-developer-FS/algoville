import { HOODS, STOPS, stopsIn } from '../catalog';
import { hoodItems, layoutRoad, SIGN_ROW, STOP_ROW, townItems } from '../roadLayout';
import { parseTownView } from '../townView';
jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

const MAIN = STOPS.filter((x) => x.hood !== 'bonus' && x.kind !== 'intro');

describe('townItems', () => {
  it('leads every neighborhood with its sign, then its stops numbered from 1', () => {
    const items = townItems(() => false);
    const signs = items.filter((x) => x.kind === 'sign');
    expect(signs.map((x) => (x.kind === 'sign' ? x.hood.id : ''))).toEqual(HOODS.map((h) => h.id));
    const downtownAt = items.findIndex((x) => x.kind === 'sign' && x.hood.id === 'downtown');
    const first = items[downtownAt + 1];
    expect(first.kind === 'stop' && first.stop.id).toBe(stopsIn('downtown')[0].id);
    expect(first.kind === 'stop' && first.n).toBe(1);
  });

  it('keeps Bonus Island closed, sign only, until every main stop is cleared', () => {
    const closed = townItems(() => false);
    const last = closed[closed.length - 1];
    expect(last.kind === 'sign' && last.hood.id).toBe('bonus');
    expect(last.kind === 'sign' && last.locked).toBe(true);
    expect(closed.some((x) => x.kind === 'stop' && x.stop.hood === 'bonus')).toBe(false);

    const done = new Set(MAIN.map((x) => x.id));
    const open = townItems((id) => done.has(id));
    expect(open.filter((x) => x.kind === 'stop' && x.stop.hood === 'bonus')).toHaveLength(stopsIn('bonus').length);
  });
});

describe('layoutRoad', () => {
  it('matches the neighborhood map: stops alternate sides, starting on the right', () => {
    const items = hoodItems(stopsIn('downtown'));
    const { placed, height, path } = layoutRoad(items, 400, 78);
    expect(height).toBe(items.length * STOP_ROW);
    expect(placed.map((p) => p.side)).toEqual(items.map((_, i) => (i % 2 === 0 ? 'right' : 'left')));
    expect(placed[0].badgeX).toBe(400 - 39 - 6);
    expect(placed[1].badgeX).toBe(39 + 6);
    expect(path.startsWith(`M ${400 - 45} 0 L ${400 - 45} ${STOP_ROW / 2}`)).toBe(true);
  });

  it('stacks signs and stops and runs the road on to a closing sign', () => {
    const items = townItems(() => false);
    const { placed, height, path } = layoutRoad(items, 400, 78);
    const signs = items.filter((x) => x.kind === 'sign').length;
    expect(height).toBe(signs * SIGN_ROW + (items.length - signs) * STOP_ROW);
    placed.forEach((p, i) => i > 0 && expect(p.top).toBe(placed[i - 1].top + placed[i - 1].height));
    const lastSign = placed[placed.length - 1];
    expect(path.endsWith(`200 ${lastSign.top + SIGN_ROW / 2}`)).toBe(true);
  });
});

describe('parseTownView', () => {
  it('accepts only the two views', () => {
    expect(parseTownView('map')).toBe('map');
    expect(parseTownView('list')).toBe('list');
    expect(parseTownView('grid')).toBeNull();
    expect(parseTownView(null)).toBeNull();
  });
});
