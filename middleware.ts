/**
 * Authentication middleware for Next.js routes.
 * 
 * What: Handles route protection and redirects based on authentication state.
 * Why: Provides server-side protection for routes before rendering components.
 * Side Effects: 
 *   - Redirects authenticated users away from auth pages
 *   - Redirects unauthenticated users away from protected pages
 * Performance: Runs on the edge before page rendering
 */
import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createClient } from '@/utils/supabase/server';
import { cookies } from 'next/headers';

// Define which routes should be protected
const protectedRoutes = [
  '/dashboard',
  // Add other protected routes here
];

// Define which routes should be accessible only to non-authenticated users
const authRoutes = [
  '/login',
  '/register',
];

/**
 * Middleware function that runs before page rendering.
 * 
 * What: Checks authentication state and redirects users accordingly.
 * Why: Prevents unauthorized access to protected routes and improves UX.
 * Inputs: NextRequest object containing request information
 * Returns: NextResponse with redirect or continuation
 * 
 * @param {NextRequest} request - The incoming request
 * @returns {Promise<NextResponse>} Response with redirect or continuation
 */
export async function middleware(request: NextRequest) {
  const cookieStore = cookies();
  const supabase = createClient(cookieStore);
  
  // Check if the user is authenticated
  const { data: { session } } = await supabase.auth.getSession();
  const isAuthenticated = !!session;
  const path = request.nextUrl.pathname;
  
  // Redirect authenticated users away from auth pages
  if (isAuthenticated && authRoutes.some(route => path.startsWith(route))) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }
  
  // Redirect unauthenticated users away from protected pages
  if (!isAuthenticated && protectedRoutes.some(route => path.startsWith(route))) {
    return NextResponse.redirect(new URL('/login', request.url));
  }
  
  return NextResponse.next();
}

// Configure the middleware to run on specific paths
export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};