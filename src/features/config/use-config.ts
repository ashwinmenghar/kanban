'use client';

import { useQuery } from '@tanstack/react-query';
import { fetchJson } from '@/lib/utils';

interface AppConfig {
  supabaseConfigured: boolean;
  mode: 'demo' | 'supabase';
}

export function useConfig() {
  return useQuery({
    queryKey: ['config'],
    queryFn: () => fetchJson<AppConfig>('/api/config'),
    staleTime: Infinity,
  });
}
