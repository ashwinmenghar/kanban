import type { SupabaseClient } from '@supabase/supabase-js';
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
import { getSupabaseServerClient } from '@/lib/supabase/server';
import type { BoardRow, CardRow, SectionRow } from '@/lib/supabase/types';
import type { Repository } from './repository';
import { computeStats } from './stats';

/* ----------------------------- Row mappers ----------------------------- */

function toBoard(r: BoardRow): Board {
  return {
    id: r.id,
    name: r.name,
    emoji: r.emoji,
    favorite: r.favorite,
    position: r.position,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    userId: r.user_id,
    workspaceId: r.workspace_id,
    createdBy: r.created_by,
  };
}

function toSection(r: SectionRow): Section {
  return {
    id: r.id,
    boardId: r.board_id,
    title: r.title,
    color: r.color,
    collapsed: r.collapsed,
    position: r.position,
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    userId: r.user_id,
    workspaceId: r.workspace_id,
    createdBy: r.created_by,
  };
}

function toCard(r: CardRow): Card {
  return {
    id: r.id,
    sectionId: r.section_id,
    boardId: r.board_id,
    title: r.title,
    description: r.description,
    position: r.position,
    archived: r.archived,
    priority: r.priority,
    dueDate: r.due_date,
    labels: r.labels ?? [],
    checklist: r.checklist ?? [],
    createdAt: r.created_at,
    updatedAt: r.updated_at,
    userId: r.user_id,
    workspaceId: r.workspace_id,
    createdBy: r.created_by,
  };
}

/** Throws a clean Error from a Supabase error response. */
function check<T>(data: T | null, error: { message: string } | null, what: string): T {
  if (error) throw new Error(`${what}: ${error.message}`);
  if (data === null) throw new Error(`${what}: not found`);
  return data;
}

export class SupabaseRepository implements Repository {
  private db: SupabaseClient;

  constructor(client?: SupabaseClient) {
    this.db = client ?? getSupabaseServerClient();
  }

  /* ------------------------------ Boards ------------------------------ */

  async listBoards(): Promise<Board[]> {
    const { data, error } = await this.db.from('boards').select('*').order('position');
    return check(data, error, 'listBoards').map(toBoard);
  }

  async getBoard(boardId: string): Promise<Board | null> {
    const { data, error } = await this.db
      .from('boards')
      .select('*')
      .eq('id', boardId)
      .maybeSingle();
    if (error) throw new Error(`getBoard: ${error.message}`);
    return data ? toBoard(data) : null;
  }

  async getBoardWithContent(boardId: string): Promise<BoardWithContent | null> {
    const board = await this.getBoard(boardId);
    if (!board) return null;

    const [{ data: sectionRows, error: sErr }, { data: cardRows, error: cErr }] =
      await Promise.all([
        this.db.from('sections').select('*').eq('board_id', boardId).order('position'),
        this.db.from('cards').select('*').eq('board_id', boardId).order('position'),
      ]);
    if (sErr) throw new Error(`getBoardWithContent.sections: ${sErr.message}`);
    if (cErr) throw new Error(`getBoardWithContent.cards: ${cErr.message}`);

    const cards = (cardRows ?? []).map(toCard);
    const sections = (sectionRows ?? []).map((s) => ({
      ...toSection(s),
      cards: cards
        .filter((c) => c.sectionId === s.id)
        .sort((a, b) => a.position - b.position),
    }));

    return { ...board, sections };
  }

  async createBoard(input: CreateBoardInput): Promise<Board> {
    const { data: count } = await this.db.from('boards').select('id', { count: 'exact', head: true });
    void count;
    const { data, error } = await this.db
      .from('boards')
      .insert({ name: input.name, emoji: input.emoji ?? null })
      .select('*')
      .single();
    const board = toBoard(check(data, error, 'createBoard'));

    // Seed default sections.
    await this.db.from('sections').insert(
      DEFAULT_SECTIONS.map((s, i) => ({
        board_id: board.id,
        title: s.title,
        color: s.color,
        position: i,
      })),
    );
    return board;
  }

