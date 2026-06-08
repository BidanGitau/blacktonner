// Server-only API helper used by route loaders. The browser-side axios client
// in `./api` can use a relative `/api` path because the SPA is served from the
// same origin, but server loaders always need an absolute URL.

const RAW =
  process.env.API_URL ??
  process.env.VITE_API_URL ??
  "http://localhost:3000/api";

function normalise(base: string) {
  const trimmed = base.replace(/\/+$/, "");
  if (/^https?:\/\//i.test(trimmed)) {
    const url = new URL(trimmed);
    if (!url.pathname || url.pathname === "/") url.pathname = "/api";
    return url.toString().replace(/\/+$/, "");
  }
  return trimmed;
}

export const SERVER_API_URL = normalise(RAW);

export async function serverFetch<T>(
  path: string,
  init?: RequestInit & { searchParams?: Record<string, string | number | undefined> },
): Promise<T> {
  const { searchParams, ...rest } = init ?? {};
  const url = new URL(`${SERVER_API_URL}${path.startsWith("/") ? path : `/${path}`}`);
  if (searchParams) {
    for (const [key, value] of Object.entries(searchParams)) {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }
  const res = await fetch(url, {
    ...rest,
    headers: { Accept: "application/json", ...(rest.headers ?? {}) },
  });
  if (!res.ok) {
    throw new Response(`Upstream API error: ${res.status}`, { status: res.status });
  }
  return (await res.json()) as T;
}
