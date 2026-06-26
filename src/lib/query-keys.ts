/**
 * Centralized TanStack Query key factory. Keeping keys in one place makes
 * cache invalidation predictable and refactor-safe.
 */
export const queryKeys = {
  boards: ['boards'] as const,
  board: (boardId: string) => ['boards', boardId] as const,
  boardContent: (boardId: string) => ['boards', boardId, 'content'] as const,
  boardStats: (boardId: string) => ['boards', boardId, 'stats'] as const,
  dashboard: ['dashboard'] as const,
};
