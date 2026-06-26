import { fetchJson } from '@/lib/utils';
import type { Card } from '@/types';
import type { CreateCardInput, UpdateCardInput } from '@/lib/validation';

export const cardsApi = {
  create: (input: CreateCardInput) =>
    fetchJson<Card>('/api/cards', { method: 'POST', body: JSON.stringify(input) }),

  update: (cardId: string, input: UpdateCardInput) =>
    fetchJson<Card>(`/api/cards/${cardId}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    }),

  remove: (cardId: string) => fetchJson<void>(`/api/cards/${cardId}`, { method: 'DELETE' }),

  duplicate: (cardId: string) =>
    fetchJson<Card>(`/api/cards/${cardId}/duplicate`, { method: 'POST' }),

  move: (cardId: string, toSectionId: string, orderedIds: string[]) =>
    fetchJson<void>('/api/cards/move', {
      method: 'POST',
      body: JSON.stringify({ cardId, toSectionId, orderedIds }),
    }),
};
