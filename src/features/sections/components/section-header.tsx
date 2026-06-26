'use client';

import { useState } from 'react';
import type { DraggableAttributes } from '@dnd-kit/core';
import type { SyntheticListenerMap } from '@dnd-kit/core/dist/hooks/utilities';
import {
  ChevronDown,
  ChevronRight,
  GripVertical,
  MoreHorizontal,
  Palette,
  Plus,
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
import { Badge } from '@/components/ui/badge';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { cn } from '@/lib/utils';
import { getColor } from '@/lib/constants';
import type { SectionWithCards } from '@/types';
import { useDeleteSection, useUpdateSection } from '../hooks/use-sections';
import { ColorPicker } from './color-picker';

interface SectionHeaderProps {
  section: SectionWithCards;
  boardId: string;
  count: number;
  dragHandleProps?: {
    attributes: DraggableAttributes;
    listeners?: SyntheticListenerMap;
  };
  onAddCard: () => void;
}

export function SectionHeader({
  section,
  boardId,
  count,
  dragHandleProps,
  onAddCard,
}: SectionHeaderProps) {
  const color = getColor(section.color);
  const update = useUpdateSection(boardId);
  const remove = useDeleteSection(boardId);
  const [editing, setEditing] = useState(false);
  const [title, setTitle] = useState(section.title);

  function commit() {
    const next = title.trim();
    setEditing(false);
    if (next && next !== section.title) {
      update.mutate({ sectionId: section.id, input: { title: next } });
    } else {
      setTitle(section.title);
    }
  }

  return (
    <div className={cn('flex items-center gap-1.5 rounded-t-2xl px-2 py-2', color.header)}>
      <button
        {...dragHandleProps?.attributes}
        {...dragHandleProps?.listeners}
        aria-label="Drag section"
        className="cursor-grab touch-none text-foreground/30 transition-colors hover:text-foreground/60"
      >
        <GripVertical className="h-4 w-4" />
      </button>

      <button
        aria-label={section.collapsed ? 'Expand section' : 'Collapse section'}
        onClick={() => update.mutate({ sectionId: section.id, input: { collapsed: !section.collapsed } })}
        className="text-foreground/50 hover:text-foreground"
      >
        {section.collapsed ? (
          <ChevronRight className="h-4 w-4" />
        ) : (
          <ChevronDown className="h-4 w-4" />
        )}
      </button>

      {editing ? (
        <input
          autoFocus
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          onBlur={commit}
          onKeyDown={(e) => {
            if (e.key === 'Enter') commit();
            if (e.key === 'Escape') {
              setTitle(section.title);
              setEditing(false);
            }
          }}
          className="min-w-0 flex-1 rounded-md bg-background/70 px-1.5 py-0.5 text-sm font-semibold outline-none focus:ring-2 focus:ring-ring"
        />
      ) : (
        <button
          onDoubleClick={() => setEditing(true)}
          className="min-w-0 flex-1 truncate text-left text-sm font-semibold"
          title="Double-click to rename"
        >
          {section.title}
        </button>
      )}

      <Badge variant="secondary" className="bg-background/60 px-1.5 text-[11px]">
        {count}
      </Badge>

      <Button variant="ghost" size="icon-sm" aria-label="Add card" onClick={onAddCard}>
        <Plus className="h-4 w-4" />
      </Button>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="ghost" size="icon-sm" aria-label="Section options">
            <MoreHorizontal className="h-4 w-4" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-44">
          <DropdownMenuItem onSelect={() => setEditing(true)}>
            <Plus className="rotate-45" /> Rename
          </DropdownMenuItem>
          <ColorPicker
            value={section.color}
            onChange={(c) => update.mutate({ sectionId: section.id, input: { color: c } })}
            trigger={
              <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                <Palette /> Change color
              </DropdownMenuItem>
            }
          />
          <DropdownMenuSeparator />
          <ConfirmDialog
            title="Delete section?"
            description={`“${section.title}” and its ${count} card(s) will be permanently deleted.`}
            confirmLabel="Delete section"
            onConfirm={() => remove.mutate(section.id)}
            trigger={
              <DropdownMenuItem variant="destructive" onSelect={(e) => e.preventDefault()}>
                <Trash2 /> Delete section
              </DropdownMenuItem>
            }
          />
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}
