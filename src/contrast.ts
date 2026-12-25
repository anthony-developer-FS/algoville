import { C } from './theme';

/** WCAG relative luminance of a #RRGGBB color. */
export function luminance(hex: string): number {
  const n = parseInt(hex.replace('#', ''), 16);
  const ch = [(n >> 16) & 255, (n >> 8) & 255, n & 255].map((v) => {
    const s = v / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * ch[0] + 0.7152 * ch[1] + 0.0722 * ch[2];
}

/** WCAG contrast ratio between two colors, from 1 to 21. */
export function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

/**
 * The text color to print on a colored background: white paper when it is readable there, otherwise ink.
 * `large` is for big or heavy text (the Bagel display face at title size and up, or 24pt+), which needs
 * 3:1. Everything else needs 4.5:1. White on pool never passes, so pool always gets ink.
 */
export function textOn(bg: string, large = false): string {
  const paper = contrast(C.paper, bg);
  if (paper >= (large ? 3 : 4.5)) return C.paper;
  // Otherwise whichever of the two reads better.
  return contrast(C.ink, bg) >= paper ? C.ink : C.paper;
}
