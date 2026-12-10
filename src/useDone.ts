import { LESSONS } from './lessons';
import { useProgress } from './progress';
import type { StopProgress } from './progress';

/**
 * One definition of "cleared" for every screen. A stop with a game is cleared when the game was
 * cleared. A stop without a game yet counts as cleared once its scene was watched, which is how
 * saved progress has always marked it done.
 */
export function isStopDone(sp: StopProgress | undefined, hasGame: boolean): boolean {
  return !!sp?.cleared || (!hasGame && !!sp?.watched);
}

export function useDone(): (id: string) => boolean {
  const { progress } = useProgress();
  return (id) => isStopDone(progress.stops[id], !!LESSONS.find((l) => l.id === id)?.Game);
}
