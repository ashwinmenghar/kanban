'use client';

import {
  Activity,
  Archive,
  CalendarPlus,
  CheckCircle2,
  Clock,
  ListTodo,
  TriangleAlert,
} from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';
import { PRIORITIES, getColor } from '@/lib/constants';
import { useDashboardStats } from '../hooks/use-stats';

export function Dashboard() {
  const { data: stats, isLoading } = useDashboardStats();

  if (isLoading || !stats) {
    return (
      <div className="mx-auto w-full max-w-5xl space-y-4 p-6">
        <Skeleton className="h-8 w-40" />
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-24 rounded-2xl" />
          ))}
        </div>
        <Skeleton className="h-64 rounded-2xl" />
      </div>
    );
  }

  const maxSection = Math.max(1, ...stats.bySection.map((s) => s.count));
  const maxPriority = Math.max(1, ...PRIORITIES.map((p) => stats.byPriority[p.value]));

  return (
    <div className="mx-auto h-full w-full max-w-5xl overflow-y-auto p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold tracking-tight">Dashboard</h1>
        <p className="text-sm text-muted-foreground">An overview across all your boards.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
        <Stat icon={ListTodo} label="Active" value={stats.activeCards} />
        <Stat icon={CheckCircle2} label="In done" value={stats.doneCards} tone="emerald" />
        <Stat icon={Activity} label="Completion" value={`${stats.completionRate}%`} tone="sky" />
        <Stat icon={TriangleAlert} label="Overdue" value={stats.overdue} tone="rose" />
        <Stat icon={CalendarPlus} label="Created today" value={stats.createdToday} tone="violet" />
        <Stat icon={Archive} label="Archived" value={stats.archivedCards} tone="slate" />
      </div>

      <div className="mt-6 grid gap-4 lg:grid-cols-2">
        {/* By priority */}
        <div className="rounded-2xl border bg-card p-5">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold">
            <Clock className="h-4 w-4" /> Active cards by priority
          </h2>
          <div className="space-y-3">
            {PRIORITIES.map((p) => {
              const count = stats.byPriority[p.value];
              return (
                <div key={p.value} className="flex items-center gap-3">
                  <span className="w-20 text-xs text-muted-foreground">{p.label}</span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
                    <div
                      className={cn('h-full rounded-full transition-all', p.dot)}
                      style={{ width: `${(count / maxPriority) * 100}%` }}
                    />
                  </div>
                  <span className="w-6 text-right text-xs font-medium tabular-nums">{count}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* By section */}
        <div className="rounded-2xl border bg-card p-5">
          <h2 className="mb-4 flex items-center gap-2 text-sm font-semibold">
            <ListTodo className="h-4 w-4" /> Cards by section
          </h2>
          {stats.bySection.length === 0 ? (
            <p className="text-sm text-muted-foreground">No sections yet.</p>
          ) : (
            <div className="max-h-56 space-y-3 overflow-y-auto pr-1 scrollbar-thin">
              {stats.bySection.map((s) => (
                <div key={s.sectionId} className="flex items-center gap-3">
                  <span className="w-28 truncate text-xs text-muted-foreground" title={s.title}>
                    {s.title}
                  </span>
                  <div className="h-2.5 flex-1 overflow-hidden rounded-full bg-muted">
                    <div
                      className={cn('h-full rounded-full transition-all', getColor(s.color).dot)}
                      style={{ width: `${(s.count / maxSection) * 100}%` }}
                    />
                  </div>
                  <span className="w-6 text-right text-xs font-medium tabular-nums">{s.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

const TONES: Record<string, string> = {
  default: 'bg-muted text-foreground',
  emerald: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400',
  sky: 'bg-sky-100 text-sky-600 dark:bg-sky-950 dark:text-sky-400',
  rose: 'bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-400',
  violet: 'bg-violet-100 text-violet-600 dark:bg-violet-950 dark:text-violet-400',
  slate: 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300',
};

function Stat({
  icon: Icon,
  label,
  value,
  tone = 'default',
}: {
  icon: LucideIcon;
  label: string;
  value: number | string;
  tone?: keyof typeof TONES;
}) {
  return (
    <div className="rounded-2xl border bg-card p-4">
      <div className={cn('mb-2 flex h-8 w-8 items-center justify-center rounded-lg', TONES[tone])}>
        <Icon className="h-4 w-4" />
      </div>
      <p className="text-2xl font-semibold tabular-nums">{value}</p>
      <p className="text-xs text-muted-foreground">{label}</p>
    </div>
  );
}
