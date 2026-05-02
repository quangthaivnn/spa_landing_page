import { createClient, type SupabaseClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL?.trim();
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY?.trim();

const missingEnvHint =
  ' Trên Vercel: Project → Settings → Environment Variables → thêm biến cho Production (và Preview nếu cần) → Redeploy.';

if (!supabaseUrl) {
  throw new Error(`Thiếu VITE_SUPABASE_URL.${missingEnvHint}`);
}
if (!supabaseAnonKey) {
  throw new Error(`Thiếu VITE_SUPABASE_PUBLISHABLE_DEFAULT_KEY.${missingEnvHint}`);
}

export const primarySupabase: SupabaseClient = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    storageKey: 'sb-landing-auth-token',
    persistSession: true,
    autoRefreshToken: true,
    detectSessionInUrl: true,
  },
});
