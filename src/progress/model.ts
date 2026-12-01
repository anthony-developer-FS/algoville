// Pure progress model: no React, no storage.
export type StopProgress = { watched?: boolean; cleared?: boolean; best?: number; legacyStars?: number };
export type ProgressV2 = { version: 2; xp: number; stops: Record<string, StopProgress> };

export const KEY_V1 = 'algoville.progress.v1';
export const KEY_V2 = 'algoville.progress.v2';

export const XP_WATCHED = 20;
export const XP_CLEARED = 30;
export const XP_PER_CORRECT = 10;

export const emptyProgress = (): ProgressV2 => ({ version: 2, xp: 0, stops: {} });

const isObj = (x: unknown): x is Record<string, unknown> =>
  typeof x === 'object' && x !== null && !Array.isArray(x);
const isNum = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x);

function safeJson(raw: string | null): unknown {
  if (raw == null) return undefined;
  try {
    return JSON.parse(raw);
  } catch {
    return undefined;
  }
}

export function parseV2(raw: string | null): ProgressV2 | null {
  const j = safeJson(raw);
  if (!isObj(j) || j.version !== 2) return null;
  const stops: Record<string, StopProgress> = {};
  if (isObj(j.stops)) {
    for (const [id, v] of Object.entries(j.stops)) {
      if (!isObj(v)) continue;
      const sp: StopProgress = {};
      if (typeof v.watched === 'boolean') sp.watched = v.watched;
      if (typeof v.cleared === 'boolean') sp.cleared = v.cleared;
      if (isNum(v.best)) sp.best = v.best;
      if (isNum(v.legacyStars)) sp.legacyStars = v.legacyStars;
      stops[id] = sp;
    }
  }
  return { version: 2, xp: isNum(j.xp) ? j.xp : 0, stops };
}

export function migrateV1(raw: string | null, quizTotals: Record<string, number>): ProgressV2 {
  const j = safeJson(raw);
  if (!isObj(j)) return emptyProgress();
  const out = emptyProgress();
  out.xp = isNum(j.xp) ? j.xp : 0;
  if (isObj(j.lessons)) {
    for (const [id, v] of Object.entries(j.lessons)) {
      if (!isObj(v)) continue;
      const sp: StopProgress = {};
      if (typeof v.watched === 'boolean') sp.watched = v.watched;
      if (isNum(v.best)) sp.best = v.best;
      const total = quizTotals[id];
      if (isNum(total)) {
        const best = sp.best ?? 0;
        sp.legacyStars = (sp.watched ? 1 : 0) + (best >= total - 1 ? 1 : 0) + (best === total ? 1 : 0);
      }
      out.stops[id] = sp;
    }
  }
  return out;
}

export function loadProgress(
  v2raw: string | null,
  v1raw: string | null,
  quizTotals: Record<string, number>,
): { progress: ProgressV2; migrated: boolean } {
  const v2 = parseV2(v2raw);
  if (v2) return { progress: v2, migrated: false };
  return { progress: migrateV1(v1raw, quizTotals), migrated: true };
}

export type Result = { progress: ProgressV2; gain: number };
export type ProgressEvent = (p: ProgressV2) => Result;

function update(p: ProgressV2, id: string, sp: StopProgress, gain: number): Result {
  return { progress: { ...p, xp: p.xp + gain, stops: { ...p.stops, [id]: sp } }, gain };
}

export function markWatched(p: ProgressV2, id: string): Result {
  const sp = p.stops[id] ?? {};
  if (sp.watched) return { progress: p, gain: 0 };
  return update(p, id, { ...sp, watched: true }, XP_WATCHED);
}

export function markCleared(p: ProgressV2, id: string): Result {
  const sp = p.stops[id] ?? {};
  if (sp.cleared) return { progress: p, gain: 0 };
  return update(p, id, { ...sp, cleared: true }, XP_CLEARED);
}

export function recordQuiz(p: ProgressV2, id: string, correct: number): Result {
  const sp = p.stops[id] ?? {};
  const gain = Math.max(0, correct - (sp.best ?? 0)) * XP_PER_CORRECT;
  return update(p, id, { ...sp, best: Math.max(correct, sp.best ?? 0) }, gain);
}

export function starsFor(sp: StopProgress | undefined, quizTotal: number): number {
  if (!sp) return 0;
  const fresh = (sp.watched ? 1 : 0) + (sp.cleared ? 1 : 0) + (sp.best === quizTotal ? 1 : 0);
  return Math.max(sp.legacyStars ?? 0, fresh);
}

/** Re-applies events that fired before the save finished loading, on top of the loaded save. XP stays once-only. */
export function replayEarly(loaded: ProgressV2, early: ProgressEvent[]): ProgressV2 {
  return early.reduce((p, fn) => fn(p).progress, loaded);
}
