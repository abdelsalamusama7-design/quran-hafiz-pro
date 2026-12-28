import { describe, it, expect } from 'vitest';
import { isCurrentCorrection, canAdvanceFromTranscript, textMatchEstimate } from './recitationSafety';

describe('live correction safety', () => {
  it('ignores a response after stop, restart or switching verse', () => {
    const ctx = { verse: 1 };
    expect(isCurrentCorrection(5, 5, true, ctx, ctx)).toBe(true);
    expect(isCurrentCorrection(5, 5, false, ctx, ctx)).toBe(false);
    expect(isCurrentCorrection(5, 6, true, ctx, ctx)).toBe(false);
    expect(isCurrentCorrection(5, 5, true, ctx, { verse: 2 })).toBe(false);
  });
  const base = { enabled: true, status: 'correct', transcript: 'synthetic full text', expected: 'synthetic full text', alreadyCounted: false };
  it('requires exact full transcript, user opt-in and matching status; counts once', () => {
    expect(canAdvanceFromTranscript(base)).toBe(true);
    expect(canAdvanceFromTranscript({ ...base, enabled: false })).toBe(false);
    expect(canAdvanceFromTranscript({ ...base, transcript: 'synthetic text' })).toBe(false);
    expect(canAdvanceFromTranscript({ ...base, alreadyCounted: true })).toBe(false);
    expect(canAdvanceFromTranscript({ ...base, status: 'mistake' })).toBe(false);
    expect(canAdvanceFromTranscript({ ...base, transcript: '', expected: '' })).toBe(false);
  });
});

it('estimates only word-level text matching and rejects empty or large inputs', () => {
  expect(textMatchEstimate('one two three', 'one two three')).toBe(100);
  expect(textMatchEstimate('one three', 'one two three')).toBe(67);
  expect(textMatchEstimate('one four three','one two three')).toBe(67);
  expect(textMatchEstimate('', 'one')).toBeNull();
  expect(textMatchEstimate('one '.repeat(513), 'one')).toBeNull();
});
