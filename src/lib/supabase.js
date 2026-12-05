// Supabase is optional and lazy-loaded. The large auth/database client is not
// downloaded on the first screen unless a valid project has been configured.
const url = (import.meta.env.VITE_SUPABASE_URL || '').trim();
const anonKey = (import.meta.env.VITE_SUPABASE_ANON_KEY || '').trim();

let configError = '';
let enabled = false;

if (url && anonKey) {
  try {
    const parsed = new URL(url);
    if (!['http:', 'https:'].includes(parsed.protocol)) throw new Error('Supabase URL must start with http:// or https://');
    enabled = true;
  } catch (error) {
    configError = error?.message || 'Supabase configuration is invalid';
    console.warn('Minasan: Supabase disabled —', configError);
  }
} else if (url || anonKey) {
  configError = 'Supabase URL and anon key must be provided together';
}

export const supabaseEnabled = enabled;
export const supabaseConfigError = configError;

let clientPromise = null;

export function getSupabase() {
  if (!supabaseEnabled) return Promise.resolve(null);
  if (!clientPromise) {
    clientPromise = import('@supabase/supabase-js')
      .then(({ createClient }) => createClient(url, anonKey))
      .catch((error) => {
        console.warn('Minasan: Supabase client could not load —', error);
        return null;
      });
  }
  return clientPromise;
}
