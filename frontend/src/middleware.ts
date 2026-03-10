import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

/**
 * Next.js Edge Middleware for authentication routing.
 *
 * - Redirects unauthenticated users away from protected pages to /login
 * - Redirects authenticated users away from /login to /dashboard
 *
 * Note: This checks for the presence of the auth_token cookie/header.
 * Actual token validation happens server-side via the Laravel API.
 */

const PUBLIC_PATHS = ['/login'];
const PROTECTED_PREFIX = ['/', '/dashboard', '/tasks'];

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Check for auth token in cookies (set by client-side JS)
  const token = request.cookies.get('auth_token')?.value;

  const isPublicPath = PUBLIC_PATHS.includes(pathname);

  // If authenticated user tries to access /login, redirect to dashboard
  if (isPublicPath && token) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // If unauthenticated user tries to access protected routes, redirect to login
  if (!isPublicPath && !token && pathname !== '/') {
    const loginUrl = new URL('/login', request.url);
    loginUrl.searchParams.set('redirect', pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    /*
     * Match all request paths except:
     * - _next/static (static files)
     * - _next/image (image optimization)
     * - favicon.ico
     * - public files
     */
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)',
  ],
};
