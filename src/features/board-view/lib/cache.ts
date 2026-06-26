import type { QueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-keys';
import type { BoardWithContent, Card, Section } from '@/types';

type ContentUpdater = (board: BoardWithContent) => BoardWithContent;

/** Read the cached hydrated board (or undefined). */
export function getCachedBoard(
  qc: QueryClient,
  boardId: string,
): BoardWithContent | undefined {
  return qc.getQueryData<BoardWithContent>(queryKeys.boardContent(boardId));
}

/** Apply an immutable update to the cached hydrated board. */
export function patchBoard(qc: QueryClient, boardId: string, updater: ContentUpdater) {
  qc.setQueryData<BoardWithContent>(queryKeys.boardContent(boardId), (prev) =>
    prev ? updater(prev) : prev,
  );
}

export function mapSections(
  board: BoardWithContent,
  fn: (section: BoardWithContent['sections'][number]) => BoardWithContent['sections'][number],
): BoardWithContent {
  return { ...board, sections: board.sections.map(fn) };
}

export function mapSection(
  board: BoardWithContent,
  sectionId: string,
  fn: (section: BoardWithContent['sections'][number]) => BoardWithContent['sections'][number],
): BoardWithContent {
  return mapSections(board, (s) => (s.id === sectionId ? fn(s) : s));
}

export function updateCardInBoard(
  board: BoardWithContent,
  cardId: string,
  fn: (card: Card) => Card,
): BoardWithContent {
  return mapSections(board, (s) => ({
    ...s,
    cards: s.cards.map((c) => (c.id === cardId ? fn(c) : c)),
  }));
}

export function findCard(board: BoardWithContent, cardId: string): Card | undefined {
  for (const s of board.sections) {
    const card = s.cards.find((c) => c.id === cardId);
    if (card) return card;
  }
  return undefined;
}

export function reindex<T extends { position: number }>(items: T[]): T[] {
  return items.map((item, index) => ({ ...item, position: index }));
}

export type { Section };
