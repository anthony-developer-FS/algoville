import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { createContext, ReactNode, useContext, useEffect, useRef, useState } from 'react';
import { LESSONS } from './lessons';
import * as M from './progress/model';

export type { ProgressV2, StopProgress } from './progress/model';

type Ctx = {
  progress: M.ProgressV2;
  markWatched: (id: string) => number;
  markCleared: (id: string) => number;
  recordQuiz: (id: string, correct: number) => number;
  starsFor: (id: string, quizTotal: number) => number;
};

const ProgressCtx = createContext<Ctx | null>(null);
export const XP_PER_LEVEL = 100;

const quizTotals = (): Record<string, number> =>
  Object.fromEntries(LESSONS.map((l) => [l.id, l.quiz.length]));

export function ProgressProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState<M.ProgressV2>(M.emptyProgress());
  // Latest value, so back-to-back events never read stale state.
  const ref = useRef(progress);
  // Nothing is written until the saved progress has loaded. Writing earlier would store a nearly
  // empty v2, and then the v1 save would never be migrated. Events that fire before then show
  // right away and are kept in `early`, then replayed on top of the loaded save.
  const loaded = useRef(false);
  const early = useRef<M.ProgressEvent[]>([]);

  const persist = (p: M.ProgressV2) => {
    if (!loaded.current) return;
    AsyncStorage.setItem(M.KEY_V2, JSON.stringify(p)).catch(() => {});
  };

  useEffect(() => {
    Promise.all([AsyncStorage.getItem(M.KEY_V2), AsyncStorage.getItem(M.KEY_V1)])
      .then(([v2, v1]) => {
        const r = M.loadProgress(v2, v1, quizTotals());
        const p = M.replayEarly(r.progress, early.current);
        early.current = [];
        loaded.current = true;
        ref.current = p;
        setProgress(p);
        if (r.migrated || p !== r.progress) persist(p);
      })
      // A failed read leaves `loaded` false: this session plays from memory and never overwrites the save.
      .catch(() => {});
  }, []);

  const apply = (fn: M.ProgressEvent) => {
    if (!loaded.current) early.current.push(fn);
    const r = fn(ref.current);
    if (r.progress !== ref.current) {
      ref.current = r.progress;
      setProgress(r.progress);
      persist(r.progress);
    }
    return r.gain;
  };

  const value: Ctx = {
    progress,
    markWatched: (id) => apply((p) => M.markWatched(p, id)),
    markCleared: (id) => apply((p) => M.markCleared(p, id)),
    recordQuiz: (id, correct) => apply((p) => M.recordQuiz(p, id, correct)),
    starsFor: (id, quizTotal) => M.starsFor(progress.stops[id], quizTotal),
  };
  return <ProgressCtx.Provider value={value}>{children}</ProgressCtx.Provider>;
}

export function useProgress() {
  const c = useContext(ProgressCtx);
  if (!c) throw new Error('useProgress outside provider');
  return c;
}
