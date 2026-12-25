import { helpOffered, isGuidedRound, showsAnswerHint, startSession, step } from '../session';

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

describe('showsAnswerHint', () => {
  const practice = () => step(step(startSession(), { type: 'wrong', why: 'x' }), { type: 'startPractice' });

  it('is on in a practice round', () => {
    expect(showsAnswerHint(practice())).toBe(true);
  });

  it("is off in a first-time player's round 1 (the guided tip is not an answer hint)", () => {
    const s = startSession();
    expect(s.round).toBe(1);
    expect(showsAnswerHint(s)).toBe(false);
  });

  it('is off in a normal round', () => {
    const s = step(step(startSession(), { type: 'wrong', why: 'x' }), { type: 'nextRound' });
    expect(showsAnswerHint(s)).toBe(false);
  });

  it('is off while the mistake card shows, even in practice', () => {
    expect(showsAnswerHint(step(practice(), { type: 'wrong', why: 'y' }))).toBe(false);
  });

  it('turns off once the practice round is finished', () => {
    expect(showsAnswerHint(step(practice(), { type: 'done' }))).toBe(false);
  });
});

describe('isGuidedRound', () => {
  it("is on in a first-time player's round 1", () => {
    expect(isGuidedRound(startSession(), true)).toBe(true);
  });

  it('is off for a returning player', () => {
    expect(isGuidedRound(startSession(), false)).toBe(false);
  });

  it('is off from round 2 on, and while the mistake card shows', () => {
    const miss = step(startSession(), { type: 'wrong', why: 'x' });
    expect(isGuidedRound(miss, true)).toBe(false);
    expect(isGuidedRound(step(miss, { type: 'nextRound' }), true)).toBe(false);
  });
});
