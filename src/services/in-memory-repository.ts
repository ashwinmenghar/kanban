import { nanoid } from 'nanoid';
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
import { DEFAULT_SECTIONS } from '@/lib/constants';
import type { Repository } from './repository';
import { computeStats } from './stats';
import { seedData } from './seed';

interface Store {
  boards: Board[];
  sections: Section[];
  cards: Card[];
}

/**
 * Survive Next.js dev hot-reloads by stashing the store on globalThis.
 * In production this is a per-server-instance store (demo mode).
 */
const globalForStore = globalThis as unknown as { __kanbanStore?: Store };

function getStore(): Store {
  if (!globalForStore.__kanbanStore) {
    globalForStore.__kanbanStore = seedData();
  }
  return globalForStore.__kanbanStore;
}

function now(): string {
  return new Date().toISOString();
}

function clone<T>(value: T): T {
  return structuredClone(value);
}

export class InMemoryRepository implements Repository {
  private get store() {
    return getStore();
  }

  /* ------------------------------ Boards ------------------------------ */

  async listBoards(): Promise<Board[]> {
    return clone(this.store.boards.slice().sort((a, b) => a.position - b.position));
  }

  async getBoard(boardId: string): Promise<Board | null> {
    return clone(this.store.boards.find((b) => b.id === boardId) ?? null);
  }

  private hydrate(board: Board): BoardWithContent {
    const sections = this.store.sections
      .filter((s) => s.boardId === board.id)
      .sort((a, b) => a.position - b.position)
      .map((section) => ({
        ...section,
        cards: this.store.cards
          .filter((c) => c.sectionId === section.id)
          .sort((a, b) => a.position - b.position),
      }));
    return { ...board, sections };
  }

  async getBoardWithContent(boardId: string): Promise<BoardWithContent | null> {
    const board = this.store.boards.find((b) => b.id === boardId);
    if (!board) return null;
    return clone(this.hydrate(board));
  }

  async createBoard(input: CreateBoardInput): Promise<Board> {
    const ts = now();
    const board: Board = {
      id: nanoid(),
      name: input.name,
      emoji: input.emoji ?? null,
      favorite: false,
      position: this.store.boards.length,
      createdAt: ts,
      updatedAt: ts,
      userId: null,
      workspaceId: null,
      createdBy: null,
    };
    this.store.boards.push(board);

    // Seed with default sections so a new board isn't empty.
    DEFAULT_SECTIONS.forEach((s, i) => {
      this.store.sections.push({
        id: nanoid(),
        boardId: board.id,
        title: s.title,
        color: s.color,
        collapsed: false,
        position: i,
        createdAt: ts,
        updatedAt: ts,
        userId: null,
        workspaceId: null,
        createdBy: null,
      });
    });

    return clone(board);
  }

  async updateBoard(boardId: string, input: UpdateBoardInput): Promise<Board> {
    const board = this.store.boards.find((b) => b.id === boardId);
    if (!board) throw new Error('Board not found');
    if (input.name !== undefined) board.name = input.name;
    if (input.emoji !== undefined) board.emoji = input.emoji;
    if (input.favorite !== undefined) board.favorite = input.favorite;
    board.updatedAt = now();
    return clone(board);
  }

  async deleteBoard(boardId: string): Promise<void> {
    this.store.boards = this.store.boards.filter((b) => b.id !== boardId);
    const sectionIds = this.store.sections.filter((s) => s.boardId === boardId).map((s) => s.id);
    this.store.sections = this.store.sections.filter((s) => s.boardId !== boardId);
    this.store.cards = this.store.cards.filter((c) => !sectionIds.includes(c.sectionId));
  }

  async duplicateBoard(boardId: string): Promise<Board> {
    const source = this.store.boards.find((b) => b.id === boardId);
    if (!source) throw new Error('Board not found');
    const ts = now();
    const newBoard: Board = {
      ...clone(source),
      id: nanoid(),
      name: `${source.name} (copy)`,
      favorite: false,
      position: this.store.boards.length,
      createdAt: ts,
      updatedAt: ts,
    };
    this.store.boards.push(newBoard);

    const sections = this.store.sections
      .filter((s) => s.boardId === boardId)
      .sort((a, b) => a.position - b.position);

    for (const section of sections) {
      const newSectionId = nanoid();
      this.store.sections.push({
        ...clone(section),
        id: newSectionId,
        boardId: newBoard.id,
        createdAt: ts,
        updatedAt: ts,
      });
      const cards = this.store.cards
        .filter((c) => c.sectionId === section.id)
        .sort((a, b) => a.position - b.position);
      for (const card of cards) {
        this.store.cards.push({
          ...clone(card),
          id: nanoid(),
          sectionId: newSectionId,
          boardId: newBoard.id,
          createdAt: ts,
          updatedAt: ts,
        });
      }
    }
    return clone(newBoard);
  }

