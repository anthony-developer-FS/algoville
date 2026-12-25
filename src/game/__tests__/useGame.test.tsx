import { act, renderHook } from '@testing-library/react-native';
import type { GameRules } from '../types';
import { useGame } from '../useGame';

// A tiny game: tap "right" `size` times to finish the round. "wrong" is a mistake.
type S = { n: number; size: number };
type M = 'right' | 'wrong';
const rules: GameRules<S, M> = {
  newRound: (_rng, size) => ({ n: 0, size }),
  play: (s, m) => (m === 'wrong' ? { ok: false, why: 'Nope.' } : { ok: true, state: { ...s, n: s.n + 1 }, done: s.n + 1 === s.size, say: `Step ${s.n + 1}` }),
  hint: () => 'right',
  instruction: () => 'Tap right.',
};

const setup = (size = 3, firstTime = true) => renderHook(() => useGame(rules, size, { firstTime, seed: 1 }));

test('a same-tick double tap applies only once', async () => {
  const { result } = await setup();
  await act(async () => {
    expect(result.current.move('right')).toBe(true);
    expect(result.current.move('right')).toBe(false);
  });
  expect(result.current.state.n).toBe(1);
  await act(async () => void result.current.move('right'));
  expect(result.current.state.n).toBe(2);
});

test('a clean round clears the stop', async () => {
  const { result } = await setup(2);
  await act(async () => void result.current.move('right'));
  await act(async () => void result.current.move('right'));
  expect(result.current.session.phase).toBe('cleared');
});

test('moves are ignored outside the playing phase', async () => {
  const { result } = await setup();
  await act(async () => void result.current.move('wrong'));
  expect(result.current.session.phase).toBe('mistake');
  await act(async () => {
    expect(result.current.move('right')).toBe(false);
  });
  expect(result.current.state.n).toBe(0);
});

test('the first round is guided but never shows the answer hint', async () => {
  const { result } = await setup(3, true);
  expect(result.current.guided).toBe(true);
  expect(result.current.hint).toBeNull();
});

test('hints show only in a practice round, and a practice round never clears', async () => {
  const { result } = await setup(2, false);
  await act(async () => void result.current.move('wrong'));
  await act(async () => result.current.startPractice());
  expect(result.current.session.practice).toBe(true);
  expect(result.current.hint).toBe('right');

  await act(async () => void result.current.move('right'));
  await act(async () => void result.current.move('right'));
  // Finishing practice rolls into a fresh normal round instead of clearing.
  expect(result.current.session.phase).toBe('playing');
  expect(result.current.session.practice).toBe(false);
  expect(result.current.hint).toBeNull();
  expect(result.current.state.n).toBe(0);
  expect(result.current.lastSay).toBeNull();
});

test('a new round after a mistake starts fresh', async () => {
  const { result } = await setup();
  await act(async () => void result.current.move('right'));
  await act(async () => void result.current.move('wrong'));
  await act(async () => result.current.nextRound());
  expect(result.current.session.round).toBe(2);
  expect(result.current.state.n).toBe(0);
});
