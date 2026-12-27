
import axios from "axios";
import { refreshToken } from "./actions/auth";

const backendUrl =
  process.env.NEXT_PUBLIC_BACKEND_URL ||
  (process.env.NODE_ENV === "development" ? "http://localhost:3000" : "");

export const api = axios.create({
  baseURL: backendUrl,
  headers: {
    "Content-Type": "application/json",
  },
});

function getAccessToken() {
  if (typeof document === "undefined") return null;

  const tokenCookie = document.cookie
    .split("; ")
    .find((cookie) => cookie.startsWith("accessToken="));

  return tokenCookie
    ? decodeURIComponent(tokenCookie.slice("accessToken=".length))
    : null;
}

api.interceptors.request.use((config) => {
  if (!backendUrl) {
    return Promise.reject(
      new Error(
        "Backend URL is not configured. Set NEXT_PUBLIC_BACKEND_URL in the Vercel project and redeploy.",
      ),
    );
  }

  const accessToken = getAccessToken();
  if (accessToken) {
    config.headers.Authorization = `Bearer ${accessToken}`;
  }
  return config;
});

let refreshInFlight;

function redirectTo(path) {
  if (typeof window !== 'undefined' && window.location.pathname !== path.split('?')[0]) {
    window.location.href = path;
  }
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    // The backend blocks plan-gated routes until a plan is chosen.
    if (error.response?.status === 403 && error.response?.data?.code === 'PLAN_REQUIRED') {
      redirectTo('/auth/ChoosePlan');
      return Promise.reject(error);
    }
    if (
      error.response?.status !== 401 ||
      !originalRequest ||
      originalRequest._retry ||
      originalRequest.url?.includes("/auth/refresh")
    ) {
      return Promise.reject(error);
    }

    originalRequest._retry = true;
    refreshInFlight ??= refreshToken().finally(() => {
      refreshInFlight = undefined;
    });

    if (await refreshInFlight) {
      return api(originalRequest);
    }

    if (
      typeof window !== "undefined" &&
      !window.location.pathname.startsWith("/auth")
    ) {
      const inactive = /inactive/i.test(String(error.response?.data?.message ?? ''));
      window.location.href = inactive ? '/auth/Login?error=ACCOUNT_INACTIVE' : '/auth/Login';
    }

    return Promise.reject(error);
  },
);
