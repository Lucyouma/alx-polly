/**
 * Server-side Supabase client factory.
 * 
 * What: Creates a Supabase client configured for server-side operations.
 * Why: Provides a client that can access cookies for auth in server components.
 * Inputs: None directly, but uses cookies from the request.
 * Returns: Configured Supabase client instance.
 * Side Effects: Throws an error if environment variables are missing.
 * 
 * @returns A Supabase client configured for server-side use
 */
import { createClient as createSupabaseClient } from '@supabase/supabase-js';
import { cookies } from 'next/headers';

export const createClient = () => {
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  
  // Validate environment variables are present
  if (!supabaseUrl || !supabaseAnonKey) {
    throw new Error('Missing Supabase environment variables');
  }

  // Get cookie store from Next.js
  const cookieStore = cookies();
  
  // Create and return client with cookie handling for auth
  return createSupabaseClient(
    supabaseUrl,
    supabaseAnonKey,
    {
      cookies: {
        get(name) {
          return cookieStore.get(name)?.value;
        },
      },
    }
  );
};