/**
 * Domain types for the Kanban application.
 *
 * These mirror the database schema (see supabase/schema.sql) but are kept
 * independent of any persistence layer so the UI never depends on Supabase
 * directly. Collaboration-ready fields (userId, workspaceId, createdBy) are
 * present and nullable from day one — adding auth/teams later requires no
 * schema migration of the client types.
 */

export type SectionColor =
  | 'gray'
  | 'blue'
  | 'purple'
  | 'green'
  | 'orange'
  | 'pink'
  | 'yellow'
  | 'red'
  | 'teal';

export type CardPriority = 'none' | 'low' | 'medium' | 'high' | 'urgent';

export type SortMode = 'manual' | 'newest' | 'oldest' | 'alphabetical';

export type ArchiveFilter = 'active' | 'archived' | 'all';

export interface Label {
  id: string;
  name: string;
  color: SectionColor;
}

export interface ChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface Board {
  id: string;
  name: string;
  emoji: string | null;
  favorite: boolean;
  position: number;
  createdAt: string;
  updatedAt: string;
  // Collaboration-ready (nullable until auth lands)
  userId: string | null;
  workspaceId: string | null;
  createdBy: string | null;
}

export interface Section {
  id: string;
  boardId: string;
  title: string;
  color: SectionColor;
  collapsed: boolean;
  position: number;
  createdAt: string;
  updatedAt: string;
  userId: string | null;
  workspaceId: string | null;
  createdBy: string | null;
}

export interface Card {
  id: string;
  sectionId: string;
  boardId: string;
  title: string;
  description: string | null;
  position: number;
  archived: boolean;
  priority: CardPriority;
  dueDate: string | null;
  labels: Label[];
  checklist: ChecklistItem[];
  createdAt: string;
  updatedAt: string;
  userId: string | null;
  workspaceId: string | null;
  createdBy: string | null;
}

/** A board with its full section + card tree — the primary read model. */
export interface BoardWithContent extends Board {
  sections: SectionWithCards[];
}

export interface SectionWithCards extends Section {
  cards: Card[];
}

export interface BoardStats {
  totalCards: number;
  activeCards: number;
  archivedCards: number;
  doneCards: number;
  completionRate: number;
  byPriority: Record<CardPriority, number>;
  bySection: { sectionId: string; title: string; color: SectionColor; count: number }[];
  overdue: number;
  createdToday: number;
}

/** Shape used for JSON export/import (Trello-compatible-ish). */
export interface BoardExport {
  version: 1;
  exportedAt: string;
  board: Omit<Board, 'id' | 'createdAt' | 'updatedAt'>;
  sections: (Omit<Section, 'id' | 'boardId' | 'createdAt' | 'updatedAt'> & {
    cards: Omit<Card, 'id' | 'sectionId' | 'boardId' | 'createdAt' | 'updatedAt'>[];
  })[];
}
