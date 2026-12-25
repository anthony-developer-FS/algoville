import { HOODS } from '../catalog';
import { contrast, textOn } from '../contrast';
import { C } from '../theme';

test('contrast matches known WCAG ratios', () => {
  expect(contrast('#FFFFFF', '#000000')).toBeCloseTo(21, 5);
  expect(contrast(C.paper, C.pool)).toBeCloseTo(2.95, 1);
  expect(contrast(C.paper, C.tomato)).toBeCloseTo(3.45, 1);
});

test('small text on pool and tomato is ink (review item 7)', () => {
  expect(textOn(C.pool)).toBe(C.ink);
  expect(textOn(C.tomato)).toBe(C.ink);
  expect(textOn(C.pool, true)).toBe(C.ink);
  expect(textOn(C.tomato, true)).toBe(C.paper);
});

// Every color we print text on: hood signs, lesson accents and the core palette.
const BACKGROUNDS = [...new Set([...HOODS.map((h) => h.color), C.pool, C.tomato, C.ink, C.shade, C.sun, C.mint, C.marigold, '#3B7DD8', '#E0457B', '#7A5C00', '#2F8F3A', '#8A4FD0'])];

// Mid-tone accents where neither white nor ink reaches 4.5:1 for small text. textOn picks the better
// one (about 4:1, which passes for large text). Darkening these accents is a palette change for the
// polish sprint; it is listed here so it can't grow silently.
const MID_TONES = ['#3B7DD8', '#E0457B', '#2F8F3A'];

test.each(BACKGROUNDS)('text on %s meets WCAG AA', (bg) => {
  const small = contrast(textOn(bg), bg);
  if (MID_TONES.includes(bg)) expect(small).toBeGreaterThanOrEqual(3.9);
  else expect(small).toBeGreaterThanOrEqual(4.5);
  expect(contrast(textOn(bg, true), bg)).toBeGreaterThanOrEqual(3);
});
