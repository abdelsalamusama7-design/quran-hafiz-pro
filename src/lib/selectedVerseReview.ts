export type TextDifference = {
  kind: 'missing_word' | 'extra_word' | 'substitution';
  sourceIndex?: number;
  transcriptIndex?: number;
  source?: string;
  heard?: string;
};

export type VerseReview =
  | { status: 'review_required'; reason: 'empty' | 'too_long' | 'ambiguous' | 'low_overlap' }
  | { status: 'match' | 'differences'; differences: TextDifference[]; estimate: number };

const tokenize = (value: string) => value.trim().split(/\s+/u).filter(Boolean);
// Only remove vowel annotation and decorative elongation for comparison, not for display.
// Preserve letters, hamza, word boundaries and ordering; no dialect/Qira'at conversion.
const comparisonKey = (word: string) => word.normalize('NFC').replace(/[\u064B-\u0652\u0670\u0640]/gu, '');
const LIMIT = 256;

/** Compare a FINAL ASR transcript against the selected canonical source, never acoustic correctness. */
export function reviewSelectedVerse(transcript: string, expected: string): VerseReview {
  if (transcript.length > 32768 || expected.length > 32768) return { status: 'review_required', reason: 'too_long' };
  const heard = tokenize(transcript);
  const source = tokenize(expected);
  if (!heard.length || !source.length) return { status: 'review_required', reason: 'empty' };
  if (heard.length > LIMIT || source.length > LIMIT) return { status: 'review_required', reason: 'too_long' };
  const a = source.map(comparisonKey);
  const b = heard.map(comparisonKey);
  if (a.some(x => !x) || b.some(x => !x)) return { status: 'review_required', reason: 'ambiguous' };
  const n = a.length, m = b.length;
  const dist = Array.from({ length: n + 1 }, () => new Uint16Array(m + 1));
  const paths = Array.from({ length: n + 1 }, () => new Uint8Array(m + 1));
  paths[0][0] = 1;
  for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
    if (!i && !j) continue;
    const options: [number, number][] = [];
    if (i && j) options.push([dist[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1), paths[i - 1][j - 1]]);
    if (i) options.push([dist[i - 1][j] + 1, paths[i - 1][j]]);
    if (j) options.push([dist[i][j - 1] + 1, paths[i][j - 1]]);
    const best = Math.min(...options.map(([cost]) => cost));
    dist[i][j] = best;
    paths[i][j] = Math.min(2, options.reduce((count, [cost, p]) => count + (cost === best ? p : 0), 0));
  }
  // Repeated words or alternate equally optimal explanations have no reliable location.
  if (paths[n][m] !== 1) return { status: 'review_required', reason: 'ambiguous' };
  if (dist[n][m] > Math.max(n, m) / 2) return { status: 'review_required', reason: 'low_overlap' };
  const differences: TextDifference[] = [];
  let i = n, j = m;
  while (i || j) {
    if (i && j && dist[i][j] === dist[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) {
      if (a[i - 1] !== b[j - 1]) differences.push({ kind: 'substitution', sourceIndex: i - 1, transcriptIndex: j - 1, source: source[i-1], heard: heard[j-1] });
      i--; j--;
    } else if (i && dist[i][j] === dist[i - 1][j] + 1) {
      differences.push({ kind: 'missing_word', sourceIndex: i - 1, source: source[i-1] }); i--;
    } else {
      differences.push({ kind: 'extra_word', transcriptIndex: j - 1, heard: heard[j-1] }); j--;
    }
  }
  differences.reverse();
  return { status: differences.length ? 'differences' : 'match', differences, estimate: Math.round((1 - dist[n][m] / Math.max(n, m)) * 100) };
}
