'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { useState } from 'react';
import { Database, LayoutDashboard, Plus, Search, Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { ThemeToggle } from '@/components/theme-toggle';
import { cn } from '@/lib/utils';
import { useUiStore } from '@/store/ui-store';
import { useBoards, useCreateBoard } from '@/features/boards/hooks/use-boards';
import { BoardRow } from '@/features/boards/components/board-row';
import { BoardFormDialog } from '@/features/boards/components/board-form-dialog';
import { ImportBoardButton } from '@/features/boards/components/import-board-button';
import { useConfig } from '@/features/config/use-config';

export function AppSidebar({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  const { data: boards, isLoading } = useBoards();
  const create = useCreateBoard();
  const config = useConfig();
  const setCommandOpen = useUiStore((s) => s.setCommandOpen);
  const [creating, setCreating] = useState(false);

  const favorites = boards?.filter((b) => b.favorite) ?? [];
  const rest = boards?.filter((b) => !b.favorite) ?? [];

  return (
    <div className="flex h-full flex-col gap-1 bg-card/50 p-3">
      {/* Brand */}
      <div className="flex items-center gap-2 px-2 py-2">
        <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Sparkles className="h-4 w-4" />
        </div>
        <div className="leading-tight">
          <p className="text-sm font-semibold">Kanban</p>
          <p className="text-xs text-muted-foreground">Task board</p>
        </div>
      </div>

      <Button
        variant="outline"
        size="sm"
        className="mx-1 justify-start gap-2 text-muted-foreground"
        onClick={() => setCommandOpen(true)}
      >
        <Search className="h-4 w-4" /> Search…
        <kbd className="ml-auto rounded border bg-muted px-1.5 text-[10px] font-medium">⌘K</kbd>
      </Button>

      <Link
        href="/dashboard"
        onClick={onNavigate}
        className={cn(
          'mx-1 mt-1 flex items-center gap-2 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors',
          pathname === '/dashboard' ? 'bg-accent' : 'hover:bg-accent/60',
        )}
      >
        <LayoutDashboard className="h-4 w-4" /> Dashboard
      </Link>

      {/* Boards */}
      <div className="mt-3 flex items-center justify-between px-2.5">
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
          Boards
        </span>
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label="New board"
          onClick={() => setCreating(true)}
        >
          <Plus className="h-4 w-4" />
        </Button>
      </div>

      <nav className="-mr-1 flex-1 space-y-0.5 overflow-y-auto pr-1 scrollbar-thin">
        {isLoading &&
          Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="mx-1 h-9 rounded-lg" />
          ))}

        {favorites.map((board) => (
          <BoardRow
            key={board.id}
            board={board}
            active={pathname === `/boards/${board.id}`}
            onNavigate={onNavigate}
          />
        ))}
        {favorites.length > 0 && rest.length > 0 && <div className="my-1 h-px bg-border" />}
        {rest.map((board) => (
          <BoardRow
            key={board.id}
            board={board}
            active={pathname === `/boards/${board.id}`}
            onNavigate={onNavigate}
          />
        ))}

        {!isLoading && boards?.length === 0 && (
          <p className="px-2.5 py-6 text-center text-sm text-muted-foreground">
            No boards yet. Create your first one.
          </p>
        )}
      </nav>

      <div className="space-y-1 border-t pt-2">
        <ImportBoardButton />
        <div className="flex items-center justify-between px-1">
          {config.data && (
            <Badge variant={config.data.supabaseConfigured ? 'secondary' : 'outline'} className="gap-1">
              <Database className="h-3 w-3" />
              {config.data.supabaseConfigured ? 'Supabase' : 'Demo mode'}
            </Badge>
          )}
          <ThemeToggle />
        </div>
      </div>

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
