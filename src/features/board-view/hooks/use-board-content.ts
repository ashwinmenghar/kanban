'use client';

import { useQuery } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-keys';
import { boardsApi } from '@/features/boards/api';

export function useBoardContent(boardId: string | undefined) {
  return useQuery({
    queryKey: boardId ? queryKeys.boardContent(boardId) : ['boards', 'none', 'content'],
    queryFn: () => boardsApi.getContent(boardId as string),
    enabled: Boolean(boardId),
  });
}
