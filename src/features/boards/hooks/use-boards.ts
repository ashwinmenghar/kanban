'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { queryKeys } from '@/lib/query-keys';
import type { Board, BoardExport } from '@/types';
import type { CreateBoardInput, UpdateBoardInput } from '@/lib/validation';
import { boardsApi } from '../api';

export function useBoards() {
  return useQuery({
    queryKey: queryKeys.boards,
    queryFn: boardsApi.list,
  });
}

export function useCreateBoard() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: CreateBoardInput) => boardsApi.create(input),
    onSuccess: (board) => {
      qc.invalidateQueries({ queryKey: queryKeys.boards });
      toast.success(`Board “${board.name}” created`);
    },
    onError: (err) => toast.error(err.message),
  });
}

export function useUpdateBoard() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ boardId, input }: { boardId: string; input: UpdateBoardInput }) =>
      boardsApi.update(boardId, input),
    onMutate: async ({ boardId, input }) => {
      await qc.cancelQueries({ queryKey: queryKeys.boards });
      const previous = qc.getQueryData<Board[]>(queryKeys.boards);
      qc.setQueryData<Board[]>(queryKeys.boards, (prev) =>
        prev?.map((b) => (b.id === boardId ? { ...b, ...input } : b)),
      );
      return { previous };
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(queryKeys.boards, ctx.previous);
      toast.error(err.message);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: queryKeys.boards }),
  });
}

export function useDeleteBoard() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (boardId: string) => boardsApi.remove(boardId),
    onMutate: async (boardId) => {
      await qc.cancelQueries({ queryKey: queryKeys.boards });
      const previous = qc.getQueryData<Board[]>(queryKeys.boards);
      qc.setQueryData<Board[]>(queryKeys.boards, (prev) => prev?.filter((b) => b.id !== boardId));
      return { previous };
    },
    onError: (err, _boardId, ctx) => {
      if (ctx?.previous) qc.setQueryData(queryKeys.boards, ctx.previous);
      toast.error(err.message);
    },
    onSuccess: () => toast.success('Board deleted'),
    onSettled: () => qc.invalidateQueries({ queryKey: queryKeys.boards }),
  });
}

export function useDuplicateBoard() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (boardId: string) => boardsApi.duplicate(boardId),
    onSuccess: (board) => {
      qc.invalidateQueries({ queryKey: queryKeys.boards });
      toast.success(`Duplicated to “${board.name}”`);
    },
    onError: (err) => toast.error(err.message),
  });
}

export function useReorderBoards() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (orderedIds: string[]) => boardsApi.reorder(orderedIds),
    onMutate: async (orderedIds) => {
      await qc.cancelQueries({ queryKey: queryKeys.boards });
      const previous = qc.getQueryData<Board[]>(queryKeys.boards);
      qc.setQueryData<Board[]>(queryKeys.boards, (prev) => {
        if (!prev) return prev;
        const byId = new Map(prev.map((b) => [b.id, b]));
        return orderedIds
          .map((id, index) => {
            const b = byId.get(id);
            return b ? { ...b, position: index } : undefined;
          })
          .filter((b): b is Board => Boolean(b));
      });
      return { previous };
    },
    onError: (_err, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(queryKeys.boards, ctx.previous);
    },
    onSettled: () => qc.invalidateQueries({ queryKey: queryKeys.boards }),
  });
}

export function useImportBoard() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (data: BoardExport) => boardsApi.importBoard(data),
    onSuccess: (board) => {
      qc.invalidateQueries({ queryKey: queryKeys.boards });
      toast.success(`Imported “${board.name}”`);
    },
    onError: (err) => toast.error(`Import failed: ${err.message}`),
  });
}
