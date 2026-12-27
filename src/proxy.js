import { NextResponse } from "next/server";

const protectedPrefixes = ["/app", "/main", "/processing", "/admin", "/auth/ChoosePlan"];
// Where a signed-in user has no business being: they get sent onward instead.
const guestOnly = ["/auth/Login", "/auth/Signup", "/auth/ForgotPassword"];
// Pages that require a chosen plan. Everything else a signed-in user can see.
const planRequiredPrefixes = ["/app", "/main", "/processing"];

function matches(pathname, prefix) {
  return pathname === prefix || pathname.startsWith(`${prefix}/`);
}

export function proxy(request) {
  const { pathname } = request.nextUrl;
  const accessToken = request.cookies.get("accessToken")?.value;
  const planPending = request.cookies.get("planPending")?.value === "1";

  if (!accessToken && protectedPrefixes.some((prefix) => matches(pathname, prefix))) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/Login";
    url.search = "";
    url.searchParams.set("next", pathname);
    return NextResponse.redirect(url);
  }

  if (accessToken && planPending && planRequiredPrefixes.some((prefix) => matches(pathname, prefix))) {
    const url = request.nextUrl.clone();
    url.pathname = "/auth/ChoosePlan";
    url.search = "";
    return NextResponse.redirect(url);
  }

  if (accessToken && guestOnly.some((path) => pathname === path)) {
    const url = request.nextUrl.clone();
    url.pathname = planPending ? "/auth/ChoosePlan" : "/app/Overview";
    url.search = "";
    return NextResponse.redirect(url);
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/app/:path*", "/main", "/processing/:path*", "/admin/:path*", "/auth/:path*"],
};
