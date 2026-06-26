'use client';

import { useState } from 'react';
import { Plus, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useCreateSection } from '../hooks/use-sections';

export function AddSection({ boardId }: { boardId: string }) {
  const [open, setOpen] = useState(false);
  const [title, setTitle] = useState('');
  const create = useCreateSection(boardId);

  function submit() {
    const next = title.trim();
    if (!next) {
      setOpen(false);
      return;
    }
    create.mutate({ title: next });
    setTitle('');
    setOpen(false);
  }

  if (!open) {
    return (
      <button
        onClick={() => setOpen(true)}
        className="flex h-12 w-72 shrink-0 items-center gap-2 rounded-2xl border border-dashed px-4 text-sm font-medium text-muted-foreground transition-colors hover:border-solid hover:bg-accent/50 hover:text-foreground"
      >
        <Plus className="h-4 w-4" /> Add section
      </button>
    );
  }

  return (
    <div className="w-72 shrink-0 space-y-2 rounded-2xl border bg-card p-2 shadow-sm">
      <input
        autoFocus
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') submit();
          if (e.key === 'Escape') setOpen(false);
        }}
        placeholder="Section name…"
        className="w-full rounded-md bg-transparent px-2 py-1 text-sm outline-none"
      />
      <div className="flex items-center gap-2">
        <Button size="sm" onClick={submit}>
          Add section
        </Button>
        <Button variant="ghost" size="icon-sm" aria-label="Cancel" onClick={() => setOpen(false)}>
          <X className="h-4 w-4" />
        </Button>
      </div>
    </div>
  );
}
