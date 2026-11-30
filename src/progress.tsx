import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, ReactNode, useContext, useEffect, useState } from 'react';

type LessonProgress = { watched?: boolean; best?: number };
type Progress = { xp: number; lessons: Record<string, LessonProgress> };
const KEY = 'algoville.progress.v1';
const empty: Progress = { xp: 0, lessons: {} };

type Ctx = {
  progress: Progress;
  markWatched: (id: string) => number;
  recordQuiz: (id: string, correct: number) => number;
  starsFor: (id: string, total: number) => number;
};

const ProgressCtx = createContext<Ctx | null>(null);
export const XP_PER_LEVEL = 100;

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
    if (lp.watched) return 0;
    save({ xp: progress.xp + 20, lessons: { ...progress.lessons, [id]: { ...lp, watched: true } } });
    return 20;
  };
  const recordQuiz = (id: string, correct: number) => {
    const lp = progress.lessons[id] ?? {};
    const gain = Math.max(0, correct - (lp.best ?? 0)) * 10;
    save({ xp: progress.xp + gain, lessons: { ...progress.lessons, [id]: { ...lp, best: Math.max(correct, lp.best ?? 0) } } });
    return gain;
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
