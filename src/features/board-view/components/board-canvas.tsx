'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  TouchSensor,
  closestCorners,
  useSensor,
  useSensors,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from '@dnd-kit/core';
import {
  SortableContext,
  horizontalListSortingStrategy,
  sortableKeyboardCoordinates,
} from '@dnd-kit/sortable';
import { useQueryClient } from '@tanstack/react-query';
import { queryKeys } from '@/lib/query-keys';
import { arrayMove } from '@/utils/array';
import { matchesSearch, sortCards } from '@/utils/sorting';
import type { BoardWithContent, Card, SectionWithCards } from '@/types';
import { useUiStore } from '@/store/ui-store';
import { useMoveCard } from '@/features/cards/hooks/use-cards';
import { useReorderSections } from '@/features/sections/hooks/use-sections';
import { SectionColumn } from '@/features/sections/components/section-column';
import { CardItem } from '@/features/cards/components/card-item';
import { AddSection } from '@/features/sections/components/add-section';

interface BoardCanvasProps {
  board: BoardWithContent;
}

type ActiveItem =
  | { type: 'card'; card: Card }
  | { type: 'section'; section: SectionWithCards }
  | null;

export function BoardCanvas({ board }: BoardCanvasProps) {
  const qc = useQueryClient();
  const moveCard = useMoveCard(board.id);
  const reorderSections = useReorderSections(board.id);

  const { search, sort, archiveFilter, colorFilter } = useUiStore();

  // Local working copy so drag interactions feel instant. Re-synced from the
  // server cache whenever the board changes and we are not mid-drag.
  const [sections, setSections] = useState<SectionWithCards[]>(board.sections);
  const [active, setActive] = useState<ActiveItem>(null);

  useEffect(() => {
    if (!active) setSections(board.sections);
  }, [board.sections, active]);

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 6 } }),
    useSensor(TouchSensor, { activationConstraint: { delay: 180, tolerance: 6 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  );

  /** Cards shown per section after applying the toolbar filters + sort. */
  const display = useMemo(() => {
    const visibleSections = colorFilter
      ? sections.filter((s) => s.color === colorFilter)
      : sections;
    return visibleSections.map((section) => {
      const filtered = section.cards.filter((card) => {
        if (archiveFilter === 'active' && card.archived) return false;
        if (archiveFilter === 'archived' && !card.archived) return false;
        return matchesSearch(card, search);
      });
      return { section, cards: sortCards(filtered, sort) };
    });
  }, [sections, search, sort, archiveFilter, colorFilter]);

  const sectionIds = display.map((d) => d.section.id);

  function findSectionIdByCard(cardId: string): string | undefined {
    return sections.find((s) => s.cards.some((c) => c.id === cardId))?.id;
  }

  function onDragStart(event: DragStartEvent) {
    const { active: a } = event;
    if (a.data.current?.type === 'section') {
      const section = sections.find((s) => s.id === a.id);
      if (section) setActive({ type: 'section', section });
      return;
    }
    const card = sections.flatMap((s) => s.cards).find((c) => c.id === a.id);
    if (card) setActive({ type: 'card', card });
    document.body.classList.add('dnd-dragging');
  }

  function onDragOver(event: DragOverEvent) {
    const { active: a, over } = event;
    if (!over || a.data.current?.type !== 'card') return;

    const activeSectionId = findSectionIdByCard(a.id as string);
    const overSectionId =
      over.data.current?.type === 'card'
        ? findSectionIdByCard(over.id as string)
        : (over.id as string);

    if (!activeSectionId || !overSectionId || activeSectionId === overSectionId) return;

    setSections((prev) => {
      const from = prev.find((s) => s.id === activeSectionId);
      const to = prev.find((s) => s.id === overSectionId);
      if (!from || !to) return prev;
      const card = from.cards.find((c) => c.id === a.id);
      if (!card) return prev;

      const overIndex =
        over.data.current?.type === 'card'
          ? to.cards.findIndex((c) => c.id === over.id)
          : to.cards.length;
      const insertAt = overIndex < 0 ? to.cards.length : overIndex;

      return prev.map((s) => {
        if (s.id === activeSectionId) {
          return { ...s, cards: s.cards.filter((c) => c.id !== a.id) };
        }
        if (s.id === overSectionId) {
          const next = s.cards.slice();
          next.splice(insertAt, 0, { ...card, sectionId: overSectionId });
          return { ...s, cards: next };
        }
        return s;
      });
    });
  }

  function onDragEnd(event: DragEndEvent) {
    const { active: a, over } = event;
    document.body.classList.remove('dnd-dragging');
    const current = active;
    setActive(null);
    if (!over) return;

    // Section reorder
    if (current?.type === 'section') {
      if (a.id === over.id) return;
      const oldIndex = sections.findIndex((s) => s.id === a.id);
      const newIndex = sections.findIndex((s) => s.id === over.id);
      if (oldIndex < 0 || newIndex < 0) return;
      const next = arrayMove(sections, oldIndex, newIndex);
      setSections(next);
      reorderSections.mutate(next.map((s) => s.id));
      return;
    }

    // Card reorder / move
    const toSectionId = findSectionIdByCard(a.id as string);
    if (!toSectionId) return;
    const section = sections.find((s) => s.id === toSectionId)!;
    let orderedIds = section.cards.map((c) => c.id);

    if (over.data.current?.type === 'card' && a.id !== over.id) {
      const oldIndex = orderedIds.indexOf(a.id as string);
      const newIndex = orderedIds.indexOf(over.id as string);
      if (oldIndex >= 0 && newIndex >= 0) {
        const reordered = arrayMove(section.cards, oldIndex, newIndex);
        orderedIds = reordered.map((c) => c.id);
        setSections((prev) =>
          prev.map((s) => (s.id === toSectionId ? { ...s, cards: reordered } : s)),
        );
      }
    }

    // Optimistically reconcile the canonical cache, then persist.
    qc.setQueryData<BoardWithContent>(queryKeys.boardContent(board.id), (prev) =>
      prev ? { ...prev, sections } : prev,
    );
    moveCard.mutate({ cardId: a.id as string, toSectionId, orderedIds });
  }

  return (
    <DndContext
      sensors={sensors}
      collisionDetection={closestCorners}
      onDragStart={onDragStart}
      onDragOver={onDragOver}
      onDragEnd={onDragEnd}
      onDragCancel={() => {
        setActive(null);
        setSections(board.sections);
        document.body.classList.remove('dnd-dragging');
      }}
    >
      <div className="flex h-full items-start gap-4 overflow-x-auto p-4 scrollbar-thin">
        <SortableContext items={sectionIds} strategy={horizontalListSortingStrategy}>
          {display.map(({ section, cards }) => (
            <SectionColumn key={section.id} section={section} boardId={board.id} cards={cards} />
          ))}
        </SortableContext>

        <AddSection boardId={board.id} />
      </div>

      <DragOverlay dropAnimation={{ duration: 200, easing: 'cubic-bezier(0.18, 0.67, 0.6, 1.22)' }}>
        {active?.type === 'card' && (
          <CardItem card={active.card} boardId={board.id} overlay />
        )}
        {active?.type === 'section' && (
          <SectionColumn
            section={active.section}
            boardId={board.id}
            cards={active.section.cards}
            overlay
          />
        )}
      </DragOverlay>
    </DndContext>
  );
}
