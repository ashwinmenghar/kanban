import { fetchJson } from '@/lib/utils';
import type { Board, BoardExport, BoardWithContent } from '@/types';
import type { CreateBoardInput, UpdateBoardInput } from '@/lib/validation';

export const boardsApi = {
  list: () => fetchJson<Board[]>('/api/boards'),

  getContent: (boardId: string) =>
    fetchJson<BoardWithContent>(`/api/boards/${boardId}?content=1`),

  create: (input: CreateBoardInput) =>
    fetchJson<Board>('/api/boards', { method: 'POST', body: JSON.stringify(input) }),

  update: (boardId: string, input: UpdateBoardInput) =>
    fetchJson<Board>(`/api/boards/${boardId}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    }),

  remove: (boardId: string) =>
    fetchJson<void>(`/api/boards/${boardId}`, { method: 'DELETE' }),

  duplicate: (boardId: string) =>
    fetchJson<Board>(`/api/boards/${boardId}/duplicate`, { method: 'POST' }),

  reorder: (orderedIds: string[]) =>
    fetchJson<void>('/api/boards/reorder', {
      method: 'POST',
      body: JSON.stringify({ orderedIds }),
    }),

  importBoard: (data: BoardExport) =>
    fetchJson<Board>('/api/import', { method: 'POST', body: JSON.stringify(data) }),
};
