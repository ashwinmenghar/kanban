import type { CardPriority, SectionColor } from '@/types';

/**
 * Soft pastel palette for sections. Each entry carries the Tailwind classes for
 * both light and dark mode so colors stay legible in either theme. Class names
 * are written out in full (no interpolation) so Tailwind's JIT can see them.
 */
export interface ColorDef {
  value: SectionColor;
  label: string;
  /** Swatch used in pickers. */
  swatch: string;
  /** Column body background. */
  bg: string;
  /** Column header accent background. */
  header: string;
  /** Subtle ring/border. */
  ring: string;
  /** Solid dot for labels/badges. */
  dot: string;
}

export const SECTION_COLORS: ColorDef[] = [
  {
    value: 'gray',
    label: 'Gray',
    swatch: 'bg-slate-300 dark:bg-slate-600',
    bg: 'bg-slate-50 dark:bg-slate-900/40',
    header: 'bg-slate-100 dark:bg-slate-800/60',
    ring: 'ring-slate-200 dark:ring-slate-700',
    dot: 'bg-slate-400',
  },
  {
    value: 'blue',
    label: 'Blue',
    swatch: 'bg-sky-300 dark:bg-sky-500',
    bg: 'bg-sky-50 dark:bg-sky-950/40',
    header: 'bg-sky-100 dark:bg-sky-900/50',
    ring: 'ring-sky-200 dark:ring-sky-800',
    dot: 'bg-sky-400',
  },
  {
    value: 'purple',
    label: 'Purple',
    swatch: 'bg-violet-300 dark:bg-violet-500',
    bg: 'bg-violet-50 dark:bg-violet-950/40',
    header: 'bg-violet-100 dark:bg-violet-900/50',
    ring: 'ring-violet-200 dark:ring-violet-800',
    dot: 'bg-violet-400',
  },
  {
    value: 'green',
    label: 'Green',
    swatch: 'bg-emerald-300 dark:bg-emerald-500',
    bg: 'bg-emerald-50 dark:bg-emerald-950/40',
    header: 'bg-emerald-100 dark:bg-emerald-900/50',
    ring: 'ring-emerald-200 dark:ring-emerald-800',
    dot: 'bg-emerald-400',
  },
  {
    value: 'orange',
    label: 'Orange',
    swatch: 'bg-orange-300 dark:bg-orange-500',
    bg: 'bg-orange-50 dark:bg-orange-950/40',
    header: 'bg-orange-100 dark:bg-orange-900/50',
    ring: 'ring-orange-200 dark:ring-orange-800',
    dot: 'bg-orange-400',
  },
  {
    value: 'pink',
    label: 'Pink',
    swatch: 'bg-pink-300 dark:bg-pink-500',
    bg: 'bg-pink-50 dark:bg-pink-950/40',
    header: 'bg-pink-100 dark:bg-pink-900/50',
    ring: 'ring-pink-200 dark:ring-pink-800',
    dot: 'bg-pink-400',
  },
  {
    value: 'yellow',
    label: 'Yellow',
    swatch: 'bg-amber-300 dark:bg-amber-500',
    bg: 'bg-amber-50 dark:bg-amber-950/40',
    header: 'bg-amber-100 dark:bg-amber-900/50',
    ring: 'ring-amber-200 dark:ring-amber-800',
    dot: 'bg-amber-400',
  },
  {
    value: 'red',
    label: 'Red',
    swatch: 'bg-rose-300 dark:bg-rose-500',
    bg: 'bg-rose-50 dark:bg-rose-950/40',
    header: 'bg-rose-100 dark:bg-rose-900/50',
    ring: 'ring-rose-200 dark:ring-rose-800',
    dot: 'bg-rose-400',
  },
  {
    value: 'teal',
    label: 'Teal',
    swatch: 'bg-teal-300 dark:bg-teal-500',
    bg: 'bg-teal-50 dark:bg-teal-950/40',
    header: 'bg-teal-100 dark:bg-teal-900/50',
    ring: 'ring-teal-200 dark:ring-teal-800',
    dot: 'bg-teal-400',
  },
];

export const COLOR_MAP: Record<SectionColor, ColorDef> = Object.fromEntries(
  SECTION_COLORS.map((c) => [c.value, c]),
) as Record<SectionColor, ColorDef>;

export function getColor(color: SectionColor | null | undefined): ColorDef {
  return (color && COLOR_MAP[color]) || COLOR_MAP.gray;
}

export interface PriorityDef {
  value: CardPriority;
  label: string;
  /** Lower = lower priority, used for sorting. */
  rank: number;
  badge: string;
  dot: string;
}

export const PRIORITIES: PriorityDef[] = [
  { value: 'none', label: 'No priority', rank: 0, badge: 'text-muted-foreground', dot: 'bg-slate-300' },
  {
    value: 'low',
    label: 'Low',
    rank: 1,
    badge: 'text-sky-600 dark:text-sky-400 bg-sky-100 dark:bg-sky-950',
    dot: 'bg-sky-400',
  },
  {
    value: 'medium',
    label: 'Medium',
    rank: 2,
    badge: 'text-amber-600 dark:text-amber-400 bg-amber-100 dark:bg-amber-950',
    dot: 'bg-amber-400',
  },
  {
    value: 'high',
    label: 'High',
    rank: 3,
    badge: 'text-orange-600 dark:text-orange-400 bg-orange-100 dark:bg-orange-950',
    dot: 'bg-orange-500',
  },
  {
    value: 'urgent',
    label: 'Urgent',
    rank: 4,
    badge: 'text-rose-600 dark:text-rose-400 bg-rose-100 dark:bg-rose-950',
    dot: 'bg-rose-500',
  },
];

export const PRIORITY_MAP: Record<CardPriority, PriorityDef> = Object.fromEntries(
  PRIORITIES.map((p) => [p.value, p]),
) as Record<CardPriority, PriorityDef>;

export const BOARD_EMOJIS = [
  '📋', '🗂️', '🚀', '💼', '🏠', '📚', '🎯', '💡', '🔥', '⭐',
  '🎨', '🛠️', '📈', '🧠', '✅', '🌱', '☕', '🎵', '🏆', '🧩',
];

/** Default sections created with a brand-new board. */
export const DEFAULT_SECTIONS: { title: string; color: SectionColor }[] = [
  { title: 'Todo', color: 'blue' },
  { title: 'In Progress', color: 'orange' },
  { title: 'Done', color: 'green' },
];

/** A section title that counts cards as "completed" for stats. */
export const DONE_SECTION_TITLES = ['done', 'complete', 'completed', 'finished', 'shipped'];
