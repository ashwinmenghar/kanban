'use client';

import { useRef } from 'react';
import { Upload } from 'lucide-react';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { importBoardSchema } from '@/lib/validation';
import { useImportBoard } from '../hooks/use-boards';

/** Reads a Trello-compatible JSON export from disk and imports it as a board. */
export function ImportBoardButton() {
  const inputRef = useRef<HTMLInputElement>(null);
  const importBoard = useImportBoard();

  async function onFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    try {
      const text = await file.text();
      const parsed = importBoardSchema.safeParse(JSON.parse(text));
      if (!parsed.success) {
        toast.error('That file is not a valid board export.');
        return;
      }
      importBoard.mutate(parsed.data);
    } catch {
      toast.error('Could not read that file.');
    }
  }

  return (
    <>
      <input
        ref={inputRef}
        type="file"
        accept="application/json,.json"
        className="hidden"
        onChange={onFile}
      />
      <Button
        variant="ghost"
        size="sm"
        className="w-full justify-start gap-2 text-muted-foreground"
        onClick={() => inputRef.current?.click()}
      >
        <Upload className="h-4 w-4" /> Import board
      </Button>
    </>
  );
}
