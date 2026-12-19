/** Small fetch wrapper: JSON in, JSON out, throws the API's error message. */
export async function api<T = unknown>(url: string, method = "GET", body?: unknown): Promise<T> {
  const res = await fetch(url, {
    method,
    headers: body !== undefined ? { "Content-Type": "application/json" } : undefined,
    body: body !== undefined ? JSON.stringify(body) : undefined,
    credentials: "same-origin",
  });
  if (res.status === 204) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.error ?? `Request failed (${res.status})`);
  return data as T;
}

export type Me = { id: number; email: string; role: "user" | "admin"; fname: string; lname: string } | null;

/** Only allow redirects to paths on this site (prevents open redirects via ?next=). */
export function safeNext(next: unknown, fallback = "/bikes"): string {
  return typeof next === "string" && next.startsWith("/") && !next.startsWith("//") ? next : fallback;
}

export const money = (n: number) => `${n.toFixed(2)} TND`;