  async reorderBoards(orderedIds: string[]): Promise<void> {
    orderedIds.forEach((id, index) => {
      const board = this.store.boards.find((b) => b.id === id);
      if (board) board.position = index;
    });
  }

  /* ----------------------------- Sections ----------------------------- */

  async createSection(input: CreateSectionInput): Promise<Section> {
    const ts = now();
    const position = this.store.sections.filter((s) => s.boardId === input.boardId).length;
    const section: Section = {
      id: nanoid(),
      boardId: input.boardId,
      title: input.title,
      color: input.color ?? 'gray',
      collapsed: false,
      position,
      createdAt: ts,
      updatedAt: ts,
      userId: null,
      workspaceId: null,
      createdBy: null,
    };
    this.store.sections.push(section);
    return clone(section);
  }

  async updateSection(sectionId: string, input: UpdateSectionInput): Promise<Section> {
    const section = this.store.sections.find((s) => s.id === sectionId);
    if (!section) throw new Error('Section not found');
    if (input.title !== undefined) section.title = input.title;
    if (input.color !== undefined) section.color = input.color;
    if (input.collapsed !== undefined) section.collapsed = input.collapsed;
    section.updatedAt = now();
    return clone(section);
  }

  async deleteSection(sectionId: string): Promise<void> {
    this.store.sections = this.store.sections.filter((s) => s.id !== sectionId);
    this.store.cards = this.store.cards.filter((c) => c.sectionId !== sectionId);
  }

  async reorderSections(_boardId: string, orderedIds: string[]): Promise<void> {
    orderedIds.forEach((id, index) => {
      const section = this.store.sections.find((s) => s.id === id);
      if (section) section.position = index;
    });
  }

  /* ------------------------------ Cards ------------------------------ */

  async createCard(input: CreateCardInput): Promise<Card> {
    const ts = now();
    const position = this.store.cards.filter((c) => c.sectionId === input.sectionId).length;
    const card: Card = {
      id: nanoid(),
      sectionId: input.sectionId,
      boardId: input.boardId,
      title: input.title,
      description: input.description ?? null,
      position,
      archived: false,
      priority: input.priority ?? 'none',
      dueDate: input.dueDate ?? null,
      labels: [],
      checklist: [],
      createdAt: ts,
      updatedAt: ts,
      userId: null,
      workspaceId: null,
      createdBy: null,
    };
    this.store.cards.push(card);
    return clone(card);
  }

  async updateCard(cardId: string, input: UpdateCardInput): Promise<Card> {
    const card = this.store.cards.find((c) => c.id === cardId);
    if (!card) throw new Error('Card not found');
    if (input.title !== undefined) card.title = input.title;
    if (input.description !== undefined) card.description = input.description;
    if (input.priority !== undefined) card.priority = input.priority;
    if (input.dueDate !== undefined) card.dueDate = input.dueDate;
    if (input.archived !== undefined) card.archived = input.archived;
    if (input.labels !== undefined) card.labels = input.labels;
    if (input.checklist !== undefined) card.checklist = input.checklist;
    card.updatedAt = now();
    return clone(card);
  }

  async deleteCard(cardId: string): Promise<void> {
    this.store.cards = this.store.cards.filter((c) => c.id !== cardId);
  }

  async duplicateCard(cardId: string): Promise<Card> {
    const source = this.store.cards.find((c) => c.id === cardId);
    if (!source) throw new Error('Card not found');
    const ts = now();
    // Insert right after the source card, then renumber the section.
    const sectionCards = this.store.cards
      .filter((c) => c.sectionId === source.sectionId)
      .sort((a, b) => a.position - b.position);
    const copy: Card = {
      ...clone(source),
      id: nanoid(),
      title: `${source.title} (copy)`,
      createdAt: ts,
      updatedAt: ts,
    };
    const idx = sectionCards.findIndex((c) => c.id === cardId);
    sectionCards.splice(idx + 1, 0, copy);
    sectionCards.forEach((c, i) => (c.position = i));
    this.store.cards.push(copy);
    return clone(copy);
  }

