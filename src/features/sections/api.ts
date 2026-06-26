import { fetchJson } from '@/lib/utils';
import type { Section } from '@/types';
import type { CreateSectionInput, UpdateSectionInput } from '@/lib/validation';

export const sectionsApi = {
  create: (input: CreateSectionInput) =>
    fetchJson<Section>('/api/sections', { method: 'POST', body: JSON.stringify(input) }),

  update: (sectionId: string, input: UpdateSectionInput) =>
    fetchJson<Section>(`/api/sections/${sectionId}`, {
      method: 'PATCH',
      body: JSON.stringify(input),
    }),

  remove: (sectionId: string) =>
    fetchJson<void>(`/api/sections/${sectionId}`, { method: 'DELETE' }),

  reorder: (boardId: string, orderedIds: string[]) =>
    fetchJson<void>('/api/sections/reorder', {
      method: 'POST',
      body: JSON.stringify({ boardId, orderedIds }),
    }),
};
