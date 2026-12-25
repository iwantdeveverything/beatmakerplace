import { createClient, SupabaseClient } from '@supabase/supabase-js';
import { resolveEnvConfig } from './env';

const resolvedEnv = resolveEnvConfig({
  NEXT_PUBLIC_SUPABASE_URL: process.env.NEXT_PUBLIC_SUPABASE_URL,
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY:
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY,
  NEXT_PUBLIC_SUPABASE_ANON_KEY: process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY,
  NEXT_PUBLIC_DEFAULT_WHATSAPP: process.env.NEXT_PUBLIC_DEFAULT_WHATSAPP,
  NEXT_PUBLIC_DEFAULT_BRAND_NAME: process.env.NEXT_PUBLIC_DEFAULT_BRAND_NAME,
});

export const isSupabaseConfigured = resolvedEnv.isSupabaseConfigured;

let supabase: SupabaseClient | null = null;

if (isSupabaseConfigured) {
  try {
    supabase = createClient(
      resolvedEnv.supabase.url,
      resolvedEnv.supabase.publishableKey
    );
  } catch (error) {
    console.error('Failed to initialize Supabase client:', error);
  }
}

export { supabase };
