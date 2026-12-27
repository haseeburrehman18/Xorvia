import { NextResponse } from "next/server";

const accessCookieOptions = {
  httpOnly: false,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 60 * 60 * 24 * 7,
  path: "/",
};

const refreshCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax",
  maxAge: 60 * 60 * 24 * 7,
  path: "/",
};

export async function POST(request) {
  if (request.headers.get("origin") !== new URL(request.url).origin) {
    return NextResponse.json({ message: "Invalid sign-in callback" }, { status: 403 });
  }
  const { accessToken, refreshToken, planChosen } = await request.json();
  if (
    typeof accessToken !== "string" ||
    typeof refreshToken !== "string" ||
    !accessToken ||
    !refreshToken
  ) {
    return NextResponse.json({ message: "Missing session tokens" }, { status: 400 });
  }
  const response = NextResponse.json({ success: true });
  response.cookies.set("accessToken", accessToken, accessCookieOptions);
  response.cookies.set("refreshToken", refreshToken, refreshCookieOptions);
  // Routing hint only. The backend blocks plan-gated API calls regardless.
  if (planChosen === false) {
    response.cookies.set("planPending", "1", accessCookieOptions);
  } else {
    response.cookies.delete("planPending");
  }
  return response;
}
