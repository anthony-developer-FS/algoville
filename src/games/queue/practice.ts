import type { Rng } from '../../game/rng';
import { makePickRules, type PickQ } from '../pick/rules';

export const CUSTOMERS = ['Ana', 'Ben', 'Cy', 'Dee', 'Eli', 'Fay', 'Gus', 'Hana'];

export type QueueOp = { join: string } | { serve: true };

/** Runs the moves on a line (front first). Returns the new line and who each serve reached, in order. */
export function runQueue(line: string[], ops: QueueOp[]) {
  const q = [...line];
  const served: string[] = [];
  for (const op of ops) {
    if ('join' in op) q.push(op.join);
    else served.push(q.shift()!);
  }
  return { line: q, served };
}

const opText = (op: QueueOp) => ('join' in op ? `${op.join} joins` : 'serve');
export function queueLines(ops: QueueOp[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < ops.length; i += 3) out.push(ops.slice(i, i + 3).map(opText).join(' · '));
  return out;
}

// ---------- Front of the Line: run the moves, then say who's where ----------

export type LineAsk = 'front' | 'back' | 'served';

export function lineQuestion(rng: Rng, ask: LineAsk): PickQ {
  const names = rng.shuffle(CUSTOMERS);
  const start = names.slice(0, 3);
  const extra = names.slice(3, 5);
  const ops: QueueOp[] = rng.shuffle<QueueOp>([{ serve: true }, { serve: true }, { join: extra[0] }, ...(rng.next() < 0.5 ? [{ join: extra[1] } as QueueOp] : [])]);
  if (ask === 'served' && !('serve' in ops[ops.length - 1])) {
    const i = ops.findIndex((o) => 'serve' in o);
    ops.push(...ops.splice(i, 1));
  }
  const { line, served } = runQueue(start, ops);
  const answer = ask === 'front' ? line[0] : ask === 'back' ? line[line.length - 1] : served[served.length - 1];
  const joined = extra.filter((e) => ops.some((o) => 'join' in o && o.join === e));
  // Tempting wrong answers: whoever was at the front or the back before, and anyone who just joined.
  const pool = [answer, start[0], start[start.length - 1], ...joined, ...line];
  const options = rng.shuffle(pool.filter((v, i, a) => a.indexOf(v) === i).slice(0, 4)).map((id) => ({ id, label: id }));
  const after = `After the moves the line is ${line.join(', ')} (front first).`;
  const prompt = { front: 'Do these moves. Who is at the front now?', back: 'Do these moves. Who is at the back now?', served: 'Do these moves. Who does the last serve reach?' }[ask];
  const because = ask === 'served' ? `Each serve takes whoever is at the front at that moment. The last one reaches ${answer}.` : after;
  return {
    prompt,
    tiles: { items: start, dir: 'line', ends: ['front', 'back'] },
    note: queueLines(ops),
    options,
    answer,
    why: `${because} New customers join at the back and serving happens at the front.`,
    right: `Yes, ${answer}! ${because}`,
  };
}

const ASKS: LineAsk[] = ['front', 'served', 'back'];
export const lineRules = makePickRules((rng, size) => {
  const asks = rng.shuffle(ASKS);
  return Array.from({ length: size }, (_, k) => lineQuestion(rng, asks[k % asks.length]));
});

// ---------- Stack or Queue? ----------

export type Scene = { text: string; kind: 'stack' | 'queue'; because: string };

export const SCENES: Scene[] = [
  { text: 'Pages wait for the printer. The first page sent prints first.', kind: 'queue', because: 'First sent, first printed: that is first in, first out.' },
  { text: 'You press Undo. The last thing you typed disappears.', kind: 'stack', because: 'Undo takes back the newest change first: last in, first out.' },
  { text: 'The browser Back button takes you to the page you were just on.', kind: 'stack', because: 'Back pops the most recent page off a stack of pages.' },
  { text: 'Players wait for a match. Whoever waited longest gets the next game.', kind: 'queue', because: 'Longest wait goes first: that is a fair line, a queue.' },
  { text: 'Books piled on a desk. You can only take the one on top.', kind: 'stack', because: 'Only the top is reachable, and the top is the newest: a stack.' },
  { text: 'Callers on hold are answered in the order they called.', kind: 'queue', because: 'First to call, first to be answered: first in, first out.' },
  { text: 'A trail of breadcrumbs: you walk back from the last crumb you dropped.', kind: 'stack', because: 'The last crumb dropped is the first one you pick up: LIFO.' },
  { text: 'Cars wait at a car wash with one way in and one way out.', kind: 'queue', because: 'Cars leave in the order they arrived: first in, first out.' },
  { text: 'Chat messages are sent in the order you typed them.', kind: 'queue', because: 'The first message typed is the first one delivered: a queue.' },
  { text: 'Trays in a cafeteria spring stack. You take the top tray.', kind: 'stack', because: 'The last tray put down is the first picked up: a stack.' },
  { text: 'Functions calling functions: the newest call has to finish first.', kind: 'stack', because: 'The call stack finishes the most recent call before going back: LIFO.' },
  { text: 'Riders board a roller coaster in the order they lined up.', kind: 'queue', because: 'First in line, first to ride: a queue.' },
];

const KIND = { stack: '🥞 Stack (LIFO)', queue: '☕ Queue (FIFO)' };

export const kindRules = makePickRules((rng, size) => {
  const stacks = rng.shuffle(SCENES.filter((s) => s.kind === 'stack'));
  const queues = rng.shuffle(SCENES.filter((s) => s.kind === 'queue'));
  // At least two of each, so guessing one answer every time never wins.
  const two = [...stacks.slice(0, 2), ...queues.slice(0, 2)];
  const rest = rng.shuffle([...stacks.slice(2), ...queues.slice(2)]);
  return rng.shuffle([...two, ...rest].slice(0, size)).map((s) => ({
    prompt: 'Is this a stack or a queue?',
    big: s.text,
    options: [
      { id: 'stack', label: KIND.stack },
      { id: 'queue', label: KIND.queue },
    ],
    answer: s.kind,
    why: `${s.because} That's a ${s.kind}.`,
    right: `Yes, a ${s.kind}. ${s.because}`,
  }));
});
