"use client";
import { createAuthClient } from "better-auth/react";
import { jwtClient, inferAdditionalFields } from "better-auth/client/plugins";
import type { auth } from "./auth";

export const authClient = createAuthClient({
  // Same-origin by default; set NEXT_PUBLIC_APP_URL when the client is served elsewhere.
  ...(process.env.NEXT_PUBLIC_APP_URL ? { baseURL: process.env.NEXT_PUBLIC_APP_URL } : {}),
  plugins: [jwtClient(), inferAdditionalFields<typeof auth>()],
});

export const { useSession, signIn, signUp, signOut } = authClient;

let tokenCache: { value: string; expiresAt: number } | null = null;
export function clearTokenCache() { tokenCache = null; }

/**
 * Obtain a BetterAuth JWT for the Express API.
 * Uses authClient.token() when the installed plugin exposes it,
 * otherwise falls back to GET /api/auth/token (jwt plugin endpoint).
 */
export async function getAuthToken(): Promise<string | null> {
  if (tokenCache && tokenCache.expiresAt > Date.now()) return tokenCache.value;
  try {
    const maybeToken = (authClient as unknown as {
      token?: () => Promise<{ data?: { token?: string } | null }>;
    }).token;
    if (typeof maybeToken === "function") {
      const res = await maybeToken();
      const token = res?.data?.token;
      if (token) { tokenCache = { value: token, expiresAt: Date.now() + 4 * 60_000 }; return token; }
    }
    const res = await fetch("/api/auth/token", { credentials: "include" });
    if (!res.ok) return null;
    const body = (await res.json().catch(() => null)) as { token?: string; data?: { token?: string } } | null;
    const token = body?.token ?? body?.data?.token ?? null;
    if (token) tokenCache = { value: token, expiresAt: Date.now() + 4 * 60_000 };
    return token;
  } catch {
    return null;
  }
}

export function dashboardPathForRole(role?: string | null): string {
  if (role === "admin") return "/dashboard/admin";
  if (role === "manager") return "/dashboard/manager";
  return "/dashboard/customer";
}
