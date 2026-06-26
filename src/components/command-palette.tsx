'use client';

import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { useTheme } from 'next-themes';
import {
  LayoutDashboard,
  Moon,
  Plus,
  Square,
  SquareKanban,
  Sun,
} from 'lucide-react';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
  CommandSeparator,
} from '@/components/ui/command';
import { useUiStore } from '@/store/ui-store';
import { useDebounce } from '@/hooks/use-debounce';
import { fetchJson } from '@/lib/utils';
import { useBoards, useCreateBoard } from '@/features/boards/hooks/use-boards';
import type { SearchHit } from '@/app/api/search/route';

export function CommandPalette() {
  const router = useRouter();
  const open = useUiStore((s) => s.commandOpen);
  const setOpen = useUiStore((s) => s.setCommandOpen);
  const openCard = useUiStore((s) => s.openCard);
  const { setTheme, resolvedTheme } = useTheme();
  const { data: boards } = useBoards();
  const create = useCreateBoard();

  const [query, setQuery] = useState('');
  const debounced = useDebounce(query, 200);

  const { data: hits } = useQuery({
    queryKey: ['search', debounced],
    queryFn: () => fetchJson<SearchHit[]>(`/api/search?q=${encodeURIComponent(debounced)}`),
    enabled: open && debounced.trim().length > 0,
  });

  function run(fn: () => void) {
    setOpen(false);
    setQuery('');
    fn();
  }

  return (
    <CommandDialog
      open={open}
      onOpenChange={(o) => {
        setOpen(o);
        if (!o) setQuery('');
      }}
    >
      <CommandInput
        placeholder="Search cards, jump to a board, or run a command…"
        value={query}
        onValueChange={setQuery}
      />
      <CommandList>
        <CommandEmpty>No results found.</CommandEmpty>

        {hits && hits.length > 0 && (
          <CommandGroup heading="Cards">
            {hits.map((hit) => (
              <CommandItem
                key={hit.cardId}
                value={`card-${hit.cardId}-${hit.title}`}
                onSelect={() =>
                  run(() => {
                    router.push(`/boards/${hit.boardId}`);
                    // Open the card detail once the board route is active.
                    setTimeout(() => openCard(hit.cardId), 250);
                  })
                }
              >
                <Square className="text-muted-foreground" />
                <span className="truncate">{hit.title}</span>
                <span className="ml-auto truncate text-xs text-muted-foreground">
                  {hit.boardName} · {hit.sectionTitle}
                </span>
              </CommandItem>
            ))}
          </CommandGroup>
        )}

        <CommandGroup heading="Boards">
          {boards?.map((board) => (
            <CommandItem
              key={board.id}
              value={`board-${board.name}`}
              onSelect={() => run(() => router.push(`/boards/${board.id}`))}
            >
              <span className="text-base leading-none">{board.emoji ?? '📋'}</span>
              {board.name}
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandSeparator />

        <CommandGroup heading="Actions">
          <CommandItem
            value="action-new-board"
            onSelect={() =>
              run(() => create.mutate({ name: 'Untitled board', emoji: '📋' }))
            }
          >
            <Plus /> Create new board
          </CommandItem>
          <CommandItem value="action-dashboard" onSelect={() => run(() => router.push('/dashboard'))}>
            <LayoutDashboard /> Go to dashboard
          </CommandItem>
          <CommandItem value="action-boards" onSelect={() => run(() => router.push('/boards'))}>
            <SquareKanban /> All boards
          </CommandItem>
          <CommandItem
            value="action-theme"
            onSelect={() => run(() => setTheme(resolvedTheme === 'dark' ? 'light' : 'dark'))}
          >
            {resolvedTheme === 'dark' ? <Sun /> : <Moon />} Toggle theme
          </CommandItem>
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
}
