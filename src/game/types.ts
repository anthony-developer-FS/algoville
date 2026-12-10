import type { Rng } from './rng';

export type Verdict<S> =
  | { ok: true; state: S; done: boolean; say?: string }
  | { ok: false; why: string; highlight?: unknown };

export interface GameRules<S, M> {
  newRound(rng: Rng, size: number): S;
  play(state: S, move: M): Verdict<S>;
  hint(state: S): M;
  instruction(state: S): string;
}

export type GameProps = {
  onCleared: () => void;
  onWatchAgain: () => void;
  firstTime: boolean;
};
