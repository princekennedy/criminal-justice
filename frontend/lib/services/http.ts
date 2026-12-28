const TOKEN_KEY = "shieldops-access-token";

function normalizeApiUrl(raw: string): string {
  let base = raw.trim().replace(/\/+$/, "");
  base = base.replace(/\/api\/auth\/login$/i, "");
  base = base.replace(/\/api$/i, "");
  return base;
}

export function getApiUrl(): string {
  let raw = "http://localhost:8080";
  if (typeof window !== "undefined") {
    const runtime = (window as Window & { __ENV__?: { API_URL?: string } }).__ENV__?.API_URL;
    raw = runtime || process.env.NEXT_PUBLIC_API_URL || raw;
  } else {
    raw = process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || raw;
  }
  return normalizeApiUrl(raw);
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

export function unwrapList<T>(data: { content: T[] } | T[]): T[] {
  return Array.isArray(data) ? data : data.content ?? [];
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
