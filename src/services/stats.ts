import type { BoardStats, BoardWithContent, CardPriority } from '@/types';
import { DONE_SECTION_TITLES } from '@/lib/constants';
import { isCreatedToday } from '@/utils/dates';

const EMPTY_PRIORITY: Record<CardPriority, number> = {
  none: 0,
  low: 0,
  medium: 0,
  high: 0,
  urgent: 0,
};

function isDoneSection(title: string): boolean {
  return DONE_SECTION_TITLES.includes(title.trim().toLowerCase());
}

/** Compute aggregate stats from one or more fully-hydrated boards. */
export function computeStats(boards: BoardWithContent[]): BoardStats {
  const byPriority: Record<CardPriority, number> = { ...EMPTY_PRIORITY };
  const bySection: BoardStats['bySection'] = [];

  let totalCards = 0;
  let activeCards = 0;
  let archivedCards = 0;
  let doneCards = 0;
  let overdue = 0;
  let createdToday = 0;

  const now = Date.now();

  for (const board of boards) {
    for (const section of board.sections) {
      const sectionActive = section.cards.filter((c) => !c.archived);
      bySection.push({
        sectionId: section.id,
        title: section.title,
        color: section.color,
        count: sectionActive.length,
      });

      const done = isDoneSection(section.title);

      for (const card of section.cards) {
        totalCards += 1;
        if (card.archived) {
          archivedCards += 1;
          continue;
        }
        activeCards += 1;
        byPriority[card.priority] += 1;
        if (done) doneCards += 1;
        if (card.dueDate && new Date(card.dueDate).getTime() < now && !done) overdue += 1;
        if (isCreatedToday(card.createdAt)) createdToday += 1;
      }
    }
  }

  const completionRate = activeCards > 0 ? Math.round((doneCards / activeCards) * 100) : 0;

  return {
    totalCards,
    activeCards,
    archivedCards,
    doneCards,
    completionRate,
    byPriority,
    bySection,
    overdue,
    createdToday,
  };
}
