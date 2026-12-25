import { makeRng } from '../../../game/rng';
import { foundAt, mailRules, STREET, type MailMove, type MailState } from '../rules';

/** Boxes: Bo Ezra Ada Dot Gil Cy Flo Hal. Looking for Dot (box 3), then Kit (missing). */
const start = (): MailState => ({
  boxes: ['Bo', 'Ezra', 'Ada', 'Dot', 'Gil', 'Cy', 'Flo', 'Hal'],
  targets: ['Dot', 'Kit'],
  k: 0,
  opened: 0,
  checksPer: [],
  finished: false,
});

const open = (i: number): MailMove => ({ kind: 'open', i });
const FOUND: MailMove = { kind: 'found' };
const NONE: MailMove = { kind: 'none' };

function ok(s: MailState, ...moves: MailMove[]): MailState {
  for (const m of moves) {
    const v = mailRules.play(s, m);
    if (!v.ok) throw new Error(v.why);
    s = v.state;
  }
  return s;
}
const why = (s: MailState, m: MailMove) => {
  const v = mailRules.play(s, m);
  expect(v.ok).toBe(false);
  return v.ok ? '' : v.why;
};

function playHints(s: MailState) {
  let moves = 0;
  while (!s.finished) {
    const v = mailRules.play(s, mailRules.hint(s));
    if (!v.ok) throw new Error(v.why);
    s = v.state;
    expect(++moves).toBeLessThan(30);
  }
  return s;
}

test('a clean round: stop at the find, then check every box before "not here"', () => {
  let s = ok(start(), open(0), open(1), open(2), open(3));
  expect(foundAt(s)).toBe(3);
  s = ok(s, FOUND);
  expect(s.k).toBe(1);
  expect(s.opened).toBe(0);
  expect(s.checksPer).toEqual([4]);
  s = ok(s, ...[0, 1, 2, 3, 4, 5, 6, 7].map(open));
  const v = mailRules.play(s, NONE);
  expect(v.ok && v.done).toBe(true);
  if (v.ok) {
    expect(v.state.finished).toBe(true);
    expect(v.state.checksPer).toEqual([4, 8]);
  }
});

test('skipping a box is a mistake', () => {
  expect(why(start(), open(1))).toMatch(/skips box 0/);
  expect(why(ok(start(), open(0)), open(3))).toMatch(/skips boxes 1 to 2/);
});

test('reopening an open box is a mistake', () => {
  expect(why(ok(start(), open(0), open(1)), open(0))).toMatch(/already open/);
});

test('opening more boxes after the find is a mistake', () => {
  const s = ok(start(), open(0), open(1), open(2), open(3));
  expect(why(s, open(4))).toMatch(/Stop right there/);
});

test('declaring "not here" early is a mistake, and so is "not here" on a find', () => {
  expect(why(ok(start(), open(0), open(1)), NONE)).toMatch(/Too early: 6 boxes are still closed/);
  const found = ok(start(), open(0), open(1), open(2), open(3));
  expect(why(found, NONE)).toMatch(/right there in box 3/);
  const second = ok(found, FOUND, ...[0, 1, 2, 3, 4, 5, 6].map(open));
  expect(why(second, NONE)).toMatch(/1 box is still closed/);
});

test('"found it" on the wrong letter, or before opening anything, is a mistake', () => {
  expect(why(start(), FOUND)).toMatch(/Start at box 0/);
  expect(why(ok(start(), open(0)), FOUND)).toMatch(/Bo's letter, not Dot's/);
  const all = ok(start(), open(0), open(1), open(2), open(3), FOUND, ...[0, 1, 2, 3, 4, 5, 6, 7].map(open));
  expect(why(all, FOUND)).toMatch(/isn't on this street/);
});

test('taps off the street and moves after the round are refused', () => {
  expect(why(start(), open(8))).toMatch(/Tap one of the mailboxes/);
  expect(why(start(), open(-1))).toMatch(/Tap one of the mailboxes/);
  const done = playHints(start());
  expect(why(done, open(0))).toMatch(/sorted out/);
});

test('new rounds: one letter on the street away from the ends, one missing, all names different', () => {
  for (let seed = 1; seed <= 300; seed++) {
    const s = mailRules.newRound(makeRng(seed), STREET);
    expect(s.boxes).toHaveLength(STREET);
    expect(new Set(s.boxes).size).toBe(STREET);
    expect(new Set(s.boxes.map((b) => b[0])).size).toBe(STREET);
    const i = s.boxes.indexOf(s.targets[0]);
    expect(i).toBeGreaterThanOrEqual(2);
    expect(i).toBeLessThanOrEqual(STREET - 3);
    expect(s.boxes).not.toContain(s.targets[1]);
    const end = playHints(s);
    expect(end.checksPer).toEqual([i + 1, STREET]);
  }
});
