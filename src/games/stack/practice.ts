import type { Rng } from '../../game/rng';
import { makeOrderRules, type OrderPuzzle } from '../order/rules';
import { makePickRules, type PickQ } from '../pick/rules';

/** Pancakes waiting on plates. The emoji is what goes in the move list. */
export const PLATES = [
  { id: 'berry', emoji: '🍓', label: '🍓 Berry' },
  { id: 'banana', emoji: '🍌', label: '🍌 Banana' },
  { id: 'kiwi', emoji: '🥝', label: '🥝 Kiwi' },
  { id: 'choc', emoji: '🍫', label: '🍫 Choc' },
  { id: 'lemon', emoji: '🍋', label: '🍋 Lemon' },
  { id: 'peach', emoji: '🍑', label: '🍑 Peach' },
  { id: 'blue', emoji: '🫐', label: '🫐 Blueberry' },
];
const plate = (id: string) => PLATES.find((p) => p.id === id)!;

export type StackOp = { push: string } | { pop: true };

/** Runs the moves on a pile (top first). Returns the new pile and what each pop served, in order. */
export function runStack(pile: string[], ops: StackOp[]) {
  const p = [...pile];
  const served: string[] = [];
  for (const op of ops) {
    if ('push' in op) p.unshift(op.push);
    else served.push(p.shift()!);
  }
  return { pile: p, served };
}

const opText = (op: StackOp) => ('push' in op ? `push ${plate(op.push).emoji}` : 'pop');
/** Moves as short lines of up to three, so they fit a phone screen. */
export function opLines(ops: StackOp[]): string[] {
  const out: string[] = [];
  for (let i = 0; i < ops.length; i += 3) out.push(ops.slice(i, i + 3).map(opText).join(' · '));
  return out;
}

// ---------- Serving Order: tap the plates in the order they get served ----------

/** Pushes every plate in order, with a pop now and then once `pops` is above 0, then serves the rest. */
export function servingPuzzle(rng: Rng, count: number, pops: number): OrderPuzzle {
  const ids = rng.shuffle(PLATES.map((p) => p.id)).slice(0, count);
  const ops: StackOp[] = [];
  let height = 0;
  let left = pops;
  ids.forEach((id, k) => {
    ops.push({ push: id });
    height++;
    // never pop right after the last push: "serve the rest" covers that
    if (left > 0 && height > 0 && k < ids.length - 1 && rng.next() < 0.6) {
      ops.push({ pop: true });
      height--;
      left--;
    }
  });
  const { pile, served } = runStack([], ops);
  const order = [...served, ...pile];
  return {
    prompt: 'Tap the plates in the order customers get them.',
    note: [...opLines(ops), 'then serve the rest, top first'],
    tiles: rng.shuffle(ids).map((id) => ({ id, label: plate(id).label })),
    groups: order.map((id) => [id]),
    why: (_t, want) => `${plate(want[0]).label} is on top at that moment, and only the top plate comes off. Last in, first out.`,
    right: `Yes: ${order.map((id) => plate(id).emoji).join(' ')}. The newest plate always goes first.`,
  };
}

export const servingRules = makeOrderRules((rng, size) => Array.from({ length: size }, (_, k) => servingPuzzle(rng, k === 0 ? 3 : 4, k === 0 ? 0 : k)));

// ---------- Top of the Pile: run the moves, then say what's on top or what was served ----------

export function topQuestion(rng: Rng, kind: 'top' | 'served'): PickQ {
  const ids = rng.shuffle(PLATES.map((p) => p.id));
  const start = ids.slice(0, 3);
  const extra = ids.slice(3, 5);
  // Pops never empty the pile, and there is always at least one pop to think about.
  const ops: StackOp[] = rng.shuffle<StackOp>([{ pop: true }, { pop: true }, { push: extra[0] }, ...(rng.next() < 0.5 ? [{ push: extra[1] } as StackOp] : [])]);
  if (kind === 'served' && !('pop' in ops[ops.length - 1])) {
    const i = ops.findIndex((o) => 'pop' in o);
    ops.push(...ops.splice(i, 1));
  }
  const { pile, served } = runStack(start, ops);
  const answer = kind === 'top' ? pile[0] : served[served.length - 1];
  // Wrong answers a player might pick: the old top, the bottom plate, a plate pushed earlier.
  const pool = [answer, start[0], start[start.length - 1], ...extra.filter((e) => ops.some((o) => 'push' in o && o.push === e))];
  const options = rng.shuffle(pool.filter((v, i, a) => a.indexOf(v) === i).slice(0, 4)).map((id) => ({ id, label: plate(id).label }));
  const after = pile.map((id) => plate(id).emoji).join(' ');
  const because = kind === 'top' ? `After the moves the pile is ${after} (top first).` : `That pop takes whatever is on top at that moment: ${plate(answer).label}.`;
  return {
    prompt: kind === 'top' ? 'Do these moves. Which plate is on top now?' : 'Do these moves. Which plate does the last pop serve?',
    tiles: { items: start.map((id) => plate(id).label), dir: 'pile' },
    note: opLines(ops),
    options,
    answer,
    why: `${because} Each push lands on top and each pop takes the top.`,
    right: `Yes! ${because}`,
  };
}

export const topRules = makePickRules((rng, size) => Array.from({ length: size }, (_, k) => topQuestion(rng, k % 2 === 0 ? 'top' : 'served')));
