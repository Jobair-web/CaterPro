import { NextResponse, type NextRequest } from "next/server";

/**
 * UX-only guard: bounce clearly-signed-out visitors from /dashboard to /login.
 * Real authorisation happens in the dashboard shell (session + role) and on
 * the Express API (JWT verification). Session-pending state is handled
 * client-side, so a logged-in refresh is never redirected by the shell.
 */
export function middleware(request: NextRequest) {
  const hasSessionCookie = request.cookies.getAll().some((c) => c.name.includes("session_token"));
  if (!hasSessionCookie) {
    const login = new URL("/login", request.url);
    login.searchParams.set("callback", request.nextUrl.pathname);
    return NextResponse.redirect(login);
  }
  return NextResponse.next();
}
export const config = { matcher: ["/dashboard/:path*"] };
