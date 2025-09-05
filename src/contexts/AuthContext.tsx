'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '@/utils/supabase/client';
import { User, Session } from '@supabase/supabase-js';

/**
 * Type definition for the authentication context.
 * 
 * What: Defines the shape of the authentication context including user state, session,
 * loading state, and authentication methods.
 * Why: Provides type safety and autocompletion for consumers of the auth context.
 */
type AuthContextType = {
  user: User | null;
  session: Session | null;
  isLoading: boolean;
  signIn: (email: string, password: string) => Promise<{ error: any }>;
  signUp: (email: string, password: string) => Promise<{ error: any }>;
  signOut: () => Promise<void>;
};

/**
 * Authentication context for managing user authentication state.
 * 
 * What: Creates a React context for authentication state and methods.
 * Why: Enables sharing authentication state across the component tree without prop drilling.
 */
const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Authentication provider component that manages user authentication state.
 * 
 * What: Provides authentication state and methods to child components.
 * Why: Centralizes authentication logic and state management.
 * Inputs: children - React components that will have access to auth context
 * Side Effects: 
 *   - Subscribes to Supabase auth state changes
 *   - Updates local state when auth state changes
 *   - Cleans up subscription on unmount
 * Performance: Minimizes re-renders by only updating state when auth changes
 * 
 * @param {Object} props - Component props
 * @param {React.ReactNode} props.children - Child components
 */
export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Initialize auth state from existing session
    const getSession = async () => {
      const { data: { session }, error } = await supabase.auth.getSession();
      if (error) {
        console.error('Error getting session:', error);
      }
      setSession(session);
      setUser(session?.user ?? null);
      setIsLoading(false);
    };

    getSession();

    // Subscribe to auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setSession(session);
        setUser(session?.user ?? null);
        setIsLoading(false);
      }
    );

    // Cleanup subscription on unmount
    return () => {
      subscription.unsubscribe();
    };
  }, []);

  /**
   * Signs in a user with email and password.
   * 
   * What: Authenticates a user using Supabase auth.
   * Why: Provides a method for users to access protected resources.
   * Inputs: email and password credentials
   * Returns: Object containing error if sign-in fails
   * Side Effects: Updates auth state if successful
   * 
   * @param {string} email - User's email address
   * @param {string} password - User's password
   * @returns {Promise<{error: any}>} Result object with error if sign-in fails
   */
  const signIn = async (email: string, password: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    return { error };
  };

  /**
   * Registers a new user with email and password.
   * 
   * What: Creates a new user account using Supabase auth.
   * Why: Allows new users to register for the application.
   * Inputs: email and password for the new account
   * Returns: Object containing error if registration fails
   * Side Effects: Creates a new user in the auth system if successful
   * 
   * @param {string} email - User's email address
   * @param {string} password - User's password
   * @returns {Promise<{error: any}>} Result object with error if registration fails
   */
  const signUp = async (email: string, password: string) => {
    const { error } = await supabase.auth.signUp({ email, password });
    return { error };
  };

  /**
   * Signs out the current user.
   * 
   * What: Ends the user's session using Supabase auth.
   * Why: Allows users to securely log out of the application.
   * Side Effects: Clears the current session and updates auth state
   * 
   * @returns {Promise<void>}
   */
  const signOut = async () => {
    await supabase.auth.signOut();
  };

  const value = {
    user,
    session,
    isLoading,
    signIn,
    signUp,
    signOut,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

/**
 * Custom hook for accessing the authentication context.
 * 
 * What: Provides access to authentication state and methods.
 * Why: Simplifies consuming the auth context in components.
 * Returns: Authentication context value
 * Errors/Throws: Error if used outside of AuthProvider
 * 
 * @returns {AuthContextType} Authentication context value
 * @throws {Error} If used outside of AuthProvider
 * 
 * @example
 * ```ts
 * const { user, signOut } = useAuth();
 * if (user) {
 *   // User is authenticated
 * }
 * ```
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}