import { act, fireEvent, render, screen } from '@testing-library/react-native';
import React from 'react';
import { Pressable, Text } from 'react-native';
import type { GameProps } from '../../game/types';
import { LESSONS, type Lesson } from '../../lessons';
import { ProgressProvider } from '../../progress';
import { XP_CLEARED } from '../../progress/model';
import { LessonScreen } from '../LessonScreen';

jest.mock('@react-native-async-storage/async-storage', () => require('@react-native-async-storage/async-storage/jest/async-storage-mock'));

// A stand-in game: one button that clears the round.
function WinGame({ onCleared }: GameProps) {
  return (
    <Pressable accessibilityRole="button" onPress={onCleared}>
      <Text>Win the round</Text>
    </Pressable>
  );
}

const base = LESSONS.find((l) => l.id === 'stack') as Lesson;
const lesson: Lesson = { ...base, Game: WinGame, practice: undefined };

async function mount() {
  await render(
    <ProgressProvider>
      <LessonScreen lesson={lesson} onBack={() => {}} />
    </ProgressProvider>,
  );
  // Let the saved progress finish loading.
  await act(async () => {});
}

const play = async () => fireEvent.press(screen.getByLabelText('Your turn: play it'));
const win = async () => fireEvent.press(screen.getByText('Win the round'));

test('clearing the stop awards XP once, however many times it is cleared', async () => {
  await mount();
  expect(screen.getByText('0 XP')).toBeTruthy();

  await play();
  await win();
  expect(screen.getByText(`${XP_CLEARED} XP`)).toBeTruthy();
  expect(screen.getByText(`+${XP_CLEARED} XP for clearing with no mistakes`)).toBeTruthy();

  // Back to the scene, play again and clear again: no more XP.
  await fireEvent.press(screen.getByLabelText('Back to scene'));
  await play();
  await win();
  expect(screen.getByText(`${XP_CLEARED} XP`)).toBeTruthy();
  expect(screen.queryByText(`${XP_CLEARED * 2} XP`)).toBeNull();
});
