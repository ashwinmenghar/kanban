'use client';

import { useEffect, useMemo, useState } from 'react';
import { nanoid } from 'nanoid';
import {
  Activity,
  Archive,
  ArchiveRestore,
  CalendarClock,
  Copy,
  Eye,
  MessageSquare,
  Paperclip,
  Pencil,
  Plus,
  Tag,
  Trash2,
  X,
} from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Separator } from '@/components/ui/separator';
import { cn } from '@/lib/utils';
import { PRIORITIES, SECTION_COLORS, getColor } from '@/lib/constants';
import { formatDateTime } from '@/utils/dates';
import { renderMarkdown } from '@/utils/markdown';
import type { BoardWithContent, CardPriority, ChecklistItem, Label, SectionColor } from '@/types';
import { useUiStore } from '@/store/ui-store';
import { findCard } from '@/features/board-view/lib/cache';
import { useArchiveCard, useDeleteCard, useDuplicateCard, useUpdateCard } from '../hooks/use-cards';

export function CardDetailDialog({ board }: { board: BoardWithContent }) {
  const openCardId = useUiStore((s) => s.openCardId);
  const closeCard = useUiStore((s) => s.closeCard);

  const card = useMemo(
    () => (openCardId ? findCard(board, openCardId) : undefined),
    [board, openCardId],
  );
  const section = board.sections.find((s) => s.id === card?.sectionId);

  const update = useUpdateCard(board.id);
  const duplicate = useDuplicateCard(board.id);
  const archive = useArchiveCard(board.id);
  const { deleteCard } = useDeleteCard(board.id);

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [preview, setPreview] = useState(false);
  const [newLabel, setNewLabel] = useState('');
  const [newCheck, setNewCheck] = useState('');

  useEffect(() => {
    if (card) {
      setTitle(card.title);
      setDescription(card.description ?? '');
      setPreview(Boolean(card.description));
    }
  }, [card]);

  if (!card || !openCardId) return null;

  const save = (input: Parameters<typeof update.mutate>[0]['input']) =>
    update.mutate({ cardId: card.id, input });

  const checklistDone = card.checklist.filter((c) => c.done).length;
  const checklistPct = card.checklist.length
    ? Math.round((checklistDone / card.checklist.length) * 100)
    : 0;

  function addLabel() {
    const name = newLabel.trim();
    if (!name) return;
    const palette = SECTION_COLORS[card!.labels.length % SECTION_COLORS.length]!.value;
    const label: Label = { id: nanoid(), name, color: palette };
    save({ labels: [...card!.labels, label] });
    setNewLabel('');
  }

  function setLabelColor(id: string, color: SectionColor) {
    save({ labels: card!.labels.map((l) => (l.id === id ? { ...l, color } : l)) });
  }

  function removeLabel(id: string) {
    save({ labels: card!.labels.filter((l) => l.id !== id) });
  }

  function addCheck() {
    const text = newCheck.trim();
    if (!text) return;
    const item: ChecklistItem = { id: nanoid(), text, done: false };
    save({ checklist: [...card!.checklist, item] });
    setNewCheck('');
  }

  function toggleCheck(id: string) {
    save({
      checklist: card!.checklist.map((c) => (c.id === id ? { ...c, done: !c.done } : c)),
    });
  }

  function removeCheck(id: string) {
    save({ checklist: card!.checklist.filter((c) => c.id !== id) });
  }

  return (
    <Dialog open={Boolean(openCardId)} onOpenChange={(o) => !o && closeCard()}>
      <DialogContent className="max-h-[88dvh] max-w-2xl gap-0 overflow-y-auto p-0">
        <DialogTitle className="sr-only">{card.title}</DialogTitle>
        <DialogDescription className="sr-only">Card details</DialogDescription>

        {/* Header */}
        <div className="flex items-start gap-3 border-b p-5">
          {section && (
            <span className={cn('mt-1.5 h-3 w-3 shrink-0 rounded-full', getColor(section.color).dot)} />
          )}
          <textarea
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={() => title.trim() && title !== card.title && save({ title: title.trim() })}
            rows={1}
            className="min-w-0 flex-1 resize-none bg-transparent text-lg font-semibold leading-snug outline-none"
          />
        </div>

        <div className="grid gap-5 p-5 sm:grid-cols-[1fr_180px]">
          {/* Main column */}
          <div className="space-y-5">
            {/* Description */}
            <section className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium">Description</h4>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-7 gap-1 text-xs"
                  onClick={() => setPreview((p) => !p)}
                >
                  {preview ? <Pencil className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  {preview ? 'Edit' : 'Preview'}
                </Button>
              </div>
              {preview ? (
                <div
                  className="prose-kanban min-h-[80px] rounded-lg border bg-muted/30 p-3 text-sm"
                  onClick={() => setPreview(false)}
                  dangerouslySetInnerHTML={{
                    __html: renderMarkdown(description || '_No description. Click to add._'),
                  }}
                />
              ) : (
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  onBlur={() => description !== (card.description ?? '') && save({ description })}
                  placeholder="Add a more detailed description… (Markdown supported)"
                  className="min-h-[120px]"
                />
              )}
            </section>

            {/* Checklist */}
            <section className="space-y-2">
              <div className="flex items-center justify-between">
                <h4 className="text-sm font-medium">Checklist</h4>
                {card.checklist.length > 0 && (
                  <span className="text-xs text-muted-foreground">{checklistPct}%</span>
                )}
              </div>
              {card.checklist.length > 0 && (
                <div className="h-1.5 overflow-hidden rounded-full bg-muted">
                  <div
                    className="h-full rounded-full bg-emerald-500 transition-all"
                    style={{ width: `${checklistPct}%` }}
                  />
                </div>
              )}
              <ul className="space-y-1">
                {card.checklist.map((item) => (
                  <li key={item.id} className="group flex items-center gap-2 rounded-md px-1 py-0.5 hover:bg-accent/50">
                    <input
                      type="checkbox"
                      checked={item.done}
                      onChange={() => toggleCheck(item.id)}
                      className="h-4 w-4 rounded border-input accent-emerald-500"
                    />
                    <span className={cn('flex-1 text-sm', item.done && 'text-muted-foreground line-through')}>
                      {item.text}
                    </span>
                    <button
                      aria-label="Remove item"
                      onClick={() => removeCheck(item.id)}
                      className="text-muted-foreground opacity-0 transition-opacity hover:text-destructive group-hover:opacity-100"
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </li>
                ))}
              </ul>
              <div className="flex gap-2">
                <Input
                  value={newCheck}
                  onChange={(e) => setNewCheck(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addCheck()}
                  placeholder="Add an item…"
                  className="h-8"
                />
                <Button size="sm" variant="secondary" onClick={addCheck}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </section>

            {/* Future placeholders */}
            <section className="space-y-2">
              <h4 className="text-sm font-medium text-muted-foreground">Coming soon</h4>
              <div className="grid grid-cols-3 gap-2 text-xs text-muted-foreground">
                {[
                  { icon: Paperclip, label: 'Attachments' },
                  { icon: MessageSquare, label: 'Comments' },
                  { icon: Activity, label: 'Activity' },
                ].map(({ icon: Icon, label }) => (
                  <div
                    key={label}
                    className="flex flex-col items-center gap-1 rounded-lg border border-dashed py-3"
                  >
                    <Icon className="h-4 w-4" />
                    {label}
                  </div>
                ))}
              </div>
            </section>
          </div>

          {/* Sidebar */}
          <div className="space-y-4">
            <div className="space-y-1.5">
              <label className="text-xs font-medium text-muted-foreground">Priority</label>
              <Select value={card.priority} onValueChange={(v) => save({ priority: v as CardPriority })}>
                <SelectTrigger className="h-8">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PRIORITIES.map((p) => (
                    <SelectItem key={p.value} value={p.value}>
                      <span className="flex items-center gap-2">
                        <span className={cn('h-2 w-2 rounded-full', p.dot)} />
                        {p.label}
                      </span>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <label className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <CalendarClock className="h-3.5 w-3.5" /> Due date
              </label>
              <Input
                type="date"
                className="h-8"
                value={card.dueDate ? card.dueDate.slice(0, 10) : ''}
                onChange={(e) =>
                  save({ dueDate: e.target.value ? new Date(e.target.value).toISOString() : null })
                }
              />
            </div>

            <div className="space-y-1.5">
              <label className="flex items-center gap-1 text-xs font-medium text-muted-foreground">
                <Tag className="h-3.5 w-3.5" /> Labels
              </label>
              <div className="flex flex-wrap gap-1">
                {card.labels.map((label) => (
                  <span
                    key={label.id}
                    className={cn(
                      'group inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-xs font-medium text-white',
                      getColor(label.color).dot,
                    )}
                  >
                    <button
                      onClick={() => {
                        const colors = SECTION_COLORS.map((c) => c.value);
                        const i = colors.indexOf(label.color);
                        setLabelColor(label.id, colors[(i + 1) % colors.length]!);
                      }}
                      title="Cycle color"
                    >
                      {label.name}
                    </button>
                    <button onClick={() => removeLabel(label.id)} aria-label="Remove label">
                      <X className="h-3 w-3" />
                    </button>
                  </span>
                ))}
              </div>
              <div className="flex gap-1">
                <Input
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  onKeyDown={(e) => e.key === 'Enter' && addLabel()}
                  placeholder="New label…"
                  className="h-8"
                />
                <Button size="icon-sm" variant="secondary" className="h-8 w-8" onClick={addLabel}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <Separator />

            <div className="space-y-1">
              <Button
                variant="outline"
                size="sm"
                className="w-full justify-start gap-2"
                onClick={() => duplicate.mutate(card.id)}
              >
                <Copy className="h-4 w-4" /> Duplicate
              </Button>
              {card.archived ? (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start gap-2"
                  onClick={() => archive.restore(card.id)}
                >
                  <ArchiveRestore className="h-4 w-4" /> Restore
                </Button>
              ) : (
                <Button
                  variant="outline"
                  size="sm"
                  className="w-full justify-start gap-2"
                  onClick={() => archive.archive(card.id)}
                >
                  <Archive className="h-4 w-4" /> Archive
                </Button>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="w-full justify-start gap-2 text-destructive hover:text-destructive"
                onClick={() => {
                  deleteCard(card);
                  closeCard();
                }}
              >
                <Trash2 className="h-4 w-4" /> Delete
              </Button>
            </div>

            <Separator />

            <div className="space-y-1 text-[11px] text-muted-foreground">
              <p>Created {formatDateTime(card.createdAt)}</p>
              <p>Updated {formatDateTime(card.updatedAt)}</p>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
