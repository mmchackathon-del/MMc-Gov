import { createClient, type SupabaseClient } from '@supabase/supabase-js';

/**
 * Checks whether valid public Supabase client env vars are provided.
 * Only VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY are ever read on the client.
 */
export function isSupabaseEnvConfigured(
  url: string | undefined,
  anonKey: string | undefined
): boolean {
  if (!url || !anonKey) return false;
  const trimmedUrl = url.trim();
  const trimmedKey = anonKey.trim();
  if (!trimmedUrl || !trimmedKey) return false;
  if (trimmedUrl.includes('MY_SUPABASE') || trimmedKey.includes('MY_SUPABASE')) return false;
  try {
    const parsed = new URL(trimmedUrl);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:';
  } catch {
    return false;
  }
}

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const isSupabaseConfigured = isSupabaseEnvConfigured(supabaseUrl, supabaseAnonKey);

let cachedClient: SupabaseClient | null = null;

if (isSupabaseConfigured && supabaseUrl && supabaseAnonKey) {
  cachedClient = createClient(supabaseUrl.trim(), supabaseAnonKey.trim(), {
    auth: {
      persistSession: true,
      autoRefreshToken: true,
      detectSessionInUrl: true,
    },
  });
}

export function getSupabaseClient(): SupabaseClient | null {
  return cachedClient;
}
