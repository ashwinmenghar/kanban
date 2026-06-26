# Setup

## 1. Run in demo mode (no setup)

```bash
npm install
npm run dev
```

The app starts immediately with in-memory data seeded with sample boards (Daily Tasks,
Office, Personal, Learning). Data resets when the server restarts. The sidebar shows a
**Demo mode** badge.

## 2. Connect Supabase (persistent data)

1. Create a free project at <https://supabase.com>.
2. In the Supabase dashboard open **SQL Editor** and run the contents of
   [`supabase/schema.sql`](./supabase/schema.sql). This creates the `boards`, `sections`,
   and `cards` tables, indexes, and `updated_at` triggers.
3. In **Project Settings → API**, copy the **Project URL** and the **anon public** key.
4. Create `.env.local` (copy from `.env.example`):

   ```bash
   NEXT_PUBLIC_SUPABASE_URL=https://YOUR-PROJECT.supabase.co
   NEXT_PUBLIC_SUPABASE_ANON_KEY=YOUR-ANON-KEY
   # optional, server-only — used for writes once you add RLS
   SUPABASE_SERVICE_ROLE_KEY=YOUR-SERVICE-ROLE-KEY
   ```

5. Restart the dev server. The sidebar badge now reads **Supabase** and every change
   persists. (`/api/config` reports `{ "mode": "supabase" }`.)

> No code changes are needed — `getRepository()` in `src/services/index.ts` detects the
> env vars and switches from the in-memory repository to the Supabase one automatically.

## 3. Adding authentication later (no migration required)

The schema already includes nullable `user_id`, `workspace_id`, and `created_by` columns.
To add auth:

1. Enable Supabase Auth and wrap the app with a session provider.
2. Replace the service-role client in `src/lib/supabase/server.ts` with a request-scoped
   client built from the user's cookies (`@supabase/ssr`).
3. Enable RLS and add owner policies — templates are in the comment block at the bottom of
   `supabase/schema.sql`.
4. Default `user_id = auth.uid()` on insert (trigger or in the repository).

Because the `Repository` interface is the only thing the rest of the app talks to, none of
the UI, hooks, or route handlers need to change.

## Regenerating database types (optional)

For end-to-end row typing on the Supabase client:

```bash
npx supabase gen types typescript --project-id YOUR-PROJECT-ID > src/lib/supabase/types.ts
```

Then pass `Database` as the generic to `createClient<Database>(...)` in
`src/lib/supabase/server.ts`.
