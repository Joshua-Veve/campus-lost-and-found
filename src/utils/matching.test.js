import { describe, expect, it } from 'vitest';
import {
  MATCH_SCORE_THRESHOLD,
  extractMeaningfulWords,
  findPossibleMatches,
  scoreMatch,
} from './matching';

const NOW = new Date('2026-12-15T12:00:00Z').getTime();

const lostLaptop = {
  id: 'lost-1',
  type: 'lost',
  status: 'lost',
  hidden: false,
  category: 'electronics',
  location: 'Academic block',
  date: '2026-12-14',
  title: 'Silver MacBook Air charger',
  createdAt: NOW - 86400000,
};

describe('matching.js', () => {
  it('scores category (+3), location (+2), date within 7 days (+2), and shared words (+1 each)', () => {
    const foundLaptop = {
      id: 'found-1',
      type: 'found',
      status: 'found',
      hidden: false,
      category: 'electronics',
      location: 'Academic block',
      date: '2026-12-15',
      title: 'MacBook charger in A2',
      createdAt: NOW,
    };

    // category (3) + location (2) + date (2) + "macbook" (1) + "charger" (1) = 9
    expect(scoreMatch(lostLaptop, foundLaptop, NOW)).toBe(9);
  });

  it('ignores stopwords and words under 3 characters', () => {
    const words = extractMeaningfulWords('The lost item in A2 for my MacBook');
    expect(words.has('the')).toBe(false);
    expect(words.has('lost')).toBe(false);
    expect(words.has('in')).toBe(false);
    expect(words.has('a2')).toBe(false);
    expect(words.has('macbook')).toBe(true);
  });

  it('filters out candidates below the threshold of 4', () => {
    const weakCandidate = {
      id: 'found-weak',
      type: 'found',
      status: 'found',
      hidden: false,
      category: 'electronics', // +3 only
      location: 'Hostel B',
      date: '2026-11-01', // > 7 days
      title: 'Black wireless mouse',
      createdAt: NOW,
    };

    expect(scoreMatch(lostLaptop, weakCandidate, NOW)).toBe(3);
    expect(MATCH_SCORE_THRESHOLD).toBe(4);
    expect(findPossibleMatches(lostLaptop, [weakCandidate], 3, NOW)).toEqual([]);
  });

  it('excludes same-type, hidden, closed, and archived items and limits to top 3 sorted by score', () => {
    const candidates = [
      { ...lostLaptop, id: 'same-type' },
      {
        id: 'hidden-item',
        type: 'found',
        status: 'found',
        hidden: true,
        category: 'electronics',
        location: 'Academic block',
        date: '2026-12-14',
        title: 'Silver MacBook Air charger',
        createdAt: NOW,
      },
      {
        id: 'archived-item',
        type: 'found',
        status: 'found',
        hidden: false,
        category: 'electronics',
        location: 'Academic block',
        date: '2026-12-14',
        title: 'Silver MacBook Air charger',
        createdAt: NOW - 70 * 86400000, // > 60 days
      },
      {
        id: 'match-mid',
        type: 'found',
        status: 'found',
        hidden: false,
        category: 'electronics',
        location: 'Library',
        date: '2026-12-12',
        title: 'Laptop charger',
        createdAt: NOW,
      },
      {
        id: 'match-high',
        type: 'found',
        status: 'found',
        hidden: false,
        category: 'electronics',
        location: 'Academic block',
        date: '2026-12-14',
        title: 'Silver MacBook Air charger',
        createdAt: NOW,
      },
      {
        id: 'match-low',
        type: 'found',
        status: 'found',
        hidden: false,
        category: 'electronics',
        location: 'Academic block',
        date: '2026-11-01',
        title: 'USB cable',
        createdAt: NOW,
      },
      {
        id: 'match-extra',
        type: 'found',
        status: 'found',
        hidden: false,
        category: 'electronics',
        location: 'Hostel A',
        date: '2026-12-14',
        title: 'Apple charger',
        createdAt: NOW,
      },
    ];

    const results = findPossibleMatches(lostLaptop, candidates, 3, NOW);
    expect(results).toHaveLength(3);
    expect(results[0].item.id).toBe('match-high');
    expect(results[1].item.id).toBe('match-mid');
    expect(results[2].item.id).toBe('match-extra');
  });
});
