'use client';

import Link from 'next/link';
import { useMemo } from 'react';
import type { BoardWithContent } from '@/types';
import { Toolbar } from './toolbar';

export function BoardHeader({ board }: { board: BoardWithContent }) {
  const { total, done, pct } = useMemo(() => {
    const active = board.sections.flatMap((s) => s.cards).filter((c) => !c.archived);
    const doneTitles = ['done', 'complete', 'completed', 'finished', 'shipped'];
    const doneCount = board.sections
      .filter((s) => doneTitles.includes(s.title.trim().toLowerCase()))
      .flatMap((s) => s.cards)
      .filter((c) => !c.archived).length;
    return {
      total: active.length,
      done: doneCount,
      pct: active.length ? Math.round((doneCount / active.length) * 100) : 0,
    };
  }, [board]);

  return (
    <div className="space-y-3 border-b px-4 py-3">
      <div className="flex flex-wrap items-center gap-3">
        <Link href="/boards" className="text-2xl leading-none" aria-label="All boards">
          {board.emoji ?? '📋'}
        </Link>
        <div className="min-w-0">
          <h1 className="truncate text-lg font-semibold">{board.name}</h1>
          <p className="text-xs text-muted-foreground">
            {board.sections.length} sections · {total} active cards
          </p>
        </div>

        {/* Progress indicator */}
        <div className="ml-auto flex items-center gap-2">
          <div className="hidden text-right sm:block">
            <p className="text-xs font-medium">{pct}% done</p>
            <p className="text-[11px] text-muted-foreground">
              {done}/{total}
            </p>
          </div>
          <div className="h-9 w-9">
            <ProgressRing value={pct} />
          </div>
        </div>
      </div>

      <Toolbar />
    </div>
  );
}

function ProgressRing({ value }: { value: number }) {
  const r = 15;
  const c = 2 * Math.PI * r;
  const offset = c - (value / 100) * c;
  return (
    <svg viewBox="0 0 36 36" className="h-9 w-9 -rotate-90">
      <circle cx="18" cy="18" r={r} fill="none" strokeWidth="3" className="stroke-muted" />
      <circle
        cx="18"
        cy="18"
        r={r}
        fill="none"
        strokeWidth="3"
        strokeLinecap="round"
        strokeDasharray={c}
        strokeDashoffset={offset}
        className="stroke-emerald-500 transition-all duration-500"
      />
    </svg>
  );
}
