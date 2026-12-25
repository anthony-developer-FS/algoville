/**
 * Runs `read`, and if it fails, tries again after each delay in turn. Rejects with the last error
 * once every try has failed. `wait` is injectable so tests don't sleep.
 */
export async function withRetry<T>(
  read: () => Promise<T>,
  delays: readonly number[],
  wait: (ms: number) => Promise<void> = (ms) => new Promise((r) => setTimeout(r, ms)),
): Promise<T> {
  for (let i = 0; ; i++) {
    try {
      return await read();
    } catch (e) {
      if (i >= delays.length) throw e;
      await wait(delays[i]);
    }
  }
}

/** Pauses between tries of the first progress read: about 6 seconds in all. */
export const READ_RETRY_MS = [500, 1500, 4000] as const;
