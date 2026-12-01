import { helpOffered, startSession, step } from '../session';

describe('session machine', () => {
  it('a clean round clears', () => {
    let s = startSession();
    s = step(s, { type: 'ok' });
    s = step(s, { type: 'done' });
    expect(s.phase).toBe('cleared');
    expect(s.mistakes).toBe(0);
  });

  it('a mistake pauses and counts', () => {
    const s = step(startSession(), { type: 'wrong', why: 'x' });
    expect(s.phase).toBe('mistake');
    expect(s.mistakes).toBe(1);
    expect(s.why).toBe('x');
  });

  it('taps during the mistake card are ignored', () => {
    const s = step(startSession(), { type: 'wrong', why: 'x' });
    expect(step(s, { type: 'wrong', why: 'y' })).toBe(s);
    expect(step(s, { type: 'ok' })).toBe(s);
    expect(step(s, { type: 'done' })).toBe(s);
  });

  it('taps after clearing are ignored', () => {
    const s = step(startSession(), { type: 'done' });
    expect(step(s, { type: 'wrong', why: 'y' })).toBe(s);
  });

  it('help is offered after 3 failed rounds in a row', () => {
    let s = startSession();
    const fail = () => {
      s = step(s, { type: 'wrong', why: 'x' });
    };
    fail();
    s = step(s, { type: 'nextRound' });
    fail();
    expect(helpOffered(s)).toBe(false);
    s = step(s, { type: 'nextRound' });
    fail();
    expect(helpOffered(s)).toBe(true);
  });

  it('practice round never clears', () => {
    let s = startSession();
    s = step(s, { type: 'wrong', why: 'x' });
    s = step(s, { type: 'startPractice' });
    expect(s.practice).toBe(true);
    s = step(s, { type: 'done' });
    expect(s.phase).toBe('playing');
    expect(s.practice).toBe(false);
    expect(s.failStreak).toBe(0);
  });
});
