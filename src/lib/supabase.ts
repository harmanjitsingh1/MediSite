import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || '';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || '';

// Mock mode if keys are not provided. This allows the application to be previewed
// fully even without the user linking their real Supabase project yet.
export const isMockMode = !supabaseUrl || !supabaseAnonKey;

export const supabase = isMockMode 
  ? null 
  : createClient(supabaseUrl, supabaseAnonKey);

export function getSupabase() {
  if (isMockMode || !supabase) {
    console.warn("Supabase keys missing. Running in mock local mode.");
  }
  return supabase;
}