  async moveCard(cardId: string, toSectionId: string, orderedIds: string[]): Promise<void> {
    const card = this.store.cards.find((c) => c.id === cardId);
    if (!card) throw new Error('Card not found');
    const fromSectionId = card.sectionId;
    card.sectionId = toSectionId;
    card.updatedAt = now();

    // Renumber destination section by the provided order.
    orderedIds.forEach((id, index) => {
      const c = this.store.cards.find((x) => x.id === id);
      if (c) c.position = index;
    });

    // Compact the source section if the card left it.
    if (fromSectionId !== toSectionId) {
      this.store.cards
        .filter((c) => c.sectionId === fromSectionId)
        .sort((a, b) => a.position - b.position)
        .forEach((c, i) => (c.position = i));
    }
  }

  /* --------------------------- Insights / IO --------------------------- */

  async getBoardStats(boardId: string): Promise<BoardStats> {
    const board = await this.getBoardWithContent(boardId);
    return computeStats(board ? [board] : []);
  }

  async getDashboardStats(): Promise<BoardStats> {
    const boards = await Promise.all(
      this.store.boards.map((b) => this.getBoardWithContent(b.id)),
    );
    return computeStats(boards.filter((b): b is BoardWithContent => b !== null));
  }

  async exportBoard(boardId: string): Promise<BoardExport> {
    const board = await this.getBoardWithContent(boardId);
    if (!board) throw new Error('Board not found');
    return {
      version: 1,
      exportedAt: now(),
      board: {
        name: board.name,
        emoji: board.emoji,
        favorite: board.favorite,
        position: board.position,
        userId: board.userId,
        workspaceId: board.workspaceId,
        createdBy: board.createdBy,
      },
      sections: board.sections.map((s) => ({
        title: s.title,
        color: s.color,
        collapsed: s.collapsed,
        position: s.position,
        userId: s.userId,
        workspaceId: s.workspaceId,
        createdBy: s.createdBy,
        cards: s.cards.map((c) => ({
          title: c.title,
          description: c.description,
          position: c.position,
          archived: c.archived,
          priority: c.priority,
          dueDate: c.dueDate,
          labels: c.labels,
          checklist: c.checklist,
          userId: c.userId,
          workspaceId: c.workspaceId,
          createdBy: c.createdBy,
        })),
      })),
    };
  }

  async importBoard(data: BoardExport): Promise<Board> {
    const ts = now();
    const board: Board = {
      id: nanoid(),
      name: data.board.name,
      emoji: data.board.emoji,
      favorite: data.board.favorite,
      position: this.store.boards.length,
      createdAt: ts,
      updatedAt: ts,
      userId: data.board.userId,
      workspaceId: data.board.workspaceId,
      createdBy: data.board.createdBy,
    };
    this.store.boards.push(board);

    data.sections
      .slice()
      .sort((a, b) => a.position - b.position)
      .forEach((s, si) => {
        const sectionId = nanoid();
        this.store.sections.push({
          id: sectionId,
          boardId: board.id,
          title: s.title,
          color: s.color,
          collapsed: s.collapsed,
          position: si,
          createdAt: ts,
          updatedAt: ts,
          userId: s.userId,
          workspaceId: s.workspaceId,
          createdBy: s.createdBy,
        });
        s.cards
          .slice()
          .sort((a, b) => a.position - b.position)
          .forEach((c, ci) => {
            this.store.cards.push({
              id: nanoid(),
              sectionId,
              boardId: board.id,
              title: c.title,
              description: c.description,
              position: ci,
              archived: c.archived,
              priority: c.priority,
              dueDate: c.dueDate,
              labels: c.labels,
              checklist: c.checklist,
              createdAt: ts,
              updatedAt: ts,
              userId: c.userId,
              workspaceId: c.workspaceId,
              createdBy: c.createdBy,
            });
          });
      });

    return clone(board);
  }
}
