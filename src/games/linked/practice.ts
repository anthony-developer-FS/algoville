import type { Rng } from '../../game/rng';
import { makeOrderRules, type OrderPuzzle } from '../order/rules';
import { makePickRules, type PickQ } from '../pick/rules';

/** Train cars and their cargo. */
export const CARS = [
  { id: 'apples', label: '🍎 Apples' },
  { id: 'coal', label: '🪨 Coal' },
  { id: 'logs', label: '🪵 Logs' },
  { id: 'mail', label: '✉️ Mail' },
  { id: 'milk', label: '🥛 Milk' },
  { id: 'toys', label: '🧸 Toys' },
  { id: 'corn', label: '🌽 Corn' },
  { id: 'fish', label: '🐟 Fish' },
];
const car = (id: string) => CARS.find((c) => c.id === id)!;
const name = (id: string) => (id === 'engine' ? '🚂 Engine' : car(id).label);

// ---------- Follow the Hooks: cars are scattered around the yard; tap them in train order ----------

export function hooksPuzzle(rng: Rng, count: number): OrderPuzzle {
  const chain = rng.shuffle(CARS.map((c) => c.id)).slice(0, count);
  const nextOf = (k: number) => (k + 1 < chain.length ? car(chain[k + 1]).label.split(' ')[0] : 'end');
  // Each tile shows its own hook, the way a node only knows its next pointer.
  const tiles = rng.shuffle(chain.map((id, k) => ({ id, label: `${car(id).label} → ${nextOf(k)}` })));
  return {
    prompt: 'Start at the engine and follow the hooks. Tap the cars in train order.',
    note: [`🚂 Engine → ${car(chain[0]).label.split(' ')[0]}`],
    tiles,
    groups: chain.map((id) => [id]),
    why: (_t, want) => {
      const k = chain.indexOf(want[0]);
      const from = k === 0 ? '🚂 Engine' : car(chain[k - 1]).label;
      return `${from} hooks to ${car(want[0]).label}, so that car comes next. You can only find a car by following hooks from the engine.`;
    },
    right: `Yes: 🚂 → ${chain.map((id) => car(id).label.split(' ')[0]).join(' → ')}.`,
  };
}

export const hooksRules = makeOrderRules((rng, size) => Array.from({ length: size }, (_, k) => hooksPuzzle(rng, k === 0 ? 3 : k === 1 ? 4 : 5)));

// ---------- Hook Fixer: what changes when a car joins or leaves, and how far is a car? ----------

export type HookAsk = 'hops' | 'insert' | 'remove';

export function hookQuestion(rng: Rng, ask: HookAsk): PickQ {
  const ids = rng.shuffle(CARS.map((c) => c.id));
  const chain = ids.slice(0, 4);
  const items = ['🚂 Engine', ...chain.map((id) => car(id).label)];
  const tiles = { items, dir: 'chain' as const };

  if (ask === 'hops') {
    const k = rng.int(1, chain.length - 1);
    const target = chain[k];
    const answer = String(k + 1);
    const options = ['1', '2', '3', '4'].map((v) => ({ id: v, label: `${v} hook${v === '1' ? '' : 's'}` }));
    const path = ['🚂', ...chain.slice(0, k + 1).map((id) => car(id).label.split(' ')[0])].join(' → ');
    return {
      prompt: `How many hooks do you follow from the engine to reach ${car(target).label}?`,
      tiles,
      options,
      answer,
      why: `There's no shortcut: ${path} is ${k + 1} hooks. Reaching a car deep in the list takes O(n) steps.`,
      right: `Yes, ${k + 1}: ${path}. That walk is why finding a car is O(n).`,
    };
  }

  if (ask === 'insert') {
    const k = rng.int(0, chain.length - 2);
    const fresh = ids[4];
    const after = chain[k];
    const answer = chain[k + 1];
    const pool = [answer, after, chain[chain.length - 1], 'end', ...chain];
    const options = rng.shuffle(pool.filter((v, i, a) => a.indexOf(v) === i).slice(0, 4)).map((id) => ({ id, label: id === 'end' ? 'Nothing (end)' : car(id).label }));
    const how = `${car(fresh).label} hooks to ${car(answer).label} first, then ${car(after).label} hooks to ${car(fresh).label}. Two hooks change and no car has to move: O(1).`;
    return {
      prompt: `A new ${car(fresh).label} car goes right after ${car(after).label}. Which car should it hook to?`,
      tiles,
      options,
      answer,
      why: how,
      right: `Yes! ${how}`,
    };
  }

  const k = rng.int(0, chain.length - 1);
  const gone = chain[k];
  const answer = k === 0 ? 'engine' : chain[k - 1];
  const others = ['engine', ...chain.filter((id) => id !== gone)];
  const pool = [answer, ...(k + 1 < chain.length ? [chain[k + 1]] : []), ...rng.shuffle(others)];
  const options = rng.shuffle(pool.filter((v, i, a) => a.indexOf(v) === i).slice(0, 4)).map((id) => ({ id, label: name(id) }));
  const then = k + 1 < chain.length ? car(chain[k + 1]).label : 'the end of the train';
  const how = `${name(answer)} is the car in front of ${car(gone).label}. Its hook now skips ahead to ${then}.`;
  return {
    prompt: `Take ${car(gone).label} out of the train. Whose hook has to change?`,
    tiles,
    options,
    answer,
    why: `${how} Only the car before it knows where it is.`,
    right: `Yes! ${how}`,
  };
}

const HOOK_ASKS: HookAsk[] = ['hops', 'insert', 'remove'];
export const hookRules = makePickRules((rng, size) => {
  const asks = rng.shuffle(HOOK_ASKS);
  return Array.from({ length: size }, (_, k) => hookQuestion(rng, asks[k % asks.length]));
});
