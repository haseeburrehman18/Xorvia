"use client";
import { api } from "./api";
import { setPlanPending } from "./actions/auth";
import { ACTIVE_STARTUP_KEY } from "./format";

/** Only same-site paths are honoured, so a crafted ?next= cannot send people elsewhere. */
function safeNext(next) {
  return typeof next === "string" && next.startsWith("/") && !next.startsWith("//")
    ? next
    : null;
}

/**
 * Decides where a freshly signed-in user should land. The backend is the
 * source of truth: administrators go to the admin panel, anyone who has not
 * chosen a plan goes to plan selection, and everyone else resumes their
 * workspace (or creates their first startup).
 */
export async function resolveDestination(next) {
  const { data: me } = await api.get("/user");
  await setPlanPending(me.planChosen === false);

  if (me.role === "ADMIN") return safeNext(next)?.startsWith("/admin") ? safeNext(next) : "/admin/dashboard";
  if (me.planChosen === false) return "/auth/ChoosePlan";

  try {
    const response = await api.get("/startup");
    const startups = Array.isArray(response.data) ? response.data : [];
    if (startups.length > 0) {
      const latest = [...startups].sort(
        (a, b) => new Date(b.createdAt) - new Date(a.createdAt),
      )[0];
      localStorage.setItem(ACTIVE_STARTUP_KEY, latest.id);
      return safeNext(next) ?? "/app/Overview";
    }
  } catch {
    // Fall through to /main, which can recover from an empty workspace.
  }
  return "/main";
}
