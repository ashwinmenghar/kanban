import type { CardPriority, ChecklistItem, Label, SectionColor } from '@/types';

/**
 * Minimal hand-maintained database typing for the Supabase client. When you
 * connect a real project you can replace this with the output of
 * `supabase gen types typescript`.
 */
export interface Database {
  public: {
    Tables: {
      boards: {
        Row: BoardRow;
        Insert: Partial<BoardRow> & { name: string };
        Update: Partial<BoardRow>;
      };
      sections: {
        Row: SectionRow;
        Insert: Partial<SectionRow> & { board_id: string; title: string };
        Update: Partial<SectionRow>;
      };
      cards: {
        Row: CardRow;
        Insert: Partial<CardRow> & { section_id: string; board_id: string; title: string };
        Update: Partial<CardRow>;
      };
    };
  };
}

export interface BoardRow {
  id: string;
  name: string;
  emoji: string | null;
  favorite: boolean;
  position: number;
  created_at: string;
  updated_at: string;
  user_id: string | null;
  workspace_id: string | null;
  created_by: string | null;
}

export interface SectionRow {
  id: string;
  board_id: string;
  title: string;
  color: SectionColor;
  collapsed: boolean;
  position: number;
  created_at: string;
  updated_at: string;
  user_id: string | null;
  workspace_id: string | null;
  created_by: string | null;
}

export interface CardRow {
  id: string;
  section_id: string;
  board_id: string;
  title: string;
  description: string | null;
  position: number;
  archived: boolean;
  priority: CardPriority;
  due_date: string | null;
  labels: Label[];
  checklist: ChecklistItem[];
  created_at: string;
  updated_at: string;
  user_id: string | null;
  workspace_id: string | null;
  created_by: string | null;
}
