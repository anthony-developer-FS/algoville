export type Growth = 'o1' | 'logn' | 'n' | 'nlogn' | 'n2';

export const BIG_O_LABEL: Record<Growth, string> = {
  o1: 'O(1)',
  logn: 'O(log n)',
  n: 'O(n)',
  nlogn: 'O(n log n)',
  n2: 'O(n²)',
};

export function steps(g: Growth, n: number): number {
  const log = Math.max(1, Math.ceil(Math.log2(n)));
  switch (g) {
    case 'o1': return 1;
    case 'logn': return log;
    case 'n': return n;
    case 'nlogn': return n * log;
    case 'n2': return n * n;
  }
}

export function raceBars(gs: Growth[], n: number): { growth: Growth; steps: number; fraction: number }[] {
  const all = gs.map((growth) => ({ growth, steps: steps(growth, n) }));
  const max = Math.max(1, ...all.map((b) => b.steps)); // all-zero runners give 0 widths, never NaN
  return all.map((b) => ({ ...b, fraction: b.steps / max }));
}
