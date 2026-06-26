'use client';

import { Filter, Search, SlidersHorizontal, X } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { cn } from '@/lib/utils';
import { SECTION_COLORS } from '@/lib/constants';
import type { ArchiveFilter, SortMode } from '@/types';
import { useUiStore } from '@/store/ui-store';

const SORT_LABELS: Record<SortMode, string> = {
  manual: 'Manual',
  newest: 'Newest',
  oldest: 'Oldest',
  alphabetical: 'A → Z',
};

const ARCHIVE_LABELS: Record<ArchiveFilter, string> = {
  active: 'Active only',
  archived: 'Archived only',
  all: 'Active + archived',
};

export function Toolbar() {
  const {
    search,
    setSearch,
    sort,
    setSort,
    archiveFilter,
    setArchiveFilter,
    colorFilter,
    setColorFilter,
    resetFilters,
    hasActiveFilters,
  } = useUiStore();

  const active = hasActiveFilters();

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div className="relative min-w-[180px] flex-1 sm:max-w-xs">
        <Search className="pointer-events-none absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          id="board-search"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search cards…  ( / )"
          className="pl-8 pr-8"
        />
        {search && (
          <button
            aria-label="Clear search"
            onClick={() => setSearch('')}
            className="absolute right-2 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
          >
            <X className="h-4 w-4" />
          </button>
        )}
      </div>

      <Select value={sort} onValueChange={(v) => setSort(v as SortMode)}>
        <SelectTrigger className="w-[140px]">
          <SlidersHorizontal className="h-4 w-4 text-muted-foreground" />
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {(Object.keys(SORT_LABELS) as SortMode[]).map((mode) => (
            <SelectItem key={mode} value={mode}>
              {SORT_LABELS[mode]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button variant="outline" size="default" className="gap-2">
            <Filter className="h-4 w-4" />
            Filters
            {(archiveFilter !== 'active' || colorFilter) && (
              <span className="h-1.5 w-1.5 rounded-full bg-primary" />
            )}
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-52">
          <DropdownMenuLabel>Archive</DropdownMenuLabel>
          {(Object.keys(ARCHIVE_LABELS) as ArchiveFilter[]).map((f) => (
            <DropdownMenuCheckboxItem
              key={f}
              checked={archiveFilter === f}
              onCheckedChange={() => setArchiveFilter(f)}
            >
              {ARCHIVE_LABELS[f]}
            </DropdownMenuCheckboxItem>
          ))}
          <DropdownMenuSeparator />
          <DropdownMenuLabel>Section color</DropdownMenuLabel>
          <DropdownMenuCheckboxItem
            checked={colorFilter === null}
            onCheckedChange={() => setColorFilter(null)}
          >
            Any color
          </DropdownMenuCheckboxItem>
          {SECTION_COLORS.map((c) => (
            <DropdownMenuCheckboxItem
              key={c.value}
              checked={colorFilter === c.value}
              onCheckedChange={() => setColorFilter(c.value)}
            >
              <span className={cn('mr-2 inline-block h-3 w-3 rounded-full', c.swatch)} />
              {c.label}
            </DropdownMenuCheckboxItem>
          ))}
        </DropdownMenuContent>
      </DropdownMenu>

      {active && (
        <Button variant="ghost" size="sm" onClick={resetFilters} className="gap-1 text-muted-foreground">
          <X className="h-4 w-4" /> Reset
        </Button>
      )}
    </div>
  );
}
