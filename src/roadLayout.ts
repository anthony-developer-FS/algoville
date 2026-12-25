// Pure layout for the winding road: no React. Used by the neighborhood maps and the whole-town map.
import { bonusOpen, HOODS, STOPS } from './catalog';
import type { Hood, PlannedStop } from './catalog';

export type RoadItem = { kind: 'stop'; stop: PlannedStop; n: number } | { kind: 'sign'; hood: Hood; locked?: boolean };

export const STOP_ROW = 150;
export const SIGN_ROW = 112;

/** A neighborhood's stops in order, numbered from 1 like its own map. */
export function hoodItems(stops: PlannedStop[]): RoadItem[] {
  return stops.map((stop, i) => ({ kind: 'stop', stop, n: i + 1 }));
}

/**
 * The whole town as one road: a sign at the edge of each neighborhood, then its stops.
 * Bonus Island shows only its locked sign until every main stop is cleared.
 */
export function townItems(isDone: (id: string) => boolean): RoadItem[] {
  const open = bonusOpen(isDone);
  const items: RoadItem[] = [];
  for (const hood of HOODS) {
    const locked = !!hood.bonus && !open;
    items.push({ kind: 'sign', hood, locked });
    if (locked) continue;
    items.push(...hoodItems(STOPS.filter((x) => x.hood === hood.id)));
  }
  return items;
}

export type Placed = { item: RoadItem; top: number; height: number; side: 'right' | 'left' | 'center'; badgeX?: number; badgeY?: number };

/**
 * Stacks the items top to bottom. Stops alternate sides (first on the right, as the old map did);
 * signs sit across the road. `badge` is the stop marker's diameter.
 */
export function layoutRoad(items: RoadItem[], width: number, badge: number): { placed: Placed[]; height: number; path: string } {
  const placed: Placed[] = [];
  let y = 0;
  let stopIndex = 0;
  for (const item of items) {
    if (item.kind === 'sign') {
      placed.push({ item, top: y, height: SIGN_ROW, side: 'center' });
      y += SIGN_ROW;
    } else {
      const right = stopIndex % 2 === 0;
      const badgeX = right ? width - badge / 2 - 6 : badge / 2 + 6;
      placed.push({ item, top: y, height: STOP_ROW, side: right ? 'right' : 'left', badgeX, badgeY: y + STOP_ROW / 2 });
      y += STOP_ROW;
      stopIndex++;
    }
  }
  return { placed, height: y, path: roadPath(placed, width) };
}

/**
 * One SVG path through every stop marker. It enters at the top of the map and, when the map
 * ends on a sign (a locked Bonus Island), runs on to that sign.
 */
export function roadPath(placed: Placed[], width: number): string {
  const marks = placed.filter((p) => p.badgeX !== undefined && p.badgeY !== undefined) as (Placed & { badgeX: number; badgeY: number })[];
  if (marks.length === 0) return '';
  let d = `M ${marks[0].badgeX} 0 L ${marks[0].badgeX} ${marks[0].badgeY}`;
  for (let i = 1; i < marks.length; i++) {
    d += curve(marks[i - 1].badgeX, marks[i - 1].badgeY, marks[i].badgeX, marks[i].badgeY);
  }
  const last = placed[placed.length - 1];
  const tail = marks[marks.length - 1];
  if (last.badgeX === undefined && last.top > tail.badgeY) {
    d += curve(tail.badgeX, tail.badgeY, width / 2, last.top + last.height / 2);
  }
  return d;
}

function curve(px: number, py: number, x: number, y: number): string {
  const k = (y - py) * 0.6;
  return ` C ${px} ${py + k}, ${x} ${y - k}, ${x} ${y}`;
}
