"use server";
import axios from "axios";
import { cookies } from "next/headers";

const BackendUrl =
  process.env.BACKEND_URL ||
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  "http://localhost:3000";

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

/**
 * Stores the session. `planPending` is a routing hint for middleware only:
 * the backend enforces plan selection on its own, so tampering with the
 * cookie gains nothing.
 */
async function saveSessionTokens({ accessToken, refreshToken, planChosen }) {
  const cookieStore = await cookies();
  cookieStore.set("accessToken", accessToken, accessCookieOptions);
  cookieStore.set("refreshToken", refreshToken, refreshCookieOptions);
  if (planChosen === false) {
    cookieStore.set("planPending", "1", accessCookieOptions);
  } else {
    cookieStore.delete("planPending");
  }
}

/** Converts an axios failure into a plain, serialisable result for client components. */
function failure(error, fallback) {
  const data = error.response?.data;
  const raw = data?.message;
  const message = Array.isArray(raw) ? raw.join(", ") : raw;
  return {
    success: false,
    status: error.response?.status,
    code: data?.code,
    message: error.response
      ? message || fallback
      : "We can't reach the server right now. Please try again in a moment.",
    retryAfter: data?.retryAfter,
    email: data?.email,
  };
}

async function post(path, body, fallback) {
  try {
    const res = await axios.post(`${BackendUrl}${path}`, body);
    return { success: true, data: res.data };
  } catch (error) {
    return failure(error, fallback);
  }
}

// ───────────── Sign up and email verification ─────────────

/** Creates the account and emails a code. The user is not signed in until the code is verified. */
export async function signup(name, email, password) {
  const result = await post("/auth/signup", { name, email, password }, "Signup failed");
  if (!result.success) return result;
  return { success: true, email: result.data.email, expiresInMinutes: result.data.expiresInMinutes };
}

export async function verifyEmail(email, code) {
  const result = await post("/auth/verify-email", { email, code }, "Verification failed");
  if (!result.success) return result;
  await saveSessionTokens(result.data);
  return { success: true, planChosen: result.data.planChosen, role: result.data.role };
}

export async function resendVerification(email) {
  const result = await post("/auth/resend-verification", { email }, "Could not send a new code");
  return result.success ? { success: true } : result;
}

// ───────────── Sign in ─────────────

export async function login(email, password) {
  const result = await post("/auth/signin", { email, password }, "Login failed");
  if (!result.success) return result;
  await saveSessionTokens(result.data);
  return {
    success: true,
    message: "Login successful",
    planChosen: result.data.planChosen,
    role: result.data.role,
  };
}

export async function requestLoginCode(email) {
  const result = await post("/auth/login-otp/request", { email }, "Could not send a code");
  return result.success ? { success: true } : result;
}

export async function loginWithCode(email, code) {
  const result = await post("/auth/login-otp/verify", { email, code }, "Sign-in failed");
  if (!result.success) return result;
  await saveSessionTokens(result.data);
  return { success: true, planChosen: result.data.planChosen, role: result.data.role };
}

// ───────────── Password reset ─────────────

export async function requestPasswordReset(email) {
  const result = await post("/auth/forgot-password", { email }, "Could not send a code");
  return result.success ? { success: true } : result;
}

export async function resetPassword(email, code, newPassword) {
  const result = await post(
    "/auth/reset-password",
    { email, code, newPassword },
    "Could not reset your password",
  );
  return result.success ? { success: true, message: result.data.message } : result;
}

// ───────────── Plan selection ─────────────

/**
 * Keeps the routing cookie in step with what the backend says.
 * `pending` is true while the user still has to choose a plan.
 */
export async function setPlanPending(pending) {
  const cookieStore = await cookies();
  if (pending) cookieStore.set("planPending", "1", accessCookieOptions);
  else cookieStore.delete("planPending");
  return { success: true };
}

export async function chooseFreePlan() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;
  if (!accessToken) return { success: false, message: "Please sign in again." };
  try {
    await axios.post(
      `${BackendUrl}/user/plan/free`,
      {},
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );
    cookieStore.delete("planPending");
    return { success: true };
  } catch (error) {
    return failure(error, "Could not save your plan");
  }
}

// ───────────── Session ─────────────

export async function refreshToken() {
  const cookieStore = await cookies();
  const refreshToken = cookieStore.get("refreshToken")?.value;
  if (!refreshToken) {
    return false;
  }
  try {
    const res = await axios.post(
      `${BackendUrl}/auth/refresh`,
      {},
      { headers: { Authorization: `Bearer ${refreshToken}` } },
    );
    const { accessToken: newAccessToken, refreshToken: newRefreshToken } =
      res.data;
    cookieStore.set("accessToken", newAccessToken, accessCookieOptions);
    cookieStore.set("refreshToken", newRefreshToken, refreshCookieOptions);
    return true;
  } catch {
    cookieStore.delete("accessToken");
    cookieStore.delete("refreshToken");
    cookieStore.delete("planPending");
    return false;
  }
}

export async function logout() {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;
  try {
    if (accessToken) {
      await axios.post(
        `${BackendUrl}/auth/signout`,
        {},
        { headers: { Authorization: `Bearer ${accessToken}` } },
      );
    }
  } catch {
    // Clear the session even if the server token is already expired.
  }
  cookieStore.delete("accessToken");
  cookieStore.delete("refreshToken");
  cookieStore.delete("planPending");
  return { success: true };
}

// ───────────── AI generation ─────────────

async function authedPost(path) {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;
  if (!accessToken) {
    return { success: false, status: 401, message: "Authentication required" };
  }
  try {
    const response = await axios.post(
      `${BackendUrl}${path}`,
      {},
      { headers: { Authorization: `Bearer ${accessToken}` } },
    );
    return { success: true, data: response.data };
  } catch (error) {
    return {
      success: false,
      status: error.response?.status || 500,
      message: error.response?.data?.message || "Generation request failed",
      data: error.response?.data,
    };
  }
}

export async function generateStartup(startupId, moduleSlug) {
  const path = moduleSlug
    ? `/startups/${startupId}/${moduleSlug}/generate`
    : `/startup/${startupId}/generate`;
  return authedPost(path);
}

/** Re-runs one section of the startup plan, regenerating anything it depends on first. */
export async function retryGenerationModule(startupId, moduleKey) {
  return authedPost(`/startup/${startupId}/generation/retry/${moduleKey}`);
}
