import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';

/** One finished quiz attempt, kept so a player's history survives a lockout. */
export type QuizAttempt = { at: string; round: number; score: number; total: number };
type LessonProgress = {
  watched?: boolean;
  best?: number;
  /** failed attempts in a row since the last pass or the last full replay of the scene */
  fails?: number;
  /** index of the question round to serve next */
  nextRound?: number;
  /** most recent attempts, oldest first */
  log?: QuizAttempt[];
};
type Progress = { xp: number; lessons: Record<string, LessonProgress> };
const KEY = 'algoville.progress.v1';
const empty: Progress = { xp: 0, lessons: {} };

type Ctx = {
  progress: Progress;
  markWatched: (id: string) => number;
  recordQuiz: (id: string, round: number, correct: number, total: number, roundCount: number) => { gain: number; fails: number };
  starsFor: (id: string, total: number) => number;
};

const ProgressCtx = createContext<Ctx | null>(null);
export const XP_PER_LEVEL = 100;
/** failed attempts in a row before the player is sent back to the lesson */
export const MAX_FAILS = 3;
const LOG_LIMIT = 12;

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<Progress>(empty);
  useEffect(() => {
    AsyncStorage.getItem(KEY)
      .then((raw) => raw && setProgress(JSON.parse(raw)))
      .catch(() => {});
  }, []);
  const save = (p: Progress) => {
    setProgress(p);
    AsyncStorage.setItem(KEY, JSON.stringify(p)).catch(() => {});
  };

  const markWatched = (id: string) => {
    const lp = progress.lessons[id] ?? {};
    if (lp.watched && !lp.fails) return 0;
    // watching the scene to the end also lifts a quiz lockout
    const gain = lp.watched ? 0 : 20;
    save({ xp: progress.xp + gain, lessons: { ...progress.lessons, [id]: { ...lp, watched: true, fails: 0 } } });
    return gain;
  };
  const recordQuiz = (id: string, round: number, correct: number, total: number, roundCount: number) => {
    const lp = progress.lessons[id] ?? {};
    const gain = Math.max(0, correct - (lp.best ?? 0)) * 10;
    // any wrong answer fails the round; a perfect round clears the streak
    const fails = correct === total ? 0 : (lp.fails ?? 0) + 1;
    const log = [...(lp.log ?? []), { at: new Date().toISOString(), round, score: correct, total }].slice(-LOG_LIMIT);
    save({
      xp: progress.xp + gain,
      lessons: {
        ...progress.lessons,
        [id]: { ...lp, best: Math.max(correct, lp.best ?? 0), fails, nextRound: (round + 1) % roundCount, log },
      },
    });
    return { gain, fails };
  };
  const starsFor = (id: string, total: number) => {
    const lp = progress.lessons[id];
    if (!lp) return 0;
    return (lp.watched ? 1 : 0) + ((lp.best ?? 0) >= total - 1 ? 1 : 0) + ((lp.best ?? 0) === total ? 1 : 0);
  };

  return <ProgressCtx.Provider value={{ progress, markWatched, recordQuiz, starsFor }}>{children}</ProgressCtx.Provider>;
}

export function useProgress() {
  const c = useContext(ProgressCtx);
  if (!c) throw new Error('useProgress outside provider');
  return c;
}
