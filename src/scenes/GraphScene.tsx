import React from 'react';
import { View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { T } from '../components/Ink';
import { Mover } from '../components/Mover';
import { C } from '../theme';
import type { SceneProps, Step } from './types';

type Node = { id: string; icon: string; x: number; y: number };
const NODES: Node[] = [
  { id: 'Home', icon: '🏠', x: 0.09, y: 0.45 },
  { id: 'Park', icon: '🌳', x: 0.3, y: 0.16 },
  { id: 'School', icon: '🏫', x: 0.3, y: 0.74 },
  { id: 'Library', icon: '📚', x: 0.54, y: 0.36 },
  { id: 'Market', icon: '🍎', x: 0.56, y: 0.78 },
  { id: 'Pool', icon: '🏊', x: 0.76, y: 0.12 },
  { id: 'Bakery', icon: '🥐', x: 0.9, y: 0.56 },
];
const EDGES: [string, string][] = [
  ['Home', 'Park'],
  ['Home', 'School'],
  ['Park', 'Library'],
  ['Park', 'Pool'],
  ['School', 'Market'],
  ['Library', 'Market'],
  ['Library', 'Bakery'],
  ['Market', 'Bakery'],
  ['School', 'Library'],
];
const START = 'Home';
const GOAL = 'Bakery';
const RING = [C.tomato, C.sun, C.mint, C.sky];

type S = { dist: Record<string, number>; parent: Record<string, string>; current: string | null; queue: string[]; path: string[] | null };

const nbrs = (id: string) => EDGES.filter((e) => e.includes(id)).map((e) => (e[0] === id ? e[1] : e[0]));

export function buildGraphSteps(): Step<S>[] {
  const dist: Record<string, number> = { [START]: 0 };
  const parent: Record<string, string> = {};
  const queue = [START];
  const snap = (current: string | null, path: string[] | null = null): S => ({ dist: { ...dist }, parent: { ...parent }, current, queue: [...queue], path });
  const steps: Step<S>[] = [
    { caption: 'Find the fewest stops from Home to the Bakery. Breadth-first search explores like ripples on a pond.', state: snap(null), mood: 'think' },
  ];
  while (queue.length) {
    const cur = queue.shift()!;
    const fresh = nbrs(cur).filter((n) => dist[n] === undefined);
    fresh.forEach((n) => {
      dist[n] = dist[cur] + 1;
      parent[n] = cur;
      queue.push(n);
    });
    const list = fresh.length ? `New neighbors join the line: ${fresh.join(', ')}.` : 'No new neighbors here.';
    steps.push({ caption: `Visit ${cur} (${dist[cur]} ${dist[cur] === 1 ? 'stop' : 'stops'} away). ${list}`, state: snap(cur) });
    if (dist[GOAL] !== undefined) break;
  }
  const path = [GOAL];
  while (path[0] !== START) path.unshift(parent[path[0]]);
  steps.push({ caption: `The Bakery is reached on ripple ${dist[GOAL]}! Nothing closer was skipped, so this is the fewest stops.`, state: snap(GOAL), mood: 'wow' });
  steps.push({ caption: `Trace the trail back: ${path.join(', ')}. ${path.length - 1} stops, guaranteed shortest.`, state: snap(null, path), mood: 'happy' });
  return steps;
}

export function GraphScene({ state, w, h }: SceneProps<S>) {
  const mapH = h - 50;
  const P = (n: Node) => ({ x: 30 + n.x * (w - 60), y: 34 + n.y * (mapH - 70) });
  const byId = Object.fromEntries(NODES.map((n) => [n.id, n]));
  const onPath = (a: string, b: string) => {
    if (!state.path) return false;
    const i = state.path.indexOf(a);
    const j = state.path.indexOf(b);
    return i >= 0 && j >= 0 && Math.abs(i - j) === 1;
  };
  const isTree = (a: string, b: string) => state.parent[a] === b || state.parent[b] === a;
  const R = 23;
  return (
    <View style={{ width: w, height: h }}>
      <Svg width={w} height={mapH} style={{ position: 'absolute', left: 0, top: 0 }}>
        {EDGES.map(([a, b]) => {
          const pa = P(byId[a]);
          const pb = P(byId[b]);
          const path = onPath(a, b);
          const tree = isTree(a, b);
          return (
            <React.Fragment key={a + b}>
              <Line x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y} stroke={C.ink} strokeWidth={path ? 13 : 9} strokeLinecap="round" />
              <Line x1={pa.x} y1={pa.y} x2={pb.x} y2={pb.y} stroke={path ? C.tomato : tree ? C.paper : '#E7DFEF'} strokeWidth={path ? 7 : 4} strokeLinecap="round" strokeDasharray={tree || path ? undefined : '6 6'} />
            </React.Fragment>
          );
        })}
      </Svg>
      {NODES.map((n) => {
        const p = P(n);
        const d = state.dist[n.id];
        const seen = d !== undefined;
        const cur = state.current === n.id;
        return (
          <Mover key={n.id} x={p.x - R - 10} y={p.y - R} scale={cur ? 1.18 : 1} from={{ x: p.x - R - 10, y: p.y - R }}>
            <View style={{ width: R * 2 + 20, alignItems: 'center' }}>
              <View style={{ width: R * 2, height: R * 2, borderRadius: R, backgroundColor: seen ? RING[Math.min(d, 3)] : C.paper, borderWidth: cur ? 4 : 3, borderColor: C.ink, alignItems: 'center', justifyContent: 'center' }}>
                <T style={{ fontSize: 20, lineHeight: 26 }}>{n.icon}</T>
                {seen && (
                  <View style={{ position: 'absolute', right: -8, top: -8, width: 20, height: 20, borderRadius: 10, backgroundColor: C.ink, alignItems: 'center', justifyContent: 'center' }}>
                    <T v="small" color={C.paper} style={{ fontSize: 11, lineHeight: 14 }}>
                      {d}
                    </T>
                  </View>
                )}
              </View>
              <T v="small" style={{ fontSize: 12, marginTop: 1 }}>
                {n.id}
              </T>
            </View>
          </Mover>
        );
      })}
      <View style={{ position: 'absolute', left: 8, right: 8, bottom: 8, height: 34, flexDirection: 'row', alignItems: 'center', gap: 6 }}>
        <T v="small">Line:</T>
        {state.queue.length === 0 ? (
          <T v="small" color={C.shade}>
            empty
          </T>
        ) : (
          state.queue.map((q) => (
            <View key={q} style={{ backgroundColor: C.paper, borderWidth: 2, borderColor: C.ink, borderRadius: 8, paddingHorizontal: 6 }}>
              <T v="small" style={{ fontSize: 12 }}>
                {q}
              </T>
            </View>
          ))
        )}
      </View>
    </View>
  );
}
