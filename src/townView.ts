import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';

export type TownView = 'list' | 'map';
export const TOWN_VIEWS: readonly TownView[] = ['list', 'map'];
export const DEFAULT_TOWN_VIEW: TownView = 'list';
export const TOWN_VIEW_KEY = 'algoville.townView.v1';

/** Kept for the session so coming back to the town doesn't flash the other view. */
let remembered: TownView | null = null;

export function parseTownView(saved: string | null): TownView | null {
  return saved && (TOWN_VIEWS as readonly string[]).includes(saved) ? (saved as TownView) : null;
}

/**
 * The town's list or map choice, saved on the device. `ready` is false until the saved
 * choice has been read once, so the screen can wait instead of showing the wrong view.
 */
export function useTownView(): { view: TownView; ready: boolean; setView: (v: TownView) => void } {
  const [view, setState] = useState<TownView>(remembered ?? DEFAULT_TOWN_VIEW);
  const [ready, setReady] = useState(remembered !== null);

  useEffect(() => {
    if (remembered) return;
    let cancelled = false;
    AsyncStorage.getItem(TOWN_VIEW_KEY)
      .catch(() => null)
      .then((saved) => {
        if (cancelled) return;
        remembered = parseTownView(saved) ?? DEFAULT_TOWN_VIEW;
        setState(remembered);
        setReady(true);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const setView = (v: TownView) => {
    remembered = v;
    setState(v);
    setReady(true);
    AsyncStorage.setItem(TOWN_VIEW_KEY, v).catch(() => {});
  };

  return { view, ready, setView };
}
