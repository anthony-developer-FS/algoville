import AsyncStorage from '@react-native-async-storage/async-storage';
import { act, renderHook } from '@testing-library/react-native';
import React from 'react';
import { ProgressProvider, useProgress } from '../progress';
import { KEY_V2, XP_WATCHED } from '../progress/model';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

// Lets the first read (and its promise chain) settle.
const settle = () => act(async () => new Promise<void>((r) => setTimeout(r, 0)));

const wrapper = ({ children }: { children: React.ReactNode }) => <ProgressProvider>{children}</ProgressProvider>;

afterEach(() => AsyncStorage.clear());

test('while the save is loading, no XP is promised, but it lands once the save loads', async () => {
  const pending: ((v: string | null) => void)[] = [];
  const hold = () => new Promise<string | null>((r) => void pending.push(r));
  // The provider reads v2 and v1 once each; hold both.
  jest.spyOn(AsyncStorage, 'getItem').mockImplementationOnce(hold).mockImplementationOnce(hold);
  const { result } = await renderHook(() => useProgress(), { wrapper });

  let gain = -1;
  await act(async () => void (gain = result.current.markWatched('stack')));
  expect(gain).toBe(0);
  expect(result.current.progress.xp).toBe(XP_WATCHED);

  // Both reads (v2 and v1) resolve empty: the early event replays onto a fresh save.
  await act(async () => pending.forEach((r) => r(null)));
  expect(result.current.progress.xp).toBe(XP_WATCHED);
});

test('an event replayed onto a save that already has it gains nothing', async () => {
  await AsyncStorage.setItem(KEY_V2, JSON.stringify({ version: 2, xp: XP_WATCHED, stops: { stack: { watched: true } } }));
  const { result } = await renderHook(() => useProgress(), { wrapper });
  await settle();
  let gain = -1;
  await act(async () => void (gain = result.current.markWatched('stack')));
  expect(gain).toBe(0);
  expect(result.current.progress.xp).toBe(XP_WATCHED);
});

test('after a loaded save, a new event gains XP and is written', async () => {
  const { result } = await renderHook(() => useProgress(), { wrapper });
  await settle();
  let gain = -1;
  await act(async () => void (gain = result.current.markWatched('stack')));
  expect(gain).toBe(XP_WATCHED);
  expect(JSON.parse((await AsyncStorage.getItem(KEY_V2)) as string).xp).toBe(XP_WATCHED);
});
