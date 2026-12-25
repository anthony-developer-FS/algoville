import { useEffect, useState } from 'react';
import { AccessibilityInfo } from 'react-native';

/**
 * True when the OS asks for reduced motion (same signal `Reveal` uses). Follows changes live.
 * `before` is the value until the first reading arrives: pass true to keep looping motion off until then.
 */
export function useReducedMotion(before = false): boolean {
  const [reduce, setReduce] = useState(before);
  useEffect(() => {
    let live = true;
    AccessibilityInfo.isReduceMotionEnabled()
      .catch(() => false)
      .then((r) => live && setReduce(!!r));
    const sub = AccessibilityInfo.addEventListener?.('reduceMotionChanged', (r: boolean) => setReduce(r));
    return () => {
      live = false;
      sub?.remove?.();
    };
  }, []);
  return reduce;
}
