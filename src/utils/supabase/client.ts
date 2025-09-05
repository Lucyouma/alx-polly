/**
 * Supabase client for browser-side operations.
 * 
 * What: Creates and exports a Supabase client instance for client-side use.
 * Why: Provides a configured client for browser-side API calls to Supabase.
 * Side Effects: Throws an error if environment variables are missing.
 * Performance: Creates a single instance to be reused across the application.
 */
import { createClient } from '@supabase/supabase-js';

// Get environment variables for Supabase configuration
const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

// Validate environment variables are present
if (!supabaseUrl || !supabaseAnonKey) {
  throw new Error('Missing Supabase environment variables');
}

/**
 * Configured Supabase client for browser-side operations.
 * Uses the anonymous key which has limited permissions based on RLS policies.
 */
export const supabase = createClient(supabaseUrl, supabaseAnonKey);