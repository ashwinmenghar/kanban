'use client';

import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';
import { useCreateCard } from '../hooks/use-cards';

interface QuickAddCardProps {
  boardId: string;
  sectionId: string;
}

/** Inline "add a card" composer at the bottom of a section. */
export function QuickAddCard({ boardId, sectionId }: QuickAddCardProps) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const create = useCreateCard(boardId);

  function submit(keepOpen: boolean) {
    const next = title.trim();
    if (!next) {
      setOpen(false);
      return;
    }
    create.mutate({ sectionId, title: next });
    setTitle('');
    if (!keepOpen) setOpen(false);
  }

  if (!open) {
    return (
      <Button
        variant="ghost"
        size="sm"
        className="w-full justify-start gap-2 text-muted-foreground hover:text-foreground"
        onClick={() => setOpen(true)}
      >
        <Plus className="h-4 w-4" /> Add a card
      </Button>
    );
  }

  return (
    <div className="space-y-2 rounded-xl border bg-card p-2 shadow-sm">
      <textarea
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            submit(true);
          }
          if (e.key === 'Escape') setOpen(false);
        }}
        onBlur={() => submit(false)}
        placeholder="Enter a title… (⏎ to add, ⇧⏎ for newline)"
        rows={2}
        className={cn(
          'w-full resize-none rounded-md bg-transparent px-1 text-sm outline-none placeholder:text-muted-foreground',
        )}
      />
      <div className="flex items-center gap-2">
        <Button size="sm" onMouseDown={(e) => e.preventDefault()} onClick={() => submit(true)}>
          Add card
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="Cancel" onClick={() => setOpen(false)}>
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
