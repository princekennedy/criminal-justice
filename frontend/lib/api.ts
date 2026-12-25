export function getApiUrl(): string {
  if (typeof window !== "undefined") {
    const runtime = (window as Window & { __ENV__?: { API_URL?: string } }).__ENV__?.API_URL;
    return runtime || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
  }
  return process.env.API_URL || process.env.NEXT_PUBLIC_API_URL || "http://localhost:8080";
}
