'use client';

import { memo, useState } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import {
  Archive,
  ArchiveRestore,
  Copy,
  GripVertical,
  MoreHorizontal,
  Pencil,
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
import { cn } from '@/lib/utils';
import { useUiStore } from '@/store/ui-store';
import type { Card } from '@/types';
import {
  useArchiveCard,
  useDeleteCard,
  useDuplicateCard,
  useUpdateCard,
} from '../hooks/use-cards';
import { CardBadges } from './card-badges';

interface CardItemProps {
  card: Card;
  boardId: string;
  /** When true the card is rendered inside the drag overlay (no interactions). */
  overlay?: boolean;
}

function CardItemBase({ card, boardId, overlay }: CardItemProps) {
  const openCard = useUiStore((s) => s.openCard);
  const duplicate = useDuplicateCard(boardId);
  const archive = useArchiveCard(boardId);
  const update = useUpdateCard(boardId);
  const { deleteCard } = useDeleteCard(boardId);

  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(card.title);

  const sortable = useSortable({
    id: card.id,
    data: { type: 'card', sectionId: card.sectionId },
    disabled: overlay || editing,
  });

  const style = {
    transform: CSS.Translate.toString(sortable.transform),
    transition: sortable.transition,
  };

  function commitTitle() {
    const next = title.trim();
    setEditing(false);
    if (next && next !== card.title) {
      update.mutate({ cardId: card.id, input: { title: next } });
    } else {
      setTitle(card.title);
    }
  }

  return (
    <div
      ref={overlay ? undefined : sortable.setNodeRef}
      style={overlay ? undefined : style}
      className={cn(
        'group relative rounded-xl border bg-card p-3 shadow-sm transition-shadow',
        'hover:shadow-md hover:ring-1 hover:ring-border',
        sortable.isDragging && 'opacity-40',
        overlay && 'rotate-3 cursor-grabbing shadow-xl ring-2 ring-primary/40',
        card.archived && 'opacity-70',
      )}
      onClick={() => !editing && !overlay && openCard(card.id)}
    >
      <div className="flex items-start gap-1.5">
        {/* Drag handle */}
        {!overlay && (
          <button
            {...sortable.attributes}
            {...sortable.listeners}
            aria-label="Drag card"
            className="mt-0.5 cursor-grab touch-none text-muted-foreground/40 opacity-0 transition-opacity hover:text-muted-foreground group-hover:opacity-100"
            onClick={(e) => e.stopPropagation()}
          >
            <GripVertical className="h-4 w-4" />
          </button>
        )}

        <div className="min-w-0 flex-1 space-y-2">
          {editing ? (
            <textarea
              autoFocus
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              onBlur={commitTitle}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  commitTitle();
                }
                if (e.key === 'Escape') {
                  setTitle(card.title);
                  setEditing(false);
                }
              }}
              onClick={(e) => e.stopPropagation()}
              className="w-full resize-none rounded-md border bg-background px-2 py-1 text-sm outline-none focus:ring-2 focus:ring-ring"
              rows={2}
            />
          ) : (
            <p className="break-words text-sm font-medium leading-snug">{card.title}</p>
          )}

          {card.description && !editing && (
            <p className="line-clamp-2 text-xs text-muted-foreground">
              {card.description.replace(/[#*_`>-]/g, '')}
            </p>
          )}

          <CardBadges card={card} />
        </div>

        {/* Actions */}
        {!overlay && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                aria-label="Card actions"
                className="opacity-0 transition-opacity focus-visible:opacity-100 group-hover:opacity-100 data-[state=open]:opacity-100"
                onClick={(e) => e.stopPropagation()}
              >
                <MoreHorizontal className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-44" onClick={(e) => e.stopPropagation()}>
              <DropdownMenuItem onSelect={() => openCard(card.id)}>
                <Pencil /> Open
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => setEditing(true)}>
                <Pencil /> Rename inline
              </DropdownMenuItem>
              <DropdownMenuItem onSelect={() => duplicate.mutate(card.id)}>
                <Copy /> Duplicate
              </DropdownMenuItem>
              {card.archived ? (
                <DropdownMenuItem onSelect={() => archive.restore(card.id)}>
                  <ArchiveRestore /> Restore
                </DropdownMenuItem>
              ) : (
                <DropdownMenuItem onSelect={() => archive.archive(card.id)}>
                  <Archive /> Archive
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator />
              <DropdownMenuItem variant="destructive" onSelect={() => deleteCard(card)}>
                <Trash2 /> Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </div>
  );
}

export const CardItem = memo(CardItemBase);
