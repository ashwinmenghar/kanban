'use client';

import { useEffect } from 'react';
import { useUiStore } from '@/store/ui-store';

function isTypingTarget(el: EventTarget | null): boolean {
  if (!(el instanceof HTMLElement)) return false;
  const tag = el.tagName.toLowerCase();
  return tag === 'input' || tag === 'textarea' || el.isContentEditable;
}

/**
 * Global keyboard shortcuts:
 *   ⌘/Ctrl + K  → toggle command palette
 *   /           → focus the search box (when not already typing)
 */
export function useKeyboardShortcuts() {
  const toggleCommand = useUiStore((s) => s.toggleCommand);

  useEffect(() => {
    function onKeyDown(e: KeyboardEvent) {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        toggleCommand();
        return;
      }
      if (e.key === '/' && !isTypingTarget(e.target)) {
        const search = document.getElementById('board-search') as HTMLInputElement | null;
        if (search) {
          e.preventDefault();
          search.focus();
        }
      }
    }
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [toggleCommand]);
}
