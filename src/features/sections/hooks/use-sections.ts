'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { queryKeys } from '@/lib/query-keys';
import type { BoardWithContent, SectionColor, SectionWithCards } from '@/types';
import type { CreateSectionInput, UpdateSectionInput } from '@/lib/validation';
import { getCachedBoard, mapSection, patchBoard, reindex } from '@/features/board-view/lib/cache';
import { sectionsApi } from '../api';

function invalidate(qc: ReturnType<typeof useQueryClient>, boardId: string) {
  qc.invalidateQueries({ queryKey: queryKeys.boardContent(boardId) });
  qc.invalidateQueries({ queryKey: queryKeys.boardStats(boardId) });
}

export function useCreateSection(boardId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: Omit<CreateSectionInput, 'boardId'>) =>
      sectionsApi.create({ ...input, boardId }),
    onMutate: async (input) => {
      await qc.cancelQueries({ queryKey: queryKeys.boardContent(boardId) });
      const previous = getCachedBoard(qc, boardId);
      const tempId = `temp-${Math.round(performance.now())}`;
      patchBoard(qc, boardId, (board) => ({
        ...board,
        sections: [
          ...board.sections,
          {
            id: tempId,
            boardId,
            title: input.title,
            color: (input.color ?? 'gray') as SectionColor,
            collapsed: false,
            position: board.sections.length,
            createdAt: new Date().toISOString(),
            updatedAt: new Date().toISOString(),
            userId: null,
            workspaceId: null,
            createdBy: null,
            cards: [],
          } satisfies SectionWithCards,
        ],
      }));
      return { previous };
    },
    onError: (err, _input, ctx) => {
      if (ctx?.previous) qc.setQueryData(queryKeys.boardContent(boardId), ctx.previous);
      toast.error(err.message);
    },
    onSettled: () => invalidate(qc, boardId),
  });
}

export function useUpdateSection(boardId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ sectionId, input }: { sectionId: string; input: UpdateSectionInput }) =>
      sectionsApi.update(sectionId, input),
    onMutate: async ({ sectionId, input }) => {
      await qc.cancelQueries({ queryKey: queryKeys.boardContent(boardId) });
      const previous = getCachedBoard(qc, boardId);
      patchBoard(qc, boardId, (board) =>
        mapSection(board, sectionId, (s) => ({ ...s, ...input })),
      );
      return { previous };
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(queryKeys.boardContent(boardId), ctx.previous);
      toast.error(err.message);
    },
    onSettled: () => invalidate(qc, boardId),
  });
}

export function useDeleteSection(boardId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (sectionId: string) => sectionsApi.remove(sectionId),
    onMutate: async (sectionId) => {
      await qc.cancelQueries({ queryKey: queryKeys.boardContent(boardId) });
      const previous = getCachedBoard(qc, boardId);
      patchBoard(qc, boardId, (board) => ({
        ...board,
        sections: reindex(board.sections.filter((s) => s.id !== sectionId)),
      }));
      return { previous };
    },
    onError: (err, _sectionId, ctx) => {
      if (ctx?.previous) qc.setQueryData(queryKeys.boardContent(boardId), ctx.previous);
      toast.error(err.message);
    },
    onSuccess: () => toast.success('Section deleted'),
    onSettled: () => invalidate(qc, boardId),
  });
}

export function useReorderSections(boardId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (orderedIds: string[]) => sectionsApi.reorder(boardId, orderedIds),
    onMutate: async (orderedIds) => {
      await qc.cancelQueries({ queryKey: queryKeys.boardContent(boardId) });
      const previous = getCachedBoard(qc, boardId);
      patchBoard(qc, boardId, (board) => {
        const byId = new Map(board.sections.map((s) => [s.id, s]));
        const next = orderedIds
          .map((id) => byId.get(id))
          .filter((s): s is BoardWithContent['sections'][number] => Boolean(s));
        return { ...board, sections: reindex(next) };
      });
      return { previous };
    },
    onError: (err, _vars, ctx) => {
      if (ctx?.previous) qc.setQueryData(queryKeys.boardContent(boardId), ctx.previous);
      toast.error(err.message);
    },
    onSettled: () => invalidate(qc, boardId),
  });
}
