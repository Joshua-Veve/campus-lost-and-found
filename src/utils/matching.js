import { isItemArchived } from './archiving';

const STOPWORDS = new Set([
  'the',
  'and',
  'for',
  'with',
  'from',
  'that',
  'this',
  'near',
  'lost',
  'found',
  'item',
  'inside',
  'outside',
  'very',
  'small',
  'large',
]);

export function extractMeaningfulWords(title) {
  if (!title || typeof title !== 'string') return new Set();
  const tokens = title
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w));
  return new Set(tokens);
}

function datesWithinDays(dateA, dateB, maxDays = 7) {
  if (!dateA || !dateB) return false;
  const a = new Date(`${dateA}T00:00:00Z`).getTime();
  const b = new Date(`${dateB}T00:00:00Z`).getTime();
  if (Number.isNaN(a) || Number.isNaN(b)) return false;
  const diffDays = Math.abs(a - b) / (24 * 60 * 60 * 1000);
  return diffDays <= maxDays;
}

/**
 * Pure rule-based match scorer between two opposite-type campus items.
 * Weights: category (+3), location (+2), dates within 7 days (+2), shared title words (+1 each).
 */
export function scoreMatch(targetItem, candidate, nowMs = Date.now()) {
  if (!targetItem || !candidate) return 0;
  if (candidate.id && targetItem.id && candidate.id === targetItem.id) return 0;
  if (!candidate.type || candidate.type === targetItem.type) return 0;
  if (candidate.hidden) return 0;
  if (candidate.status !== 'lost' && candidate.status !== 'found') return 0;
  if (isItemArchived(candidate, nowMs)) return 0;

  let score = 0;

  if (targetItem.category && candidate.category === targetItem.category) {
    score += 3;
  }
  if (targetItem.location && candidate.location === targetItem.location) {
    score += 2;
  }
  if (datesWithinDays(targetItem.date, candidate.date, 7)) {
    score += 2;
  }

  const targetWords = extractMeaningfulWords(targetItem.title);
  const candidateWords = extractMeaningfulWords(candidate.title);
  for (const word of targetWords) {
    if (candidateWords.has(word)) {
      score += 1;
    }
  }

  return score;
}

export const MATCH_SCORE_THRESHOLD = 4;

/**
 * Returns up to 3 open, non-hidden, non-archived opposite-type matches with score >= 4.
 */
export function findPossibleMatches(targetItem, candidates = [], limit = 3, nowMs = Date.now()) {
  if (!targetItem) return [];
  if (targetItem.status !== 'lost' && targetItem.status !== 'found') return [];
  if (targetItem.hidden || isItemArchived(targetItem, nowMs)) return [];

  return candidates
    .map((candidate) => ({
      item: candidate,
      score: scoreMatch(targetItem, candidate, nowMs),
    }))
    .filter((entry) => entry.score >= MATCH_SCORE_THRESHOLD)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
