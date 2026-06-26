'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import { queryKeys } from '@/lib/query-keys';
import type { Card, SectionWithCards } from '@/types';
import type { CreateCardInput, UpdateCardInput } from '@/lib/validation';
import {
  getCachedBoard,
  mapSection,
  patchBoard,
  reindex,
  updateCardInBoard,
} from '@/features/board-view/lib/cache';
import { cardsApi } from '../api';

function invalidate(qc: ReturnType<typeof useQueryClient>, boardId: string) {
  qc.invalidateQueries({ queryKey: queryKeys.boardContent(boardId) });
  qc.invalidateQueries({ queryKey: queryKeys.boardStats(boardId) });
}

export function useCreateCard(boardId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (input: Omit<CreateCardInput, 'boardId'>) =>
      cardsApi.create({ ...input, boardId }),
    onMutate: async (input) => {
      await qc.cancelQueries({ queryKey: queryKeys.boardContent(boardId) });
      const previous = getCachedBoard(qc, boardId);
      const now = new Date().toISOString();
      const optimistic: Card = {
        id: `temp-${Math.round(performance.now())}`,
        sectionId: input.sectionId,
        boardId,
        title: input.title,
        description: input.description ?? null,
        position: 0,
        archived: false,
        priority: input.priority ?? 'none',
        dueDate: input.dueDate ?? null,
        labels: [],
        checklist: [],
        createdAt: now,
        updatedAt: now,
        userId: null,
        workspaceId: null,
        createdBy: null,
      };
      patchBoard(qc, boardId, (board) =>
        mapSection(board, input.sectionId, (s) => ({
          ...s,
          cards: reindex([...s.cards, { ...optimistic, position: s.cards.length }]),
        })),
      );
      return { previous };
    },
    onError: (err, _input, ctx) => {
      if (ctx?.previous) qc.setQueryData(queryKeys.boardContent(boardId), ctx.previous);
      toast.error(err.message);
    },
    onSettled: () => invalidate(qc, boardId),
  });
}

export function useUpdateCard(boardId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({ cardId, input }: { cardId: string; input: UpdateCardInput }) =>
      cardsApi.update(cardId, input),
    onMutate: async ({ cardId, input }) => {
      await qc.cancelQueries({ queryKey: queryKeys.boardContent(boardId) });
      const previous = getCachedBoard(qc, boardId);
      patchBoard(qc, boardId, (board) =>
        updateCardInBoard(board, cardId, (c) => ({
          ...c,
          ...input,
          updatedAt: new Date().toISOString(),
        })),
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

export function useDuplicateCard(boardId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: (cardId: string) => cardsApi.duplicate(cardId),
    onSuccess: () => toast.success('Card duplicated'),
    onError: (err) => toast.error(err.message),
    onSettled: () => invalidate(qc, boardId),
  });
}

/**
 * Archive / restore are just card updates, but get their own helpers so call
 * sites read clearly and we can show the right toast.
 */
export function useArchiveCard(boardId: string) {
  const update = useUpdateCard(boardId);
  return {
    ...update,
    archive: (cardId: string) =>
      update.mutate(
        { cardId, input: { archived: true } },
        { onSuccess: () => toast.success('Card archived') },
      ),
    restore: (cardId: string) =>
      update.mutate(
        { cardId, input: { archived: false } },
        { onSuccess: () => toast.success('Card restored') },
      ),
  };
}

/**
 * Deferred delete with true undo: the card is removed from the UI immediately,
 * but the network DELETE only fires after the undo window closes. Clicking
 * "Undo" cancels it entirely — no recreate/restore endpoint needed.
 */
export function useDeleteCard(boardId: string) {
  const qc = useQueryClient();

  function deleteCard(card: Card) {
    const previous = getCachedBoard(qc, boardId);
    // Optimistically remove + compact its section.
    patchBoard(qc, boardId, (board) =>
      mapSection(board, card.sectionId, (s) => ({
        ...s,
        cards: reindex(s.cards.filter((c) => c.id !== card.id)),
      })),
    );

    let committed = false;
    const timeout = setTimeout(async () => {
      committed = true;
      try {
        await cardsApi.remove(card.id);
      } catch (err) {
        if (previous) qc.setQueryData(queryKeys.boardContent(boardId), previous);
        toast.error(err instanceof Error ? err.message : 'Failed to delete');
      } finally {
        invalidate(qc, boardId);
      }
    }, 5000);

    toast('Card deleted', {
      description: card.title,
      action: {
        label: 'Undo',
        onClick: () => {
          if (committed) return;
          clearTimeout(timeout);
          if (previous) qc.setQueryData(queryKeys.boardContent(boardId), previous);
        },
      },
      duration: 5000,
    });
  }

  return { deleteCard };
}

export function useMoveCard(boardId: string) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: ({
      cardId,
      toSectionId,
      orderedIds,
    }: {
      cardId: string;
      toSectionId: string;
      orderedIds: string[];
    }) => cardsApi.move(cardId, toSectionId, orderedIds),
    // Optimistic update is applied by the board-view during drag; here we just
    // reconcile on settle. On error we refetch to recover the true order.
    onError: (err) => {
      toast.error(err.message);
      qc.invalidateQueries({ queryKey: queryKeys.boardContent(boardId) });
    },
    onSettled: () => invalidate(qc, boardId),
  });
}

export type { SectionWithCards };
