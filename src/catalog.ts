import { C } from './theme';

export type HoodId = 'racetrack' | 'downtown' | 'sorting' | 'station' | 'trees' | 'graphs' | 'puzzle' | 'bonus';
export type Hood = { id: HoodId; name: string; blurb: string; color: string; bonus?: boolean };
export type PlannedStop = {
  id: string;
  hood: HoodId;
  place: string;
  topic: string;
  icon: string;
  kind: 'ds' | 'algo' | 'intro';
};

export const HOODS: Hood[] = [
  { id: 'racetrack', name: 'Big O Racetrack', blurb: 'See why some ideas finish the race faster.', color: C.tomato },
  { id: 'downtown', name: 'Downtown', blurb: 'Lists, slots and finding things fast.', color: '#7A5C00' },
  { id: 'sorting', name: 'Sorting Street', blurb: 'Put everything in order, one trick at a time.', color: '#E0457B' },
  { id: 'station', name: 'Station Square', blurb: 'Chains, piles and lines of things.', color: '#3B7DD8' },
  { id: 'trees', name: 'Tree District', blurb: 'Branches, ladders and rooms that split in two.', color: '#2F8F3A' },
  { id: 'graphs', name: 'Graph Hills', blurb: 'Roads that connect everyone to everyone.', color: C.pool },
  { id: 'puzzle', name: 'Puzzle Park', blurb: 'Clever ways to solve big puzzles.', color: '#8A4FD0' },
  { id: 'bonus', name: 'Bonus Island', blurb: 'Extra tricks for town heroes.', color: C.shade, bonus: true },
];

const s = (
  id: string,
  hood: HoodId,
  place: string,
  topic: string,
  icon: string,
  kind: PlannedStop['kind'],
): PlannedStop => ({ id, hood, place, topic, icon, kind });

export const STOPS: PlannedStop[] = [
  s('racetrack', 'racetrack', 'Big O Racetrack', 'Big O', '🏁', 'intro'),
  s('egg-market', 'downtown', 'Egg Market', 'Array', '🥚', 'ds'),
  s('bus-depot', 'downtown', 'Bus Depot', 'Dynamic array', '🚌', 'ds'),
  s('theater', 'downtown', 'Theater', '2D grid', '🎭', 'ds'),
  s('mail-street', 'downtown', 'Mail Street', 'Linear search', '📬', 'algo'),
  s('binary', 'downtown', 'Locker Hall', 'Binary search', '🔍', 'algo'),
  s('hash-hotel', 'downtown', 'Hash Hotel', 'Hash table', '🏨', 'ds'),
  s('sort', 'sorting', 'Photo Day', 'Bubble sort', '📸', 'algo'),
  s('fruit-stand', 'sorting', 'Fruit Stand', 'Selection sort', '🍎', 'algo'),
  s('card-table', 'sorting', 'Card Table', 'Insertion sort', '🃏', 'algo'),
  s('clock-tower', 'sorting', 'Clock Tower', 'Recursion', '🕰️', 'algo'),
  s('mail-room', 'sorting', 'Mail Room', 'Merge sort', '📮', 'algo'),
  s('gym-class', 'sorting', 'Gym Class', 'Quicksort', '🏀', 'algo'),
  s('linked', 'station', 'Train Yard', 'Linked list', '🚂', 'ds'),
  s('metro-line', 'station', 'Metro Line', 'Doubly linked list', '🚇', 'ds'),
  s('stack', 'station', 'Pancake Diner', 'Stack', '🥞', 'ds'),
  s('queue', 'station', 'Corner Café', 'Queue', '☕', 'ds'),
  s('sushi-bar', 'station', 'Sushi Bar', 'Circular queue', '🍣', 'ds'),
  s('ferry-dock', 'station', 'Ferry Dock', 'Deque', '⛴️', 'ds'),
  s('tree-house', 'trees', 'Tree House', 'Binary tree', '🌳', 'ds'),
  s('tree-tours', 'trees', 'Tree House Tours', 'Tree traversals', '🧭', 'algo'),
  s('library', 'trees', 'Library', 'Binary search tree', '📚', 'ds'),
  s('heap-harbor', 'trees', 'Heap Harbor', 'Heap', '⚓', 'ds'),
  s('word-garden', 'trees', 'Word Garden', 'Trie', '🌱', 'ds'),
  s('roads-office', 'graphs', 'Roads Office', 'Graph', '🗺️', 'ds'),
  s('graph', 'graphs', 'City Map', 'BFS', '📍', 'algo'),
  s('hedge-maze', 'graphs', 'Hedge Maze', 'DFS', '🧵', 'algo'),
  s('bus-routes', 'graphs', 'Bus Routes', 'Dijkstra', '🎟️', 'algo'),
  s('road-crew', 'graphs', 'Road Crew', 'Minimum spanning tree', '🚧', 'algo'),
  s('frog-stairs', 'puzzle', 'Frog Stairs', 'Dynamic programming', '🐸', 'algo'),
  s('scarecrow-field', 'puzzle', 'Scarecrow Field', 'Backtracking', '🌾', 'algo'),
  s('club-door', 'bonus', 'Club Door', 'Set', '🚪', 'ds'),
  s('seesaw-park', 'bonus', 'Seesaw Park', 'AVL tree', '🛝', 'ds'),
  s('friendship-clubs', 'bonus', 'Friendship Clubs', 'Union-find', '🤝', 'ds'),
  s('parade-window', 'bonus', 'Parade Window', 'Sliding window', '🎺', 'algo'),
];

export function stopsIn(hood: HoodId): PlannedStop[] {
  return STOPS.filter((x) => x.hood === hood);
}

// The catalog stays pure: it never imports the lessons (and with them every scene and game).
// Callers pass the ids of the stops that are built, `BUILT_IDS` from `lessons.ts`.
export type BuiltIds = ReadonlySet<string>;

export function isBuilt(id: string, built: BuiltIds): boolean {
  return built.has(id);
}

export function nextSuggested(isDone: (id: string) => boolean, built: BuiltIds): PlannedStop | null {
  return STOPS.find((x) => x.hood !== 'bonus' && built.has(x.id) && !isDone(x.id)) ?? null;
}

export function bonusOpen(isDone: (id: string) => boolean): boolean {
  return STOPS.filter((x) => x.hood !== 'bonus' && x.kind !== 'intro').every((x) => isDone(x.id));
}
