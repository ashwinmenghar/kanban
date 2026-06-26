'use client';

import Link from 'next/link';
import { useState } from 'react';
import { LayoutGrid, Plus, Star } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { EmptyState } from '@/components/empty-state';
import { formatRelative } from '@/utils/dates';
import { useBoards, useCreateBoard } from '../hooks/use-boards';
import { BoardFormDialog } from './board-form-dialog';

export function BoardsGrid() {
  const { data: boards, isLoading } = useBoards();
  const create = useCreateBoard();
  const [creating, setCreating] = useState(false);

  return (
    <div className="mx-auto h-full w-full max-w-5xl overflow-y-auto p-6">
      <div className="mb-6 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Your boards</h1>
          <p className="text-sm text-muted-foreground">Pick a board or create a new one.</p>
        </div>
        <Button onClick={() => setCreating(true)} className="gap-2">
          <Plus className="h-4 w-4" /> New board
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-28 rounded-2xl" />
          ))}
        </div>
      ) : boards && boards.length > 0 ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {boards.map((board) => (
            <Link
              key={board.id}
              href={`/boards/${board.id}`}
              className="group relative flex flex-col justify-between rounded-2xl border bg-card p-5 shadow-sm transition-all hover:-translate-y-0.5 hover:shadow-md"
            >
              {board.favorite && (
                <Star className="absolute right-4 top-4 h-4 w-4 fill-amber-400 text-amber-400" />
              )}
              <div className="text-3xl">{board.emoji ?? '📋'}</div>
              <div className="mt-3">
                <h3 className="font-semibold group-hover:text-primary">{board.name}</h3>
                <p className="text-xs text-muted-foreground">
                  Updated {formatRelative(board.updatedAt)}
                </p>
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={LayoutGrid}
          title="No boards yet"
          description="Create your first board to start tracking tasks."
          action={
            <Button onClick={() => setCreating(true)} className="gap-2">
              <Plus className="h-4 w-4" /> Create board
            </Button>
          }
        />
      )}

      <BoardFormDialog
        open={creating}
        onOpenChange={setCreating}
        title="Create board"
        submitLabel="Create board"
        pending={create.isPending}
        onSubmit={(values) => create.mutate(values)}
      />
    </div>
  );
}
