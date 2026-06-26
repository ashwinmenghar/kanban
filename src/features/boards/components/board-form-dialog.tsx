'use client';

import { type ReactNode, useEffect, useState } from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/lib/utils';
import { BOARD_EMOJIS } from '@/lib/constants';

interface BoardFormDialogProps {
  trigger?: ReactNode;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  title: string;
  initialName?: string;
  initialEmoji?: string | null;
  submitLabel: string;
  pending?: boolean;
  onSubmit: (values: { name: string; emoji: string | null }) => void;
}

/** Shared create/rename board form — emoji picker + name. */
export function BoardFormDialog({
  trigger,
  open: controlledOpen,
  onOpenChange,
  title,
  initialName = '',
  initialEmoji = null,
  submitLabel,
  pending,
  onSubmit,
}: BoardFormDialogProps) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = onOpenChange ?? setInternalOpen;

  const [name, setName] = useState(initialName);
  const [emoji, setEmoji] = useState<string | null>(initialEmoji);

  useEffect(() => {
    if (open) {
      setName(initialName);
      setEmoji(initialEmoji);
    }
  }, [open, initialName, initialEmoji]);

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit({ name: name.trim(), emoji });
    setOpen(false);
  }

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {trigger && <span onClick={() => setOpen(true)}>{trigger}</span>}
      <DialogContent className="max-w-md">
        <form onSubmit={handleSubmit}>
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>Boards group related sections and cards.</DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="board-name">Name</Label>
              <Input
                id="board-name"
                autoFocus
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Daily Tasks"
                maxLength={80}
              />
            </div>

            <div className="space-y-2">
              <Label>Icon</Label>
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setEmoji(null)}
                  className={cn(
                    'flex h-9 w-9 items-center justify-center rounded-lg border text-sm text-muted-foreground transition-colors hover:bg-accent',
                    emoji === null && 'border-primary ring-2 ring-ring',
                  )}
                >
                  —
                </button>
                {BOARD_EMOJIS.map((e) => (
                  <button
                    type="button"
                    key={e}
                    onClick={() => setEmoji(e)}
                    className={cn(
                      'flex h-9 w-9 items-center justify-center rounded-lg border text-lg transition-colors hover:bg-accent',
                      emoji === e && 'border-primary ring-2 ring-ring',
                    )}
                  >
                    {e}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => setOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={pending || !name.trim()}>
              {submitLabel}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
