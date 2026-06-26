import type {
  Board,
  BoardExport,
  BoardStats,
  BoardWithContent,
  Card,
  Section,
} from '@/types';
import type {
  CreateBoardInput,
  CreateCardInput,
  CreateSectionInput,
  UpdateBoardInput,
  UpdateCardInput,
  UpdateSectionInput,
} from '@/lib/validation';

/**
 * Persistence contract for the entire app. The UI and route handlers depend
 * only on this interface — never on Supabase directly — so swapping the
 * backend (in-memory demo ⇄ Supabase ⇄ future Prisma) is a one-line change in
 * services/index.ts. Every method is async to keep the contract identical
 * regardless of implementation.
 */
export interface Repository {
  /* Boards */
  listBoards(): Promise<Board[]>;
  getBoard(boardId: string): Promise<Board | null>;
  getBoardWithContent(boardId: string): Promise<BoardWithContent | null>;
  createBoard(input: CreateBoardInput): Promise<Board>;
  updateBoard(boardId: string, input: UpdateBoardInput): Promise<Board>;
  deleteBoard(boardId: string): Promise<void>;
  duplicateBoard(boardId: string): Promise<Board>;
  reorderBoards(orderedIds: string[]): Promise<void>;

  /* Sections */
  createSection(input: CreateSectionInput): Promise<Section>;
  updateSection(sectionId: string, input: UpdateSectionInput): Promise<Section>;
  deleteSection(sectionId: string): Promise<void>;
  reorderSections(boardId: string, orderedIds: string[]): Promise<void>;

  /* Cards */
  createCard(input: CreateCardInput): Promise<Card>;
  updateCard(cardId: string, input: UpdateCardInput): Promise<Card>;
  deleteCard(cardId: string): Promise<void>;
  duplicateCard(cardId: string): Promise<Card>;
  moveCard(cardId: string, toSectionId: string, orderedIds: string[]): Promise<void>;

  /* Insights & data portability */
  getBoardStats(boardId: string): Promise<BoardStats>;
  getDashboardStats(): Promise<BoardStats>;
  exportBoard(boardId: string): Promise<BoardExport>;
  importBoard(data: BoardExport): Promise<Board>;
}
