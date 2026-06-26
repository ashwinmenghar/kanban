import { z } from 'zod';

const sectionColor = z.enum([
  'gray',
  'blue',
  'purple',
  'green',
  'orange',
  'pink',
  'yellow',
  'red',
  'teal',
]);

const priority = z.enum(['none', 'low', 'medium', 'high', 'urgent']);

export const labelSchema = z.object({
  id: z.string(),
  name: z.string().min(1).max(40),
  color: sectionColor,
});

export const checklistItemSchema = z.object({
  id: z.string(),
  text: z.string().min(1).max(280),
  done: z.boolean(),
});

/* ----------------------------- Boards ----------------------------- */

export const createBoardSchema = z.object({
  name: z.string().trim().min(1, 'Name is required').max(80),
  emoji: z.string().max(8).nullable().optional(),
});

export const updateBoardSchema = z.object({
  name: z.string().trim().min(1).max(80).optional(),
  emoji: z.string().max(8).nullable().optional(),
  favorite: z.boolean().optional(),
});

export const reorderBoardsSchema = z.object({
  orderedIds: z.array(z.string()).min(1),
});

/* ---------------------------- Sections ---------------------------- */

export const createSectionSchema = z.object({
  boardId: z.string().min(1),
  title: z.string().trim().min(1, 'Title is required').max(80),
  color: sectionColor.optional(),
});

export const updateSectionSchema = z.object({
  title: z.string().trim().min(1).max(80).optional(),
  color: sectionColor.optional(),
  collapsed: z.boolean().optional(),
});

export const reorderSectionsSchema = z.object({
  boardId: z.string().min(1),
  orderedIds: z.array(z.string()).min(1),
});

/* ------------------------------ Cards ----------------------------- */

export const createCardSchema = z.object({
  sectionId: z.string().min(1),
  boardId: z.string().min(1),
  title: z.string().trim().min(1, 'Title is required').max(280),
  description: z.string().max(20_000).nullable().optional(),
  priority: priority.optional(),
  dueDate: z.string().datetime().nullable().optional(),
});

export const updateCardSchema = z.object({
  title: z.string().trim().min(1).max(280).optional(),
  description: z.string().max(20_000).nullable().optional(),
  priority: priority.optional(),
  dueDate: z.string().datetime().nullable().optional(),
  archived: z.boolean().optional(),
  labels: z.array(labelSchema).optional(),
  checklist: z.array(checklistItemSchema).optional(),
});

/** Move a card to a section at a given index (cross-section drag + reorder). */
export const moveCardSchema = z.object({
  cardId: z.string().min(1),
  toSectionId: z.string().min(1),
  /** Ordered card ids of the destination section AFTER the move. */
  orderedIds: z.array(z.string()).min(1),
});

export const importBoardSchema = z.object({
  version: z.literal(1),
  exportedAt: z.string(),
  board: z.object({
    name: z.string().min(1).max(80),
    emoji: z.string().nullable(),
    favorite: z.boolean(),
    position: z.number(),
    userId: z.string().nullable(),
    workspaceId: z.string().nullable(),
    createdBy: z.string().nullable(),
  }),
  sections: z.array(
    z.object({
      title: z.string(),
      color: sectionColor,
      collapsed: z.boolean(),
      position: z.number(),
      userId: z.string().nullable(),
      workspaceId: z.string().nullable(),
      createdBy: z.string().nullable(),
      cards: z.array(
        z.object({
          title: z.string(),
          description: z.string().nullable(),
          position: z.number(),
          archived: z.boolean(),
          priority,
          dueDate: z.string().nullable(),
          labels: z.array(labelSchema),
          checklist: z.array(checklistItemSchema),
          userId: z.string().nullable(),
          workspaceId: z.string().nullable(),
          createdBy: z.string().nullable(),
        }),
      ),
    }),
  ),
});

export type CreateBoardInput = z.infer<typeof createBoardSchema>;
export type UpdateBoardInput = z.infer<typeof updateBoardSchema>;
export type CreateSectionInput = z.infer<typeof createSectionSchema>;
export type UpdateSectionInput = z.infer<typeof updateSectionSchema>;
export type CreateCardInput = z.infer<typeof createCardSchema>;
export type UpdateCardInput = z.infer<typeof updateCardSchema>;
export type MoveCardInput = z.infer<typeof moveCardSchema>;
