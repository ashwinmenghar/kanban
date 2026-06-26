'use client';

import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-keys';
import { fetchJson } from '@/lib/utils';
import type { BoardStats } from '@/types';

export function useDashboardStats() {
  return useQuery({
    queryKey: queryKeys.dashboard,
    queryFn: () => fetchJson<BoardStats>('/api/dashboard'),
  });
}

export function useBoardStats(boardId: string | undefined) {
  return useQuery({
    queryKey: boardId ? queryKeys.boardStats(boardId) : ['boards', 'none', 'stats'],
    queryFn: () => fetchJson<BoardStats>(`/api/boards/${boardId}/stats`),
    enabled: Boolean(boardId),
  });
}
