export async function apiFetch<T>(path: string, options?: RequestInit): Promise<T> {
  const base = typeof window === "undefined" ? (process.env.BACKEND_URL ?? "http://backend:8000") : "";
  const res = await fetch(`${base}${path}`, options);
  if (!res.ok) {
    throw new Error(`API error ${res.status}: ${res.statusText}`);
  }
  return res.json() as Promise<T>;
}
