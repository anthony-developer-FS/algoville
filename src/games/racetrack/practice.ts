import type { Rng } from '../../game/rng';
import { FINISH_ORDER, fmt, RUNNERS, stepsToFinish, type RunnerId } from '../../racetrack/runners';
import { makePickRules, type PickQ } from '../pick/rules';

const runnerOptions = () => FINISH_ORDER.map((r) => ({ id: r, label: `${RUNNERS[r].name}\n${RUNNERS[r].label}` }));
const nameOf = (r: RunnerId) => `${RUNNERS[r].name}, ${RUNNERS[r].label}`;

// ---------- Doubling Detective: what happens to the work when n doubles? ----------

/** Track lengths to start from. Powers of two keep Halver's jump counts exact. */
const START_N: Record<RunnerId, number[]> = {
  o1: [10, 50, 500, 1000],
  logn: [16, 32, 64, 128, 1024],
  n: [10, 25, 50, 300, 1000],
  n2: [10, 20, 30, 100],
};

export function doublingQuestion(rng: Rng, r: RunnerId): PickQ {
  const n = rng.pick(START_N[r]);
  const before = stepsToFinish(r, n);
  const after = stepsToFinish(r, n * 2);
  const name = RUNNERS[r].name;
  const unit = r === 'logn' ? 'jumps' : 'steps';
  // Each wrong answer is what another runner's rule would give, so a pick shows which rule was used.
  const candidates = [before, before + 1, before * 2, before * 4].filter((v, i, a) => a.indexOf(v) === i);
  const options = rng.shuffle(candidates).map((v) => ({ id: String(v), label: fmt(v) }));
  const rule: Record<RunnerId, string> = {
    o1: 'Flash always takes 1 step, however long the track.',
    logn: 'Doubling the track adds just one more halving for Halver.',
    n: 'Walker takes one step per item, so twice the items is twice the steps.',
    n2: 'Doubler does n trips of n, so twice the items is 2 × 2 = 4 times the steps.',
  };
  return {
    prompt: `${name} takes ${fmt(before)} ${before === 1 ? (r === 'logn' ? 'jump' : 'step') : unit} on ${fmt(n)} items. How many on ${fmt(n * 2)}?`,
    big: `n: ${fmt(n)} → ${fmt(n * 2)}`,
    options,
    answer: String(after),
    why: `${rule[r]} The answer is ${fmt(after)}.`,
    right: `Yes: ${fmt(after)}. ${rule[r]}`,
  };
}

export const doublingRules = makePickRules((rng, size) => {
  // Every runner once in the first four, then a second lap for longer rounds.
  const runners = [...rng.shuffle(FINISH_ORDER), ...rng.shuffle(FINISH_ORDER)].slice(0, size);
  return runners.map((r) => doublingQuestion(rng, r));
});

// ---------- Code Spotter: read the code, pick its runner ----------

export type Snippet = { code: string[]; runner: RunnerId; because: string };

