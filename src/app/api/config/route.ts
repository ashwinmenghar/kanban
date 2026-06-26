import { isSupabaseConfigured } from '@/services';
import { handler, json } from '../_lib';

export const dynamic = 'force-dynamic';

/** Lets the client show a "demo mode" banner when no database is connected. */
export const GET = handler(async () => {
  return json({ supabaseConfigured: isSupabaseConfigured, mode: isSupabaseConfigured ? 'supabase' : 'demo' });
});
