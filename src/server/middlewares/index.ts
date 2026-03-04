import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { verifyAuth } from '@/lib/helpers/authUtils';
import { checkSubscription } from '@/lib/helpers/paymentUtils';

const PUBLIC_PATHS = [
  '/',
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/api/auth',
  '/api/public',
  '/_next',
  '/fonts',
  '/image-assets',
];

const ADMIN_PATHS = ['/admin', '/api/admin'];
const COURSE_REP_PATHS = ['/upload-note', '/api/notes/upload'];
const PRIME_PATHS = ['/voho', '/api/voho'];

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  // Allow public paths
  if (PUBLIC_PATHS.some(path => pathname.startsWith(path))) {
    return NextResponse.next();
  }

  // Get auth token from cookie
  const token = request.cookies.get('auth_token')?.value;
  if (!token) {
    return redirectToLogin(request);
  }

  try {
    // Verify token and extract user info
    const decoded = await verifyAuth(token);
    if (!decoded) {
      return redirectToLogin(request);
    }

    const { user, deviceId } = decoded;

    // Check device ID match
    if (user.deviceId && user.deviceId !== deviceId) {
      return redirectToLogin(request, 'This account is already active on another device');
    }

    // Check role-based access
    if (ADMIN_PATHS.some(path => pathname.startsWith(path))) {
      if (!['DEVELOPER', 'FACULTYHEAD'].includes(user.role)) {
        return NextResponse.redirect(new URL('/unauthorized', request.url));
      }
    }

    if (COURSE_REP_PATHS.some(path => pathname.startsWith(path))) {
      if (!['DEVELOPER', 'FACULTYHEAD', 'COURSEREP'].includes(user.role)) {
        return NextResponse.redirect(new URL('/unauthorized', request.url));
      }
    }

    // Check subscription for Prime features
    if (PRIME_PATHS.some(path => pathname.startsWith(path))) {
      const hasValidSubscription = await checkSubscription(user.id);
      if (!hasValidSubscription) {
        return NextResponse.redirect(new URL('/upgrade', request.url));
      }
    }

    // Add user info to request headers for API routes
    if (pathname.startsWith('/api')) {
      const requestHeaders = new Headers(request.headers);
      requestHeaders.set('x-user-id', user.id);
      requestHeaders.set('x-user-role', user.role);
      requestHeaders.set('x-device-id', deviceId);

      return NextResponse.next({
        request: {
          headers: requestHeaders,
        },
      });
    }

    return NextResponse.next();
  } catch (error) {
    console.error('Middleware error:', error);
    return redirectToLogin(request);
  }
}

function redirectToLogin(request: NextRequest, error?: string) {
  const url = new URL('/login', request.url);
  if (error) {
    url.searchParams.set('error', error);
  }
  url.searchParams.set('returnUrl', request.url);
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ['/((?!_next/static|favicon.ico|images/).*)'],
};