/**
 * Reads Supabase configuration from the environment. When the URL/anon key are
 * absent the app transparently falls back to the in-memory demo repository, so
 * the project runs with zero setup.
 */
export const env = {
  supabaseUrl: process.env.NEXT_PUBLIC_SUPABASE_URL ?? '',
  supabaseAnonKey: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? '',
  supabaseServiceKey: process.env.SUPABASE_SERVICE_ROLE_KEY ?? '',
};

/** True when enough Supabase config is present to talk to a real database. */
export const isSupabaseConfigured = Boolean(env.supabaseUrl && env.supabaseAnonKey);
