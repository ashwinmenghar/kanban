'use client';

import Link from 'next/link';
import { useState } from 'react';
import {
  Copy,
  Download,
  MoreHorizontal,
  Pencil,
  Star,
  Trash2,
} from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { cn } from '@/lib/utils';
import type { Board } from '@/types';
import {
  useDeleteBoard,
  useDuplicateBoard,
  useUpdateBoard,
} from '../hooks/use-boards';
import { BoardFormDialog } from './board-form-dialog';

interface BoardRowProps {
  board: Board;
  active: boolean;
  onNavigate?: () => void;
}

export function BoardRow({ board, active, onNavigate }: BoardRowProps) {
  const [renaming, setRenaming] = useState(false);
  const update = useUpdateBoard();
  const remove = useDeleteBoard();
  const duplicate = useDuplicateBoard();

  return (
    <div
      className={cn(
        'group flex items-center gap-1 rounded-lg pr-1 transition-colors',
        active ? 'bg-accent' : 'hover:bg-accent/60',
      )}
    >
      <Link
        href={`/boards/${board.id}`}
        onClick={onNavigate}
        className="flex min-w-0 flex-1 items-center gap-2 rounded-lg px-2.5 py-2 text-sm"
      >
        <span className="text-base leading-none">{board.emoji ?? '📋'}</span>
        <span className="truncate font-medium">{board.name}</span>
        {board.favorite && (
          <Star className="ml-auto h-3.5 w-3.5 shrink-0 fill-amber-400 text-amber-400" />
        )}
      </Link>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="icon-sm"
            className="opacity-0 transition-opacity focus-visible:opacity-100 group-hover:opacity-100 data-[state=open]:opacity-100"
            aria-label="Board options"
          >
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem onSelect={() => setRenaming(true)}>
            <Pencil /> Rename
          </DropdownMenuItem>
          <DropdownMenuItem
            onSelect={() => update.mutate({ boardId: board.id, input: { favorite: !board.favorite } })}
          >
            <Star /> {board.favorite ? 'Unfavorite' : 'Favorite'}
          </DropdownMenuItem>
          <DropdownMenuItem onSelect={() => duplicate.mutate(board.id)}>
            <Copy /> Duplicate
          </DropdownMenuItem>
          <DropdownMenuItem asChild>
            <a href={`/api/boards/${board.id}/export`} download>
              <Download /> Export JSON
            </a>
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <ConfirmDialog
            title="Delete board?"
            description={`“${board.name}” and all its sections and cards will be permanently deleted.`}
            confirmLabel="Delete board"
            onConfirm={() => remove.mutate(board.id)}
            trigger={
              <DropdownMenuItem variant="destructive" onSelect={(e) => e.preventDefault()}>
                <Trash2 /> Delete
              </DropdownMenuItem>
            }
          />
        </DropdownMenuContent>
      </DropdownMenu>

      <BoardFormDialog
        open={renaming}
        onOpenChange={setRenaming}
        title="Rename board"
        initialName={board.name}
        initialEmoji={board.emoji}
        submitLabel="Save"
        pending={update.isPending}
        onSubmit={(values) =>
          update.mutate({ boardId: board.id, input: { name: values.name, emoji: values.emoji } })
        }
      />
    </div>
  );
}
