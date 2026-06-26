# Kanban Board

A fast, modern, Trello-/Linear-style Kanban board for daily task tracking. Built with
the Next.js App Router, TypeScript, Tailwind, shadcn/ui, dnd-kit, TanStack Query, Zustand,
and Supabase — with a clean architecture that is **auth- and collaboration-ready** from day one.

> **Runs with zero setup.** Without Supabase credentials the app starts in **demo mode**
> (in-memory data, pre-seeded with sample boards). Add credentials and it persists to a
> real Postgres database — no code changes. See [SETUP.md](./SETUP.md).

## Quick start

```bash
npm install
npm run dev
# open http://localhost:3000  → redirects to /boards
```

## Features

**Boards** — create / rename / delete / duplicate / favorite / reorder · emoji icons ·
JSON export & import · multi-board overview grid.

**Sections (columns)** — unlimited · create / rename / delete · drag-to-reorder ·
collapse / expand · 9 soft pastel colors (light + dark) · live card counter.

**Cards** — create / edit / delete (with **undo**) · duplicate · archive / restore ·
inline rename · priority (none→urgent) · due dates with overdue highlighting ·
labels · checklists with progress bar · Markdown descriptions · created/updated timestamps.

**Drag & drop** (dnd-kit) — reorder within a section · move across sections · reorder
sections · auto-scroll · keyboard-accessible · touch support · animated drag overlay.

**Search / sort / filter** — global ⌘K card search · per-board live search ·
sort (manual / newest / oldest / A→Z) · filter by archive state and section color.

**UX** — light / dark mode · command palette (⌘K) · optimistic updates everywhere ·
toasts · loading skeletons · beautiful empty states · responsive sidebar (mobile drawer) ·
insights **dashboard** (totals, completion %, overdue, by-priority & by-section charts).

## Architecture

```
src/
  app/                 # App Router pages + REST route handlers (/api/*)
  components/          # shared UI: shadcn primitives, sidebar, shell, command palette
  features/            # feature-sliced modules (boards, sections, cards, board-view, dashboard)
    <feature>/
      api.ts           #   typed client API calls
      components/      #   feature UI
      hooks/           #   TanStack Query hooks (optimistic mutations)
  hooks/               # generic hooks (debounce, media-query, shortcuts)
  lib/                 # utils, constants, validation (Zod), query keys, supabase clients, env
  services/            # Repository interface + Supabase / in-memory implementations + factory
  store/               # Zustand UI store (filters, modals, command palette, prefs)
  types/               # domain types
  utils/               # pure helpers (sorting, dates, markdown, arrays)
supabase/schema.sql    # PostgreSQL schema + triggers (+ RLS notes for later)
```

**Key decisions**

- **Repository pattern** (`src/services`) — the UI and API depend only on a `Repository`
  interface. `getRepository()` returns the Supabase implementation when configured, else the
  in-memory one. Swapping backends (or adding Prisma) touches one file.
- **Server state vs UI state** — TanStack Query owns server data + optimistic cache updates;
  Zustand owns ephemeral UI (search, filters, open modal, command palette). No data in
  `localStorage` — only UI preferences (sidebar, sort).
- **Collaboration-ready schema** — `user_id`, `workspace_id`, `created_by` exist and are
  nullable everywhere from the start, so adding Supabase Auth, teams, sharing, and RLS later
  needs no destructive migration. See the RLS notes at the bottom of `supabase/schema.sql`.

## Scripts

| command | description |
| --- | --- |
| `npm run dev` | start dev server |
| `npm run build` | production build |
| `npm run start` | run the production build |
| `npm run lint` | ESLint |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run format` | Prettier |

## Keyboard shortcuts

- `⌘/Ctrl + K` — command palette (search cards, jump to boards, run actions)
- `/` — focus the board search box
- `Enter` / `Shift+Enter` — add card / newline in quick-add and inline editors
