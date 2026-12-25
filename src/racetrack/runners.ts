import { BIG_O_LABEL, steps, type Growth } from '../bigO';
import { C } from '../theme';

/** The four Racetrack runners, named after how their work grows with n. */
export type RunnerId = Extract<Growth, 'o1' | 'logn' | 'n' | 'n2'>;

export type Runner = {
  id: RunnerId;
  name: string;
  label: string;
  /** Fill color. Always paired with the name and a glyph, never the only signal. */
  color: string;
  glyph: string;
  /** How the runner moves, in one short line. */
  how: string;
};

export const RUNNERS: Record<RunnerId, Runner> = {
  o1: { id: 'o1', name: 'Flash', label: BIG_O_LABEL.o1, color: C.sun, glyph: '⚡', how: 'teleports: 1 step, however long the track' },
  logn: { id: 'logn', name: 'Halver', label: BIG_O_LABEL.logn, color: C.pool, glyph: '½', how: 'jumps half of what is left each step' },
  n: { id: 'n', name: 'Walker', label: BIG_O_LABEL.n, color: C.sky, glyph: '👟', how: 'takes 1 step for every item' },
  n2: { id: 'n2', name: 'Doubler', label: BIG_O_LABEL.n2, color: C.blush, glyph: '↩', how: 'runs back to the start after every item' },
};

/** Fastest to slowest for any track longer than 2 items. */
export const FINISH_ORDER: RunnerId[] = ['o1', 'logn', 'n', 'n2'];

/** Steps a runner needs to finish a track n items long. */
export const stepsToFinish = (r: RunnerId, n: number) => steps(r, n);

/**
 * How far along the track (0 to 1) a runner is after `tick` steps.
 * Halver covers half of what is left with each jump and lands once it has made its log n jumps.
 * Doubler only moves forward one item per full trip back to the start, so it shows items done.
 */
export function positionAt(r: RunnerId, n: number, tick: number): number {
  if (tick <= 0) return 0;
  const total = stepsToFinish(r, n);
  if (tick >= total) return 1;
  switch (r) {
    case 'o1':
      return 1;
    case 'logn':
      return 1 - Math.pow(2, -tick);
    case 'n':
      return tick / n;
    case 'n2':
      return Math.floor(tick / n) / n;
  }
}

/** Everyday jobs, each done at one runner's speed. `because` explains it in one sentence. */
export type RaceTask = { id: string; icon: string; text: string; runner: RunnerId; because: string };

export const TASKS: RaceTask[] = [
  { id: 'egg', icon: '🥚', text: 'Grab egg 7 from the carton', runner: 'o1', because: 'You reach straight into slot 7, however many eggs there are.' },
  { id: 'pancake', icon: '🥞', text: 'Take the top pancake off the pile', runner: 'o1', because: 'The top is always right there, however tall the pile.' },
  { id: 'front', icon: '☕', text: 'Serve the person at the front of the line', runner: 'o1', because: 'The front is one person, however long the line.' },
  { id: 'hotel', icon: '🏨', text: 'Look up a guest’s room with the front-desk machine', runner: 'o1', because: 'The machine turns the name into a room number in one go.' },
  { id: 'dictionary', icon: '📖', text: 'Find a word in a sorted dictionary', runner: 'logn', because: 'Open in the middle and throw away half the pages each time.' },
  { id: 'locker', icon: '🔍', text: 'Find locker 500 in a row of sorted lockers', runner: 'logn', because: 'Peek at the middle locker and drop the half it can’t be in.' },
  { id: 'guess', icon: '🎲', text: 'Guess a number from 1 to 1,000 with higher-or-lower clues', runner: 'logn', because: 'Each guess in the middle halves what is left: about 10 guesses.' },
  { id: 'mailbox', icon: '📬', text: 'Check every mailbox on the street', runner: 'n', because: 'Every mailbox gets opened once, so twice the boxes is twice the work.' },
  { id: 'tallest', icon: '📏', text: 'Find the tallest kid in a jumbled line', runner: 'n', because: 'You have to look at every kid once. Anyone you skip might be the tallest.' },
  { id: 'train', icon: '🚂', text: 'Walk the train from the engine to the last car', runner: 'n', because: 'You pass through every car once, one after another.' },
  { id: 'pairs', icon: '👯', text: 'Compare every pair of kids in the class', runner: 'n2', because: 'Each kid is compared with every other kid: about n × n comparisons.' },
  { id: 'handshake', icon: '🤝', text: 'Everyone at the party shakes hands with everyone else', runner: 'n2', because: 'Each guest shakes about n hands, and there are n guests.' },
  { id: 'birthday', icon: '🎂', text: 'Check every kid against every other kid for a shared birthday', runner: 'n2', because: 'Each kid is checked against all the others: n × n checks.' },
];

/** Thousands separators without toLocaleString, which differs on Android Hermes. */
export const fmt = (n: number) => String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
