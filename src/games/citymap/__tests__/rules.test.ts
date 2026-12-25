import { makeRng } from '../../../game/rng';
import { cityRules, distances, near, trail, type CityState } from '../rules';

const SIZE = 6;

function playHints(s: CityState) {
  let moves = 0;
  while (!s.finished) {
    const v = cityRules.play(s, cityRules.hint(s));
    expect(v.ok).toBe(true);
    if (!v.ok) throw new Error(v.why);
    s = v.state;
    moves++;
    expect(moves).toBeLessThan(40);
  }
  return s;
}

const crosses = (s: CityState, [a, b]: [number, number], [c, d]: [number, number]) => {
  if (a === c || a === d || b === c || b === d) return false;
  const P = s.nodes;
  const o = (p: number, q: number, r: number) => Math.sign((P[q].x - P[p].x) * (P[r].y - P[p].y) - (P[q].y - P[p].y) * (P[r].x - P[p].x));
  return o(a, b, c) !== o(a, b, d) && o(c, d, a) !== o(c, d, b);
};

test('new rounds: connected towns, 3+ ripples deep, a shortcut road, no crossing roads, distinct names', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const s = cityRules.newRound(makeRng(seed), SIZE);
    expect(s.nodes).toHaveLength(SIZE + 1);
    expect(s.nodes[0].name).toBe('Home');
    expect(new Set(s.nodes.map((n) => n.name)).size).toBe(SIZE + 1);
    expect(s.dist).toEqual(distances(s.nodes.length, s.roads));
    expect(s.dist.every(Number.isFinite)).toBe(true);
    expect(Math.max(...s.dist)).toBeGreaterThanOrEqual(3);
    expect(s.roads.length).toBeGreaterThan(SIZE); // a tree has SIZE roads; the rest are shortcuts
    for (let a = 0; a < s.roads.length; a++) for (let b = a + 1; b < s.roads.length; b++) expect(crosses(s, s.roads[a], s.roads[b])).toBe(false);
    expect(s.dist[s.goal]).toBe(Math.max(...s.dist));
  }
});

test('playing the hints clears every round, ripple by ripple, and the trail is a shortest route', () => {
  for (let seed = 1; seed <= 200; seed++) {
    const end = playHints(cityRules.newRound(makeRng(seed), SIZE));
    expect(end.order).toHaveLength(SIZE + 1);
    // The line is in ripple order: BFS never takes a farther place before a closer one.
    const ds = end.order.map((i) => end.dist[i]);
    expect([...ds].sort((a, b) => a - b)).toEqual(ds);
    const path = trail(end);
    expect(path[0]).toBe(0);
    expect(path).toHaveLength(end.dist[end.goal] + 1);
    for (let k = 1; k < path.length; k++) expect(near(end.roads, path[k - 1])).toContain(path[k]);
  }
});

test('mistakes: a place two ripples out, an already reached place, Home, and rippling out too early', () => {
  for (let seed = 1; seed <= 100; seed++) {
    const s = cityRules.newRound(makeRng(seed), SIZE);
    const far = s.dist.findIndex((d) => d >= 2);
    const v1 = cityRules.play(s, { kind: 'tap', i: far });
    expect(v1.ok).toBe(false);
    if (!v1.ok) expect(v1.why).toMatch(/more than one ripple away/);

    const home = cityRules.play(s, { kind: 'tap', i: 0 });
    expect(home.ok).toBe(false);

    const early = cityRules.play(s, { kind: 'done' });
    expect(early.ok).toBe(false);
    if (!early.ok) expect(early.why).toMatch(/Not yet/);

    // Tap all of ripple 1 but one, then ripple out: still a miss.
    const ring1 = s.dist.map((d, i) => (d === 1 ? i : -1)).filter((i) => i > 0);
    let t = s;
    for (const i of ring1.slice(1)) {
      const v = cityRules.play(t, { kind: 'tap', i });
      if (!v.ok) throw new Error(v.why);
      t = v.state;
    }
    expect(cityRules.play(t, { kind: 'done' }).ok).toBe(false);

    // Finish ripple 1, then tapping a ripple 1 place again is a revisit.
    const v = cityRules.play(t, { kind: 'tap', i: ring1[0] });
    if (!v.ok) throw new Error(v.why);
    const out = cityRules.play(v.state, { kind: 'done' });
    if (!out.ok) throw new Error(out.why);
    const again = cityRules.play(out.state, { kind: 'tap', i: ring1[0] });
    expect(again.ok).toBe(false);
    if (!again.ok) expect(again.why).toMatch(/already reached in ripple 1/);
  }
});

test('tapping a place twice in the same ripple changes nothing', () => {
  const s = cityRules.newRound(makeRng(7), SIZE);
  const i = s.dist.findIndex((d) => d === 1);
  const a = cityRules.play(s, { kind: 'tap', i });
  if (!a.ok) throw new Error(a.why);
  const b = cityRules.play(a.state, { kind: 'tap', i });
  expect(b.ok).toBe(true);
  if (b.ok) expect(b.state).toBe(a.state);
});

test('instructions name the places at the front of the line', () => {
  const s = cityRules.newRound(makeRng(3), SIZE);
  expect(cityRules.instruction(s)).toMatch(/one road from Home/);
  let t = s;
  while (t.ring === 0) {
    const v = cityRules.play(t, cityRules.hint(t));
    if (!v.ok) throw new Error(v.why);
    t = v.state;
  }
  const ring1 = t.order.filter((i) => t.dist[i] === 1).map((i) => t.nodes[i].name);
  for (const n of ring1) expect(cityRules.instruction(t)).toContain(n);
});
