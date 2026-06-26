import type { Card, CardPriority, SortMode } from '@/types';
import { sortBy } from './array';

/** Apply a non-manual sort mode to a list of cards. Manual returns as-is. */
export function sortCards(cards: readonly Card[], mode: SortMode): Card[] {
  switch (mode) {
    case 'newest':
      return sortBy(cards, (a, b) => +new Date(b.createdAt) - +new Date(a.createdAt));
    case 'oldest':
      return sortBy(cards, (a, b) => +new Date(a.createdAt) - +new Date(b.createdAt));
    case 'alphabetical':
      return sortBy(cards, (a, b) => a.title.localeCompare(b.title));
    case 'manual':
    default:
      return sortBy(cards, (a, b) => a.position - b.position);
  }
}

export function matchesSearch(card: Card, query: string): boolean {
  if (!query.trim()) return true;
  const q = query.toLowerCase();
  return (
    card.title.toLowerCase().includes(q) ||
    (card.description?.toLowerCase().includes(q) ?? false) ||
    card.labels.some((l) => l.name.toLowerCase().includes(q))
  );
}

export const PRIORITY_RANK: Record<CardPriority, number> = {
  none: 0,
  low: 1,
  medium: 2,
  high: 3,
  urgent: 4,
};
