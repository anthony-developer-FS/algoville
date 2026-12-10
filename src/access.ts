export const FREE_STOPS: readonly string[] = ['racetrack', 'egg-market', 'bus-depot', 'theater', 'mail-street', 'binary'];

/** The paywall stays off this sprint: everything is unlocked. */
export const GATE_ON = false;

export function isStopUnlocked(id: string, entitled: boolean, gateOn: boolean): boolean {
  return !gateOn || entitled || FREE_STOPS.includes(id);
}

export function useAccess(): { isUnlocked(id: string): boolean } {
  const entitled = false;
  return { isUnlocked: (id: string) => isStopUnlocked(id, entitled, GATE_ON) };
}
