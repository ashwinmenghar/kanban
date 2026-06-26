import { createClient, type SupabaseClient } from '@supabase/supabase-js';
import { env } from '@/lib/env';

let cached: SupabaseClient | null = null;

/**
 * Server-side Supabase client used by the repository inside route handlers.
 * Prefers the service-role key when present (bypasses RLS for this single-user
 * phase); falls back to the anon key. When auth lands you'll swap this for a
 * request-scoped client built from the user's cookies via @supabase/ssr.
 *
 * The client is intentionally left untyped here. For end-to-end row typing,
 * generate types with `supabase gen types typescript` and pass them as the
 * generic — see src/lib/supabase/types.ts for the expected shape.
 */
export function getSupabaseServerClient(): SupabaseClient {
  if (cached) return cached;
  const key = env.supabaseServiceKey || env.supabaseAnonKey;
  cached = createClient(env.supabaseUrl, key, {
    auth: { persistSession: false, autoRefreshToken: false },
  });
  return cached;
}
