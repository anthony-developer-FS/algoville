import { useCallback, useRef, useState } from 'react';
import { makeRng, type Rng } from './rng';
import { isGuidedRound, showsAnswerHint, startSession, step, type Session, type SessionEvent } from './session';
import type { GameRules } from './types';

type Opts = { firstTime?: boolean; seed?: number };

export function useGame<S, M>(rules: GameRules<S, M>, size: number, opts: Opts = {}) {
  const rngRef = useRef<Rng | null>(null);
  if (rngRef.current === null) rngRef.current = makeRng(opts.seed ?? Date.now());
  const rng = rngRef.current;

  const stateRef = useRef<S | null>(null);
  if (stateRef.current === null) stateRef.current = rules.newRound(rng, size);
  const sessionRef = useRef<Session | null>(null);
  if (sessionRef.current === null) sessionRef.current = startSession();

  const [state, setStateRender] = useState<S>(stateRef.current as S);
  const [session, setSessionRender] = useState<Session>(sessionRef.current);
  const [lastSay, setLastSay] = useState<string | null>(null);

  // The state the player can see right now. A tap always acts on what was rendered: if a move has
  // already changed the state and the screen hasn't caught up (a same-tick double tap), the
  // second move is ignored instead of landing on the next pair. Every game gets this for free.
  const renderedRef = useRef<S>(state);
  renderedRef.current = state;

  // Refs are updated synchronously, so two taps handled before a re-render cannot both apply.
  const setState = (s: S) => {
    stateRef.current = s;
    setStateRender(s);
  };
  const send = (e: SessionEvent) => {
    const next = step(sessionRef.current as Session, e);
    sessionRef.current = next;
    setSessionRender(next);
  };

  /** Applies a move. Returns false when it was ignored (wrong phase, or a repeat before the next render). */
  const move = useCallback(
    (m: M): boolean => {
      const cur = sessionRef.current as Session;
      if (cur.phase !== 'playing') return false;
      if (stateRef.current !== renderedRef.current) return false;
      const v = rules.play(stateRef.current as S, m);
      if (!v.ok) {
        send({ type: 'wrong', why: v.why });
        return true;
      }
      if (v.done && cur.practice) {
        // A finished practice round rolls into a fresh normal round (never starts solved).
        setState(rules.newRound(rng, size));
        setLastSay(null);
      } else {
        setState(v.state);
        setLastSay(v.say ?? null);
      }
      send({ type: v.done ? 'done' : 'ok' });
      return true;
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rules, rng, size],
  );

  const resume = useCallback(
    (type: 'nextRound' | 'startPractice') => {
      if ((sessionRef.current as Session).phase !== 'mistake') return;
      send({ type });
      setState(rules.newRound(rng, size));
      setLastSay(null);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [rules, rng, size],
  );
  const nextRound = useCallback(() => resume('nextRound'), [resume]);
  const startPractice = useCallback(() => resume('startPractice'), [resume]);

  // Answer hints show only in practice rounds. `firstTime` only drives the guided tip, never a hint.
  const hint = showsAnswerHint(session) ? rules.hint(state) : null;
  const guided = isGuidedRound(session, !!opts.firstTime);

  return { state, session, move, nextRound, startPractice, hint, guided, lastSay };
}
