import { useCallback, useReducer, useRef, useState } from 'react';
import { makeRng, type Rng } from './rng';
import { startSession, step, type Session } from './session';
import type { GameRules } from './types';

type Opts = { firstTime?: boolean; seed?: number };

export function useGame<S, M>(rules: GameRules<S, M>, size: number, opts: Opts = {}) {
  const rngRef = useRef<Rng | null>(null);
  if (rngRef.current === null) rngRef.current = makeRng(opts.seed ?? Date.now());
  const rng = rngRef.current;

  const [state, setState] = useState<S>(() => rules.newRound(rng, size));
  const [session, dispatch] = useReducer(step, undefined, startSession) as [
    Session,
    (e: Parameters<typeof step>[1]) => void,
  ];
  const [lastSay, setLastSay] = useState<string | null>(null);

  const move = useCallback(
    (m: M) => {
      if (session.phase !== 'playing') return;
      const v = rules.play(state, m);
      if (!v.ok) {
        dispatch({ type: 'wrong', why: v.why });
        return;
      }
      // A finished practice round rolls into a fresh normal round (never starts solved).
      setState(v.done && session.practice ? rules.newRound(rng, size) : v.state);
      setLastSay(v.say ?? null);
      dispatch({ type: v.done ? 'done' : 'ok' });
    },
    [rules, rng, size, session.phase, session.practice, state],
  );

  const deal = useCallback(() => {
    setState(rules.newRound(rng, size));
    setLastSay(null);
  }, [rules, rng, size]);

  const nextRound = useCallback(() => {
    dispatch({ type: 'nextRound' });
    deal();
  }, [deal]);

  const startPractice = useCallback(() => {
    dispatch({ type: 'startPractice' });
    deal();
  }, [deal]);

  const hint =
    session.practice || (session.round === 1 && opts.firstTime) ? rules.hint(state) : null;

  return { state, session, move, nextRound, startPractice, hint, lastSay };
}
