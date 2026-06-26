'use client';

import { CalendarClock, CheckSquare } from 'lucide-react';
import { cn } from '@/lib/utils';
import { PRIORITY_MAP, getColor } from '@/lib/constants';
import { formatDueDate } from '@/utils/dates';
import type { Card } from '@/types';

/** Compact metadata row shown on a card: priority, due date, labels, checklist. */
export function CardBadges({ card }: { card: Card }) {
  const priority = PRIORITY_MAP[card.priority];
  const due = card.dueDate ? formatDueDate(card.dueDate) : null;
  const checklistTotal = card.checklist.length;
  const checklistDone = card.checklist.filter((c) => c.done).length;

  const hasAny =
    card.priority !== 'none' || due || card.labels.length > 0 || checklistTotal > 0;
  if (!hasAny) return null;

  return (
    <div className="flex flex-wrap items-center gap-1.5">
      {card.labels.map((label) => (
        <span
          key={label.id}
          className={cn('h-1.5 w-6 rounded-full', getColor(label.color).dot)}
          title={label.name}
        />
      ))}

      {card.priority !== 'none' && (
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium',
            priority.badge,
          )}
        >
          <span className={cn('h-1.5 w-1.5 rounded-full', priority.dot)} />
          {priority.label}
        </span>
      )}

      {due && (
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium',
            due.overdue
              ? 'bg-rose-100 text-rose-600 dark:bg-rose-950 dark:text-rose-400'
              : due.soon
                ? 'bg-amber-100 text-amber-600 dark:bg-amber-950 dark:text-amber-400'
                : 'bg-muted text-muted-foreground',
          )}
        >
          <CalendarClock className="h-3 w-3" />
          {due.label}
        </span>
      )}

      {checklistTotal > 0 && (
        <span
          className={cn(
            'inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[11px] font-medium',
            checklistDone === checklistTotal
              ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400'
              : 'bg-muted text-muted-foreground',
          )}
        >
          <CheckSquare className="h-3 w-3" />
          {checklistDone}/{checklistTotal}
        </span>
      )}
    </div>
  );
}
