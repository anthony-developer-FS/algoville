export type Phase = 'playing' | 'mistake' | 'cleared';

export type Session = {
  phase: Phase;
  round: number;
  mistakes: number;
  failStreak: number;
  practice: boolean;
  why: string | null;
};

export type SessionEvent =
  | { type: 'ok' }
  | { type: 'done' }
  | { type: 'wrong'; why: string }
  | { type: 'nextRound' }
  | { type: 'startPractice' };

export function startSession(): Session {
  return { phase: 'playing', round: 1, mistakes: 0, failStreak: 0, practice: false, why: null };
}

export function step(s: Session, e: SessionEvent): Session {
  if (s.phase === 'playing') {
    switch (e.type) {
      case 'done':
        return s.practice
          ? { ...s, phase: 'playing', practice: false, failStreak: 0, round: s.round + 1 }
          : { ...s, phase: 'cleared' };
      case 'wrong':
        return {
          ...s,
          phase: 'mistake',
          mistakes: s.mistakes + 1,
          failStreak: s.failStreak + 1,
          why: e.why,
        };
      default:
        return s;
    }
  }
  if (s.phase === 'mistake') {
    if (e.type === 'nextRound') return { ...s, phase: 'playing', round: s.round + 1, why: null };
    if (e.type === 'startPractice')
      return { ...s, phase: 'playing', round: s.round + 1, why: null, practice: true };
  }
  return s;
}

export function helpOffered(s: Session): boolean {
  return s.failStreak >= 3 && s.phase === 'mistake';
}

/**
 * Whether the board shows the answer hint (the next legal move marked with an eye badge).
 * Only practice rounds do, because a practice round never clears the stop (spec §6.2).
 * A first-time round 1 gets a one-line tip instead, never the answer, since it can clear.
 */
export function showsAnswerHint(s: Session): boolean {
  return s.phase === 'playing' && s.practice;
}

/**
 * The guided first round: a first-time player's round 1 shows a one-line tip and what's tappable.
 * It is not help, so it never turns on the answer hint and it can still clear the stop.
 */
export function isGuidedRound(s: Session, firstTime: boolean): boolean {
  return firstTime && s.round === 1 && s.phase === 'playing';
}
