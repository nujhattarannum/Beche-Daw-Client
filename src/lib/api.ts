// lib/api.ts
import { getJwtToken } from "./auth-client";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

export async function apiFetch<T>(
  path: string,
  options: RequestInit & { token?: string } = {}
): Promise<T> {
  const { token, headers, ...rest } = options;
  const resolvedToken = token ?? (await getJwtToken());

  const res = await fetch(`${API_URL}${path}`, {
    ...rest,
    credentials: rest.credentials ?? "include",
    headers: {
      ...(rest.body ? { "Content-Type": "application/json" } : {}),
      ...(resolvedToken ? { Authorization: `Bearer ${resolvedToken}` } : {}),
      ...headers,
    },
    cache: rest.cache ?? "no-store",
  });

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: "Request failed" }));
    throw new Error(err.message || `HTTP ${res.status}`);
  }
  return res.json();
}