  async updateBoard(boardId: string, input: UpdateBoardInput): Promise<Board> {
    const patch: Record<string, unknown> = { updated_at: new Date().toISOString() };
    if (input.name !== undefined) patch.name = input.name;
    if (input.emoji !== undefined) patch.emoji = input.emoji;
    if (input.favorite !== undefined) patch.favorite = input.favorite;
    const { data, error } = await this.db
      .from('boards')
      .update(patch)
      .eq('id', boardId)
      .select('*')
      .single();
    return toBoard(check(data, error, 'updateBoard'));
  }

  async deleteBoard(boardId: string): Promise<void> {
    // ON DELETE CASCADE removes sections + cards.
    const { error } = await this.db.from('boards').delete().eq('id', boardId);
    if (error) throw new Error(`deleteBoard: ${error.message}`);
  }

  async duplicateBoard(boardId: string): Promise<Board> {
    const source = await this.getBoardWithContent(boardId);
    if (!source) throw new Error('duplicateBoard: not found');
    const exported: BoardExport = {
      version: 1,
      exportedAt: new Date().toISOString(),
      board: {
        name: `${source.name} (copy)`,
        emoji: source.emoji,
        favorite: false,
        position: source.position,
        userId: source.userId,
        workspaceId: source.workspaceId,
        createdBy: source.createdBy,
      },
      sections: source.sections.map((s) => ({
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
    return this.importBoard(exported);
  }

  async reorderBoards(orderedIds: string[]): Promise<void> {
    await Promise.all(
      orderedIds.map((id, index) =>
        this.db.from('boards').update({ position: index }).eq('id', id),
      ),
    );
  }

  /* ----------------------------- Sections ----------------------------- */

  async createSection(input: CreateSectionInput): Promise<Section> {
    const { count } = await this.db
      .from('sections')
      .select('id', { count: 'exact', head: true })
      .eq('board_id', input.boardId);
    const { data, error } = await this.db
      .from('sections')
      .insert({
        board_id: input.boardId,
        title: input.title,
        color: input.color ?? 'gray',
        position: count ?? 0,
      })
      .select('*')
      .single();
    return toSection(check(data, error, 'createSection'));
  }

  async updateSection(sectionId: string, input: UpdateSectionInput): Promise<Section> {
    const patch: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (input.title !== undefined) patch.title = input.title;
    if (input.color !== undefined) patch.color = input.color;
    if (input.collapsed !== undefined) patch.collapsed = input.collapsed;
    const { data, error } = await this.db
      .from('sections')
      .update(patch)
      .eq('id', sectionId)
      .select('*')
      .single();
    return toSection(check(data, error, 'updateSection'));
  }

  async deleteSection(sectionId: string): Promise<void> {
    const { error } = await this.db.from('sections').delete().eq('id', sectionId);
    if (error) throw new Error(`deleteSection: ${error.message}`);
  }

  async reorderSections(_boardId: string, orderedIds: string[]): Promise<void> {
    await Promise.all(
      orderedIds.map((id, index) =>
        this.db.from('sections').update({ position: index }).eq('id', id),
      ),
    );
  }

  /* ------------------------------ Cards ------------------------------ */

  async createCard(input: CreateCardInput): Promise<Card> {
    const { count } = await this.db
      .from('cards')
      .select('id', { count: 'exact', head: true })
      .eq('section_id', input.sectionId);
    const { data, error } = await this.db
      .from('cards')
      .insert({
        section_id: input.sectionId,
        board_id: input.boardId,
        title: input.title,
        description: input.description ?? null,
        priority: input.priority ?? 'none',
        due_date: input.dueDate ?? null,
        position: count ?? 0,
        labels: [],
        checklist: [],
      })
      .select('*')
      .single();
    return toCard(check(data, error, 'createCard'));
  }

  async updateCard(cardId: string, input: UpdateCardInput): Promise<Card> {
    const patch: Record<string, unknown> = {
      updated_at: new Date().toISOString(),
    };
    if (input.title !== undefined) patch.title = input.title;
    if (input.description !== undefined) patch.description = input.description;
    if (input.priority !== undefined) patch.priority = input.priority;
    if (input.dueDate !== undefined) patch.due_date = input.dueDate;
    if (input.archived !== undefined) patch.archived = input.archived;
    if (input.labels !== undefined) patch.labels = input.labels;
    if (input.checklist !== undefined) patch.checklist = input.checklist;
    const { data, error } = await this.db
      .from('cards')
      .update(patch)
      .eq('id', cardId)
      .select('*')
      .single();
    return toCard(check(data, error, 'updateCard'));
  }

  async deleteCard(cardId: string): Promise<void> {
    const { error } = await this.db.from('cards').delete().eq('id', cardId);
    if (error) throw new Error(`deleteCard: ${error.message}`);
  }

  async duplicateCard(cardId: string): Promise<Card> {
    const { data: src, error } = await this.db
      .from('cards')
      .select('*')
      .eq('id', cardId)
      .single();
    const source = toCard(check(src, error, 'duplicateCard'));

    // Shift everything after the source down by one to make room.
    const { data: siblings } = await this.db
      .from('cards')
      .select('id, position')
      .eq('section_id', source.sectionId)
      .gt('position', source.position);
    await Promise.all(
      (siblings ?? []).map((s) =>
        this.db.from('cards').update({ position: s.position + 1 }).eq('id', s.id),
      ),
    );

    const { data, error: insErr } = await this.db
      .from('cards')
      .insert({
        section_id: source.sectionId,
        board_id: source.boardId,
        title: `${source.title} (copy)`,
        description: source.description,
        priority: source.priority,
        due_date: source.dueDate,
        archived: source.archived,
        labels: source.labels,
        checklist: source.checklist,
        position: source.position + 1,
      })
      .select('*')
      .single();
    return toCard(check(data, insErr, 'duplicateCard.insert'));
  }

  async moveCard(cardId: string, toSectionId: string, orderedIds: string[]): Promise<void> {
    const { error: moveErr } = await this.db
      .from('cards')
      .update({ section_id: toSectionId, updated_at: new Date().toISOString() })
      .eq('id', cardId);
    if (moveErr) throw new Error(`moveCard: ${moveErr.message}`);

    await Promise.all(
      orderedIds.map((id, index) =>
        this.db.from('cards').update({ position: index }).eq('id', id),
      ),
    );
  }

  /* --------------------------- Insights / IO --------------------------- */

  async getBoardStats(boardId: string): Promise<BoardStats> {
    const board = await this.getBoardWithContent(boardId);
    return computeStats(board ? [board] : []);
  }

  async getDashboardStats(): Promise<BoardStats> {
    const boards = await this.listBoards();
    const hydrated = await Promise.all(boards.map((b) => this.getBoardWithContent(b.id)));
    return computeStats(hydrated.filter((b): b is BoardWithContent => b !== null));
  }

  async exportBoard(boardId: string): Promise<BoardExport> {
    const board = await this.getBoardWithContent(boardId);
    if (!board) throw new Error('exportBoard: not found');
    return {
      version: 1,
      exportedAt: new Date().toISOString(),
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
    const { data: boardRow, error } = await this.db
      .from('boards')
      .insert({
        name: data.board.name,
        emoji: data.board.emoji,
        favorite: data.board.favorite,
      })
      .select('*')
      .single();
    const board = toBoard(check(boardRow, error, 'importBoard'));

    const sections = data.sections.slice().sort((a, b) => a.position - b.position);
    for (const [si, s] of sections.entries()) {
      const { data: sectionRow, error: sErr } = await this.db
        .from('sections')
        .insert({
          board_id: board.id,
          title: s.title,
          color: s.color,
          collapsed: s.collapsed,
          position: si,
        })
        .select('*')
        .single();
      const section = toSection(check(sectionRow, sErr, 'importBoard.section'));

      const cards = s.cards.slice().sort((a, b) => a.position - b.position);
      if (cards.length > 0) {
        await this.db.from('cards').insert(
          cards.map((c, ci) => ({
            section_id: section.id,
            board_id: board.id,
            title: c.title,
            description: c.description,
            position: ci,
            archived: c.archived,
            priority: c.priority,
            due_date: c.dueDate,
            labels: c.labels,
            checklist: c.checklist,
          })),
        );
      }
    }
    return board;
  }
}
