'use client';

import { useRef } from 'react';
import { useSortable } from '@dnd-kit/sortable';
import { SortableContext, verticalListSortingStrategy } from '@dnd-kit/sortable';
import { CSS } from '@dnd-kit/utilities';
import { Inbox } from 'lucide-react';
import { cn } from '@/lib/utils';
import { getColor } from '@/lib/constants';
import type { Card, SectionWithCards } from '@/types';
import { CardItem } from '@/features/cards/components/card-item';
import { QuickAddCard } from '@/features/cards/components/quick-add-card';
import { SectionHeader } from './section-header';

interface SectionColumnProps {
  section: SectionWithCards;
  boardId: string;
  /** Cards already filtered + sorted by the board view. */
  cards: Card[];
  overlay?: boolean;
}

export function SectionColumn({ section, boardId, cards, overlay }: SectionColumnProps) {
  const color = getColor(section.color);
  const quickAddRef = useRef<HTMLDivElement>(null);

  const sortable = useSortable({
    id: section.id,
    data: { type: 'section' },
    disabled: overlay,
  });

  const style = {
    transform: CSS.Translate.toString(sortable.transform),
    transition: sortable.transition,
  };

  function focusQuickAdd() {
    const btn = quickAddRef.current?.querySelector('button');
    btn?.click();
  }

  return (
    <div
      ref={overlay ? undefined : sortable.setNodeRef}
      style={overlay ? undefined : style}
      className={cn(
        'flex max-h-full w-72 shrink-0 flex-col rounded-2xl ring-1',
        color.bg,
        color.ring,
        sortable.isDragging && 'opacity-50',
        overlay && 'rotate-2 shadow-2xl',
        section.collapsed && 'w-72',
      )}
    >
      <SectionHeader
        section={section}
        boardId={boardId}
        count={cards.length}
        dragHandleProps={
          overlay ? undefined : { attributes: sortable.attributes, listeners: sortable.listeners }
        }
        onAddCard={focusQuickAdd}
      />

      {!section.collapsed && (
        <>
          <div className="min-h-0 flex-1 space-y-2 overflow-y-auto p-2 scrollbar-thin">
            <SortableContext items={cards.map((c) => c.id)} strategy={verticalListSortingStrategy}>
              {cards.map((card) => (
                <CardItem key={card.id} card={card} boardId={boardId} />
              ))}
            </SortableContext>

            {cards.length === 0 && (
              <div className="flex flex-col items-center gap-1 rounded-xl border border-dashed py-8 text-center text-xs text-muted-foreground">
                <Inbox className="h-5 w-5 opacity-60" />
                Drop cards here
              </div>
            )}
          </div>

          <div ref={quickAddRef} className="p-2 pt-0">
            <QuickAddCard boardId={boardId} sectionId={section.id} />
          </div>
        </>
      )}

      {section.collapsed && (
        <div className="p-2 text-center text-xs text-muted-foreground">
          {cards.length} card{cards.length === 1 ? '' : 's'} hidden
        </div>
      )}
    </div>
  );
}
