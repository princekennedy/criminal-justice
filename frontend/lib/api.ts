import type { BackendUser, LoginResponse } from "./types";

const TOKEN_KEY = "shieldops-access-token";

export function getApiUrl(): string {
  if (typeof window !== "undefined") {
    const runtime = (window as Window & { __ENV__?: { API_URL?: string } }).__ENV__?.API_URL;
    return runtime || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
  }
  return process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
}

export function getAccessToken(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(TOKEN_KEY);
  } catch {
    return null;
  }
}

export function setAccessToken(token: string): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(TOKEN_KEY, token);
  } catch {
    // ignore storage errors
  }
}

export function clearAccessToken(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(TOKEN_KEY);
  } catch {
    // ignore storage errors
  }
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function apiFetch<T>(
  path: string,
  options: RequestInit = {},
  auth = true
): Promise<T> {
  const headers = new Headers(options.headers);
  if (!headers.has("Content-Type") && options.body && !(options.body instanceof FormData)) {
    headers.set("Content-Type", "application/json");
  }
  if (auth) {
    const token = getAccessToken();
    if (token) {
      headers.set("Authorization", `Bearer ${token}`);
    }
  }

  const res = await fetch(`${getApiUrl()}${path}`, {
    ...options,
    headers,
  });

  if (!res.ok) {
    let message = `Request failed (${res.status})`;
    try {
      const contentType = res.headers.get("content-type") || "";
      if (contentType.includes("json")) {
        const body = (await res.json()) as {
          detail?: string;
          message?: string;
          error?: string;
          title?: string;
        };
        message = body.detail || body.message || body.error || body.title || message;
      } else {
        const text = await res.text();
        if (text) message = text;
      }
    } catch {
      // keep default message
    }
    throw new ApiError(res.status, message);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return (await res.json()) as T;
}

export const authApi = {
  login(email: string, password: string): Promise<LoginResponse> {
    return apiFetch<LoginResponse>(
      "/api/auth/login",
      {
        method: "POST",
        body: JSON.stringify({ email, password }),
      },
      false
    );
  },

  me(): Promise<BackendUser> {
    return apiFetch<BackendUser>("/api/auth/me");
  },
};
