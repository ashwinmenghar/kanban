import { isSupabaseConfigured } from '@/lib/env';
import { InMemoryRepository } from './in-memory-repository';
import type { Repository } from './repository';
import { SupabaseRepository } from './supabase-repository';

let instance: Repository | null = null;

/**
 * Single entry point the whole app uses to reach persistence. Picks the
 * Supabase-backed repository when credentials exist, otherwise the in-memory
 * demo repository — so the app always runs. Swapping in a Prisma/other backend
 * later means adding one implementation and one branch here; nothing else
 * changes.
 */
export function getRepository(): Repository {
  if (!instance) {
    instance = isSupabaseConfigured ? new SupabaseRepository() : new InMemoryRepository();
  }
  return instance;
}

/** Whether the app is currently running against a real database. */
export { isSupabaseConfigured } from '@/lib/env';
export type { Repository } from './repository';
