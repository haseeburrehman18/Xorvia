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

async function saveSessionTokens({ accessToken, refreshToken }) {
  const cookieStore = await cookies();
  cookieStore.set("accessToken", accessToken, accessCookieOptions);
  cookieStore.set("refreshToken", refreshToken, refreshCookieOptions);
}

export async function signup(name, email, password) {
  try {
    await axios.post(`${BackendUrl}/auth/signup`, { name, email, password });
    return await login(email, password);
  } catch (error) {
    const message = error.response?.data?.message;
    return {
      success: false,
      message: Array.isArray(message)
        ? message.join(", ")
        : message || "Signup failed",
    };
  }
}

export async function login(email, password) {
  try {
    const res = await axios.post(
      `${BackendUrl}/auth/signin`,
      { email, password },
      { withCredentials: true },
    );

    await saveSessionTokens(res.data);

    return { success: true, message: "Login successful" };
  } catch (error) {
    return {
      success: false,
      message: error.response?.data?.message || "Login failed",
    };
  }
}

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

    return false;
  }
}
export async function generateStartup(startupId, moduleSlug) {
  const cookieStore = await cookies();
  const accessToken = cookieStore.get("accessToken")?.value;
  const path = moduleSlug
    ? `/startups/${startupId}/${moduleSlug}/generate`
    : `/startup/${startupId}/generate`;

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
  return { success: true };
}

