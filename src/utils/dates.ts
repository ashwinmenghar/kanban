import {
  format,
  formatDistanceToNow,
  isPast,
  isToday,
  isTomorrow,
  isYesterday,
} from 'date-fns';

export function formatRelative(iso: string): string {
  const date = new Date(iso);
  return formatDistanceToNow(date, { addSuffix: true });
}

export function formatDate(iso: string): string {
  return format(new Date(iso), 'MMM d, yyyy');
}

export function formatDateTime(iso: string): string {
  return format(new Date(iso), "MMM d, yyyy 'at' h:mm a");
}

export function formatDueDate(iso: string): { label: string; overdue: boolean; soon: boolean } {
  const date = new Date(iso);
  const overdue = isPast(date) && !isToday(date);
  const soon = isToday(date) || isTomorrow(date);

  let label: string;
  if (isToday(date)) label = 'Today';
  else if (isTomorrow(date)) label = 'Tomorrow';
  else if (isYesterday(date)) label = 'Yesterday';
  else label = format(date, 'MMM d');

  return { label, overdue, soon };
}

export function isCreatedToday(iso: string): boolean {
  return isToday(new Date(iso));
}
