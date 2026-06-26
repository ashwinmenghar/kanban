'use client';

import { AlertCircle, Columns3 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/empty-state';
import { useBoardContent } from '../hooks/use-board-content';
import { BoardHeader } from './board-header';
import { BoardCanvas } from './board-canvas';
import { CardDetailDialog } from '@/features/cards/components/card-detail-dialog';

export function BoardView({ boardId }: { boardId: string }) {
  const { data: board, isLoading, isError, error, refetch } = useBoardContent(boardId);

  if (isLoading) {
    return (
      <div className="flex h-full flex-col">
        <div className="space-y-3 border-b px-4 py-3">
          <Skeleton className="h-7 w-48" />
          <Skeleton className="h-9 w-full max-w-md" />
        </div>
        <div className="flex gap-4 p-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-80 w-72 rounded-2xl" />
          ))}
        </div>
      </div>
    );
  }

  if (isError || !board) {
    return (
      <div className="flex h-full items-center justify-center p-6">
        <EmptyState
          icon={AlertCircle}
          title="Couldn’t load this board"
          description={error instanceof Error ? error.message : 'The board may have been deleted.'}
          action={<Button onClick={() => refetch()}>Try again</Button>}
        />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col">
      <BoardHeader board={board} />
      {board.sections.length === 0 ? (
        <div className="flex flex-1 items-center justify-center p-6">
          <EmptyState
            icon={Columns3}
            title="This board is empty"
            description="Add your first section to start organizing cards."
          />
        </div>
      ) : (
        <div className="min-h-0 flex-1">
          <BoardCanvas board={board} />
        </div>
      )}
      <CardDetailDialog board={board} />
    </div>
  );
}