export const SNIPPETS: Snippet[] = [
  { code: ['egg = eggs[7]'], runner: 'o1', because: 'Jumping to one slot by its number takes one step, whatever the length.' },
  { code: ['first = line[0]', 'last = line[line.length - 1]'], runner: 'o1', because: 'Two direct jumps is still a fixed amount of work: O(1).' },
  { code: ['plates.push("Kiwi")', 'top = plates.peek()'], runner: 'o1', because: 'A stack only touches its top, so the size never matters.' },
  { code: ['while (n > 1) {', '  n = n / 2', '  jumps++', '}'], runner: 'logn', because: 'Halving n each time reaches 1 after about log n turns.' },
  { code: ['for (i = 1; i < n; i = i * 2) {', '  print(i)', '}'], runner: 'logn', because: 'i doubles each turn, so it passes n after about log n turns.' },
  { code: ['while (lo <= hi) {', '  mid = (lo + hi) / 2', '  if (locker[mid] < want) lo = mid + 1', '  else hi = mid - 1', '}'], runner: 'logn', because: 'Each turn throws away half of the lockers left: binary search.' },
  { code: ['for (egg of eggs) {', '  total = total + egg', '}'], runner: 'n', because: 'One pass over the items, one step each.' },
  { code: ['for (kid of line) {', '  if (kid.height > tallest) tallest = kid.height', '}'], runner: 'n', because: 'Every kid is looked at once.' },
  { code: ['for (box of mailboxes) check(box)', 'for (box of mailboxes) close(box)'], runner: 'n', because: 'Two loops one after the other is n + n = 2n, which is still O(n). Only a loop inside a loop multiplies.' },
  { code: ['for (i = 0; i < n; i++) {', '  for (j = 0; j < 3; j++) {', '    wave(i)', '  }', '}'], runner: 'n', because: 'The inner loop always runs 3 times, not n times: 3n is still O(n).' },
  { code: ['for (a of kids) {', '  for (b of kids) {', '    compare(a, b)', '  }', '}'], runner: 'n2', because: 'A loop over the kids inside another loop over the kids: n × n.' },
  { code: ['for (i = 0; i < n; i++) {', '  for (j = 0; j < n; j++) {', '    grid[i][j] = 0', '  }', '}'], runner: 'n2', because: 'An n by n grid has n × n cells to fill.' },
  { code: ['for (guest of party) {', '  for (other of party) {', '    if (guest != other) shake(guest, other)', '  }', '}'], runner: 'n2', because: 'Every guest meets every other guest: about n × n handshakes.' },
];

export const codeRules = makePickRules((rng, size) => {
  const one = FINISH_ORDER.map((r) => rng.pick(SNIPPETS.filter((s) => s.runner === r)));
  const rest = rng.shuffle(SNIPPETS.filter((s) => !one.includes(s)));
  return rng.shuffle([...one, ...rest].slice(0, size)).map((s) => ({
    prompt: 'Which runner does this code move like?',
    code: s.code,
    options: runnerOptions(),
    answer: s.runner,
    why: `${s.because} That's ${nameOf(s.runner)}.`,
    right: `Yes, ${RUNNERS[s.runner].name}! ${s.because}`,
  }));
});

// ---------- Shrink the Label: drop the small stuff ----------

export type Label = { big: string; runner: RunnerId; because: string };

export const LABELS: Label[] = [
  { big: 'O(5)', runner: 'o1', because: 'Any fixed number of steps is constant work: O(1).' },
  { big: 'O(1 + 1 + 1)', runner: 'o1', because: 'Three steps, however big n is, is still a fixed amount: O(1).' },
  { big: 'O(3 log n)', runner: 'logn', because: 'Drop the 3: the work still grows like log n.' },
  { big: 'O(log n + 10)', runner: 'logn', because: 'The + 10 never grows. Keep only log n.' },
  { big: 'O(2n)', runner: 'n', because: 'Drop the 2: twice the items is still twice the work.' },
  { big: 'O(n + 100)', runner: 'n', because: 'Once n is big, the 100 hardly matters. Keep n.' },
  { big: 'O(n + log n)', runner: 'n', because: 'n grows faster than log n, so n wins.' },
  { big: 'O(n² + n)', runner: 'n2', because: 'n² grows much faster than n, so only n² counts.' },
  { big: 'O(n² / 2)', runner: 'n2', because: 'Halving still grows like n²: drop the / 2.' },
  { big: 'O(4n² + 3n + 1)', runner: 'n2', because: 'Keep only the fastest-growing part, n², and drop the 4.' },
];

export const labelRules = makePickRules((rng, size) => {
  const one = FINISH_ORDER.map((r) => rng.pick(LABELS.filter((l) => l.runner === r)));
  const rest = rng.shuffle(LABELS.filter((l) => !one.includes(l)));
  return rng.shuffle([...one, ...rest].slice(0, size)).map((l) => ({
    prompt: 'Shrink the label: which runner is it really?',
    big: l.big,
    options: runnerOptions(),
    answer: l.runner,
    why: `${l.because} That's ${nameOf(l.runner)}.`,
    right: `Yes, ${RUNNERS[l.runner].label}. ${l.because}`,
  }));
});
