import { getAuthToken, clearTokenCache } from "./auth-client";

export const API_BASE = (process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000").replace(/\/$/, "");

export class ApiError extends Error {
  status: number;
  constructor(message: string, status = 0) { super(message); this.status = status; }
}

interface ApiOptions extends Omit<RequestInit, "body"> {
  body?: unknown;
  auth?: boolean; // attach Bearer JWT (default true; silently skipped when signed out)
}

async function request<T>(path: string, options: ApiOptions = {}, retried = false): Promise<T> {
  const { body, auth = true, headers, ...rest } = options;
  const finalHeaders: Record<string, string> = { ...(headers as Record<string, string>) };
  if (body !== undefined) finalHeaders["Content-Type"] = "application/json";
  if (auth) {
    const token = await getAuthToken();
    if (token) finalHeaders["Authorization"] = `Bearer ${token}`;
  }
  let res: Response;
  try {
    res = await fetch(`${API_BASE}${path}`, {
      ...rest,
      headers: finalHeaders,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError("Could not reach the CaterPro server. Please check your connection and try again.");
  }
  const payload = (await res.json().catch(() => null)) as
    | { success?: boolean; data?: T; message?: string }
    | T
    | null;
  if (res.status === 401 && auth && !retried) {
    clearTokenCache();
    return request<T>(path, options, true);
  }
  if (!res.ok || (payload && typeof payload === "object" && "success" in payload && payload.success === false)) {
    const message =
      (payload as { message?: string } | null)?.message ||
      (res.status === 401 ? "Please sign in to continue."
        : res.status === 403 ? "You do not have permission to do that."
        : res.status === 404 ? "The requested item was not found."
        : "Something went wrong. Please try again.");
    throw new ApiError(message, res.status);
  }
  // Unwrap { success, data } envelope; tolerate direct shapes too.
  if (payload && typeof payload === "object" && "success" in payload && "data" in payload) {
    return (payload as { data: T }).data;
  }
  return payload as T;
}

export const apiFetch = <T,>(path: string, options?: ApiOptions) => request<T>(path, options);
export const apiGet = <T,>(path: string, auth = true) => request<T>(path, { method: "GET", auth });
export const apiPost = <T,>(path: string, body?: unknown, auth = true) => request<T>(path, { method: "POST", body, auth });
export const apiPatch = <T,>(path: string, body?: unknown) => request<T>(path, { method: "PATCH", body });
export const apiDelete = <T,>(path: string) => request<T>(path, { method: "DELETE" });

export function friendlyError(err: unknown, fallback = "Something went wrong. Please try again."): string {
  return err instanceof Error && err.message ? err.message : fallback;
}
