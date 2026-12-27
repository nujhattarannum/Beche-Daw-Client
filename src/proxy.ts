import { NextRequest, NextResponse } from "next/server";

const PROTECTED_PREFIXES = [
  "/dashboard",
  "/checkout",
  "/become-seller",
];

// Update these to match the exact cookie names set by BetterAuth / your auth flow
const SESSION_COOKIE_NAMES = [
  "better-auth.session_token",
  "__Secure-better-auth.session_token",
  "better-auth.session_data",
  "bechedaw_token",
];

function hasSessionCookie(request: NextRequest): boolean {
  return SESSION_COOKIE_NAMES.some((name) =>
    Boolean(request.cookies.get(name)?.value)
  );
}

function isSafeInternalPath(target: string): boolean {
  return target.startsWith("/") && !target.startsWith("//");
}

export function proxy(request: NextRequest) {
  const { pathname, search } = request.nextUrl;

  const isProtected = PROTECTED_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );

  if (isProtected && !hasSessionCookie(request)) {
    const requestedPath = `${pathname}${search}`;
    const loginUrl = new URL("/login", request.url);

    if (isSafeInternalPath(requestedPath)) {
      loginUrl.searchParams.set("next", requestedPath);
    }

    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*",
    "/checkout/:path*",
    "/become-seller/:path*",
  ],
};