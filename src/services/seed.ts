import { nanoid } from 'nanoid';
import type { Board, Card, CardPriority, Section, SectionColor } from '@/types';

interface Store {
  boards: Board[];
  sections: Section[];
  cards: Card[];
}

/**
 * Demo seed used by the in-memory repository (demo mode, no Supabase creds).
 * Gives a brand-new visitor something meaningful to interact with.
 */
export function seedData(): Store {
  const boards: Board[] = [];
  const sections: Section[] = [];
  const cards: Card[] = [];

  const now = Date.now();
  const iso = (offsetMs: number) => new Date(now + offsetMs).toISOString();
  const days = (n: number) => n * 24 * 60 * 60 * 1000;

  let boardPos = 0;

  function addBoard(name: string, emoji: string, favorite = false): Board {
    const board: Board = {
      id: nanoid(),
      name,
      emoji,
      favorite,
      position: boardPos++,
      createdAt: iso(-days(14)),
      updatedAt: iso(-days(1)),
      userId: null,
      workspaceId: null,
      createdBy: null,
    };
    boards.push(board);
    return board;
  }

  function addSection(boardId: string, title: string, color: SectionColor, position: number) {
    const section: Section = {
      id: nanoid(),
      boardId,
      title,
      color,
      collapsed: false,
      position,
      createdAt: iso(-days(14)),
      updatedAt: iso(-days(14)),
      userId: null,
      workspaceId: null,
      createdBy: null,
    };
    sections.push(section);
    return section;
  }

  function addCard(
    section: Section,
    title: string,
    opts: {
      description?: string;
      priority?: CardPriority;
      dueOffsetDays?: number;
      createdOffsetDays?: number;
      archived?: boolean;
    } = {},
  ) {
    const position = cards.filter((c) => c.sectionId === section.id).length;
    const created = iso(-days(opts.createdOffsetDays ?? 3));
    cards.push({
      id: nanoid(),
      sectionId: section.id,
      boardId: section.boardId,
      title,
      description: opts.description ?? null,
      position,
      archived: opts.archived ?? false,
      priority: opts.priority ?? 'none',
      dueDate: opts.dueOffsetDays !== undefined ? iso(days(opts.dueOffsetDays)) : null,
      labels: [],
      checklist: [],
      createdAt: created,
      updatedAt: created,
      userId: null,
      workspaceId: null,
      createdBy: null,
    });
  }

  /* ----------------------------- Daily Tasks ---------------------------- */
  const daily = addBoard('Daily Tasks', '✅', true);
  const dTodo = addSection(daily.id, 'Todo', 'blue', 0);
  const dProgress = addSection(daily.id, 'In Progress', 'orange', 1);
  const dDone = addSection(daily.id, 'Done', 'green', 2);

  addCard(dTodo, 'Review pull requests', {
    description: 'Go through the 3 open PRs and leave feedback.',
    priority: 'high',
    dueOffsetDays: 0,
    createdOffsetDays: 1,
  });
  addCard(dTodo, 'Plan tomorrow’s top 3 tasks', { priority: 'medium', createdOffsetDays: 0 });
  addCard(dTodo, 'Reply to outstanding emails', { priority: 'low', dueOffsetDays: -1 });
  addCard(dProgress, 'Write the weekly status update', {
    description: '## Highlights\n\n- Shipped the new onboarding\n- Fixed the billing bug',
    priority: 'medium',
    createdOffsetDays: 2,
  });
  addCard(dDone, 'Morning standup', { createdOffsetDays: 0 });
  addCard(dDone, 'Update the project board', { createdOffsetDays: 1 });

  /* -------------------------------- Office ------------------------------ */
  const office = addBoard('Office', '💼');
  const oBacklog = addSection(office.id, 'Backlog', 'purple', 0);
  const oTodo = addSection(office.id, 'Todo', 'blue', 1);
  const oReview = addSection(office.id, 'In Review', 'yellow', 2);
  const oDone = addSection(office.id, 'Done', 'green', 3);

  addCard(oBacklog, 'Migrate analytics to the new pipeline', { priority: 'medium' });
  addCard(oBacklog, 'Research vendor options for SSO', { priority: 'low' });
  addCard(oTodo, 'Fix the dashboard loading spinner', { priority: 'urgent', dueOffsetDays: 1 });
  addCard(oTodo, 'Prepare Q3 roadmap deck', { priority: 'high', dueOffsetDays: 4 });
  addCard(oReview, 'Refactor the auth middleware', { priority: 'high' });
  addCard(oDone, 'Ship dark mode', { createdOffsetDays: 6 });
  addCard(oDone, 'Archived: old landing page experiment', { archived: true, createdOffsetDays: 30 });

  /* ------------------------------- Personal ----------------------------- */
  const personal = addBoard('Personal', '🏠');
  const pTodo = addSection(personal.id, 'Todo', 'pink', 0);
  const pDoing = addSection(personal.id, 'Doing', 'teal', 1);
  const pDone = addSection(personal.id, 'Done', 'green', 2);
  addCard(pTodo, 'Book dentist appointment', { priority: 'medium', dueOffsetDays: 3 });
  addCard(pTodo, 'Renew gym membership', { priority: 'low' });
  addCard(pDoing, 'Read “Designing Data-Intensive Applications”', { priority: 'low' });
  addCard(pDone, 'Meal prep for the week', { createdOffsetDays: 2 });

  /* ------------------------------- Learning ----------------------------- */
  const learning = addBoard('Learning', '📚');
  const lQueue = addSection(learning.id, 'Queue', 'blue', 0);
  const lStudying = addSection(learning.id, 'Studying', 'orange', 1);
  const lDone = addSection(learning.id, 'Completed', 'green', 2);
  addCard(lQueue, 'Rust ownership model', { priority: 'medium' });
  addCard(lQueue, 'Postgres indexing deep-dive', { priority: 'high' });
  addCard(lStudying, 'React Server Components', {
    description: 'Working through the official docs and building a demo.',
    priority: 'high',
  });
  addCard(lDone, 'TypeScript generics', { createdOffsetDays: 9 });

  return { boards, sections, cards };
}
