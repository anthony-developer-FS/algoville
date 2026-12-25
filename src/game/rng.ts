export type Rng = {
  next(): number;
  int(lo: number, hi: number): number;
  shuffle<T>(xs: T[]): T[];
  pick<T>(xs: T[]): T;
};

/** Seeded random numbers (mulberry32), so a round can be replayed from its seed. */
export function makeRng(seed: number): Rng {
  let a = seed >>> 0;
  const next = () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
  const int = (lo: number, hi: number) => lo + Math.floor(next() * (hi - lo + 1));
  const shuffle = <T,>(xs: T[]): T[] => {
    const out = [...xs];
    for (let i = out.length - 1; i > 0; i--) {
      const j = int(0, i);
      [out[i], out[j]] = [out[j], out[i]];
    }
    return out;
  };
  const pick = <T,>(xs: T[]): T => xs[int(0, xs.length - 1)];
  return { next, int, shuffle, pick };
}
