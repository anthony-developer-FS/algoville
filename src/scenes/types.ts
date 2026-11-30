import type { Mood } from '../components/Bit';

export type Step<S> = { caption: string; state: S; mood?: Mood };
export type SceneProps<S> = { state: S; w: number; h: number };
