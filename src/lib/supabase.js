import { createClient } from '@supabase/supabase-js';

const url = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

let client = null;
let configError = '';

if (url && anonKey) {
  try {
    const parsed = new URL(url);
    if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('Supabase URL must start with http:// or https://');
    client = createClient(parsed.toString(), anonKey);
  } catch (error) {
    configError = error?.message || 'Supabase configuration is invalid';
    console.warn('Minasan: Supabase disabled —', configError);
  }
}

export const supabase = client;
export const supabaseEnabled = Boolean(client);
export const supabaseConfigError = configError;
