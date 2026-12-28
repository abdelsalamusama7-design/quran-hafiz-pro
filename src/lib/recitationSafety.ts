/** Text-only practice gates. These checks do not certify acoustic recitation. */
export function isCurrentCorrection<T>(capturedGeneration: number, currentGeneration: number, listening: boolean, capturedContext: T, currentContext: T): boolean {
  return listening && capturedGeneration === currentGeneration && capturedContext === currentContext;
}

/** Conservative exact comparison; uncertain or incomplete transcripts require manual review. */
export function canAdvanceFromTranscript(input: { enabled: boolean; status: unknown; transcript: string; expected: string; alreadyCounted: boolean }): boolean {
  return input.enabled && input.status === 'correct' && !input.alreadyCounted &&
    !!input.expected.trim() && input.transcript.trim() === input.expected.trim();
}

/** Deterministic word-level comparison of the transcript and source as-is; never an acoustic metric. */
export function textMatchEstimate(transcript: string, expected: string): number | null {
  const tokens = (s: string) => s.trim().split(/\s+/).filter(Boolean);
  const a = tokens(transcript);
  const b = tokens(expected);
  if (!a.length || !b.length) return null;
  // Bound quadratic work for malformed or overlong recognition output.
  if (a.length > 512 || b.length > 512) return null;
  let row = Array.from({length: b.length + 1}, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const next = [i];
    for (let j = 1; j <= b.length; j++) {
      next[j] = Math.min(row[j] + 1, next[j - 1] + 1, row[j - 1] + (a[i-1] === b[j-1] ? 0 : 1));
    }
    row = next;
  }
  return Math.max(0, Math.round((1 - row[b.length] / Math.max(a.length, b.length)) * 100));
}
