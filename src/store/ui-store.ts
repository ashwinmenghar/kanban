import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { ArchiveFilter, SectionColor, SortMode } from '@/types';

interface UiState {
  /* Toolbar filters (transient, not persisted) */
  search: string;
  sort: SortMode;
  archiveFilter: ArchiveFilter;
  colorFilter: SectionColor | null;
  setSearch: (search: string) => void;
  setSort: (sort: SortMode) => void;
  setArchiveFilter: (filter: ArchiveFilter) => void;
  setColorFilter: (color: SectionColor | null) => void;
  resetFilters: () => void;
  hasActiveFilters: () => boolean;

  /* Card detail modal */
  openCardId: string | null;
  openCard: (cardId: string) => void;
  closeCard: () => void;

  /* Command palette */
  commandOpen: boolean;
  setCommandOpen: (open: boolean) => void;
  toggleCommand: () => void;

  /* Persisted UI preferences (localStorage — UI only, never data) */
  sidebarCollapsed: boolean;
  toggleSidebar: () => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
}

export const useUiStore = create<UiState>()(
  persist(
    (set, get) => ({
      search: '',
      sort: 'manual',
      archiveFilter: 'active',
      colorFilter: null,
      setSearch: (search) => set({ search }),
      setSort: (sort) => set({ sort }),
      setArchiveFilter: (archiveFilter) => set({ archiveFilter }),
      setColorFilter: (colorFilter) => set({ colorFilter }),
      resetFilters: () =>
        set({ search: '', sort: 'manual', archiveFilter: 'active', colorFilter: null }),
      hasActiveFilters: () => {
        const s = get();
        return (
          s.search.trim() !== '' ||
          s.sort !== 'manual' ||
          s.archiveFilter !== 'active' ||
          s.colorFilter !== null
        );
      },

      openCardId: null,
      openCard: (openCardId) => set({ openCardId }),
      closeCard: () => set({ openCardId: null }),

      commandOpen: false,
      setCommandOpen: (commandOpen) => set({ commandOpen }),
      toggleCommand: () => set((s) => ({ commandOpen: !s.commandOpen })),

      sidebarCollapsed: false,
      toggleSidebar: () => set((s) => ({ sidebarCollapsed: !s.sidebarCollapsed })),
      setSidebarCollapsed: (sidebarCollapsed) => set({ sidebarCollapsed }),
    }),
    {
      name: 'kanban-ui-prefs',
      // Persist only genuine UI preferences — never server data or transient filters.
      partialize: (state) => ({ sidebarCollapsed: state.sidebarCollapsed, sort: state.sort }),
    },
  ),
);
