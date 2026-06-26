-- ============================================================================
-- Kanban Board — Supabase / PostgreSQL schema
-- ============================================================================
-- Run this in the Supabase SQL Editor (or `supabase db push`) to create the
-- relational schema. Designed for the current single-user/no-auth phase while
-- being collaboration-ready: user_id / workspace_id / created_by are present
-- and nullable from day one, so adding Supabase Auth, teams, and RLS later
-- requires NO destructive migration.
-- ============================================================================

create extension if not exists "pgcrypto";

-- ----------------------------------------------------------------------------
-- boards
-- ----------------------------------------------------------------------------
create table if not exists public.boards (
  id           uuid primary key default gen_random_uuid(),
  name         text not null check (char_length(name) between 1 and 80),
  emoji        text,
  favorite     boolean not null default false,
  position     integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  -- collaboration-ready (nullable until auth/teams land)
  user_id      uuid,
  workspace_id uuid,
  created_by   uuid
);

-- ----------------------------------------------------------------------------
-- sections (columns)
-- ----------------------------------------------------------------------------
create table if not exists public.sections (
  id           uuid primary key default gen_random_uuid(),
  board_id     uuid not null references public.boards(id) on delete cascade,
  title        text not null check (char_length(title) between 1 and 80),
  color        text not null default 'gray',
  collapsed    boolean not null default false,
  position     integer not null default 0,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  user_id      uuid,
  workspace_id uuid,
  created_by   uuid
);

create index if not exists sections_board_id_idx on public.sections (board_id, position);

-- ----------------------------------------------------------------------------
-- cards
-- ----------------------------------------------------------------------------
create table if not exists public.cards (
  id           uuid primary key default gen_random_uuid(),
  section_id   uuid not null references public.sections(id) on delete cascade,
  board_id     uuid not null references public.boards(id) on delete cascade,
  title        text not null check (char_length(title) between 1 and 280),
  description  text,
  position     integer not null default 0,
  archived     boolean not null default false,
  priority     text not null default 'none',
  due_date     timestamptz,
  labels       jsonb not null default '[]'::jsonb,
  checklist    jsonb not null default '[]'::jsonb,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  user_id      uuid,
  workspace_id uuid,
  created_by   uuid
);

create index if not exists cards_section_id_idx on public.cards (section_id, position);
create index if not exists cards_board_id_idx on public.cards (board_id);
create index if not exists cards_archived_idx on public.cards (board_id, archived);

-- ----------------------------------------------------------------------------
-- keep updated_at fresh on every UPDATE
-- ----------------------------------------------------------------------------
create or replace function public.set_updated_at()
returns trigger as $$
begin
  new.updated_at = now();
  return new;
end;
$$ language plpgsql;

drop trigger if exists boards_set_updated_at on public.boards;
create trigger boards_set_updated_at before update on public.boards
  for each row execute function public.set_updated_at();

drop trigger if exists sections_set_updated_at on public.sections;
create trigger sections_set_updated_at before update on public.sections
  for each row execute function public.set_updated_at();

drop trigger if exists cards_set_updated_at on public.cards;
create trigger cards_set_updated_at before update on public.cards
  for each row execute function public.set_updated_at();

-- ============================================================================
-- Row Level Security — DISABLED for the no-auth phase.
--
-- When you add Supabase Auth, enable RLS and add owner policies. Example:
--
--   alter table public.boards   enable row level security;
--   alter table public.sections enable row level security;
--   alter table public.cards    enable row level security;
--
--   create policy "owner can do everything on boards"
--     on public.boards for all
--     using (user_id = auth.uid())
--     with check (user_id = auth.uid());
--
-- (Plus equivalent policies on sections/cards joined back to the owning board,
--  and a trigger/default to populate user_id = auth.uid() on insert.)
-- ============================================================================
