import { clearTokens, getAccessToken, getRefreshToken, setTokens } from "./tokens";

export const API_URL = (process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000/api/v1").replace(/\/$/, "");

export class ApiError extends Error {
  readonly status: number;
  readonly code: string;
  readonly details?: unknown;
  constructor(status: number, code: string, message: string, details?: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.code = code;
    this.details = details;
  }
}

export const errorMessage = (e: unknown, fallback = "Something went wrong. Please try again.") =>
  e instanceof ApiError ? e.message : e instanceof Error && e.message ? e.message : fallback;

type Query = Record<string, string | number | boolean | null | undefined>;

export interface RequestOptions {
  method?: "GET" | "POST" | "PATCH" | "PUT" | "DELETE";
  body?: unknown;
  query?: Query;
  /** Attach the bearer token and retry once after refreshing on 401. Default true. */
  auth?: boolean;
  signal?: AbortSignal;
}

let onSessionExpired: (() => void) | null = null;
/** Registered by the auth store so a failed refresh logs the user out everywhere. */
export function setSessionExpiredHandler(fn: () => void) {
  onSessionExpired = fn;
}

export function buildUrl(path: string, query?: Query) {
  const url = `${API_URL}${path.startsWith("/") ? path : `/${path}`}`;
  if (!query) return url;
  const qs = new URLSearchParams();
  for (const [k, v] of Object.entries(query)) if (v !== undefined && v !== null && v !== "") qs.set(k, String(v));
  const s = qs.toString();
  return s ? `${url}?${s}` : url;
}

let refreshing: Promise<boolean> | null = null;

/** Single-flight refresh: concurrent 401s share one refresh request. */
export function refreshSession(): Promise<boolean> {
  if (!refreshing) {
    refreshing = (async () => {
      try {
        const rt = getRefreshToken();
        const res = await fetch(buildUrl("/auth/refresh"), {
          method: "POST",
          credentials: "include",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(rt ? { refreshToken: rt } : {}),
        });
        if (!res.ok) return false;
        const json = (await res.json()) as { data: { accessToken: string; refreshToken: string } };
        setTokens(json.data.accessToken, json.data.refreshToken);
        return true;
      } catch {
        return false;
      }
    })().finally(() => {
      refreshing = null;
    });
  }
  return refreshing;
}

async function send(path: string, opts: RequestOptions, retry: boolean): Promise<Response> {
  const headers: Record<string, string> = { Accept: "application/json" };
  if (opts.body !== undefined) headers["Content-Type"] = "application/json";
  const token = opts.auth === false ? null : getAccessToken();
  if (token) headers.Authorization = `Bearer ${token}`;
  let res: Response;
  try {
    res = await fetch(buildUrl(path, opts.query), {
      method: opts.method ?? "GET",
      headers,
      body: opts.body !== undefined ? JSON.stringify(opts.body) : undefined,
      credentials: "include",
      signal: opts.signal,
    });
  } catch (e) {
    if ((e as Error).name === "AbortError") throw e;
    throw new ApiError(0, "NETWORK_ERROR", "Unable to reach the server. Check your connection and try again.");
  }
  if (res.status === 401 && retry && opts.auth !== false && (token || getRefreshToken())) {
    if (await refreshSession()) return send(path, opts, false);
    clearTokens();
    onSessionExpired?.();
  }
  return res;
}

async function toError(res: Response): Promise<ApiError> {
  try {
    const json = (await res.json()) as { message?: string; error?: { code?: string; message?: string; details?: unknown } };
    const msg = json.message || json.error?.message || res.statusText;
    return new ApiError(res.status, json.error?.code ?? "HTTP_ERROR", msg, json.error?.details);
  } catch {
    return new ApiError(res.status, "HTTP_ERROR", res.statusText || `Request failed (${res.status})`);
  }
}

export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
}

export async function api<T>(path: string, opts: RequestOptions = {}): Promise<T> {
  const res = await send(path, opts, true);
  if (!res.ok) throw await toError(res);
  const json = (await res.json()) as { success: boolean; message?: string; data: T };
  return json.data;
}

export async function apiWithResponse<T>(path: string, opts: RequestOptions = {}): Promise<ApiResponse<T>> {
  const res = await send(path, opts, true);
  if (!res.ok) throw await toError(res);
  return (await res.json()) as ApiResponse<T>;
}

/** Downloads an authenticated file (PDF) and saves it via a temporary object URL. */
export async function apiDownload(path: string, fallbackName: string): Promise<void> {
  const res = await send(path, {}, true);
  if (!res.ok) throw await toError(res);
  const blob = await res.blob();
  const cd = res.headers.get("Content-Disposition") ?? "";
  const match = /filename\*?=(?:UTF-8'')?"?([^";]+)"?/i.exec(cd);
  const name = match ? decodeURIComponent(match[1]) : fallbackName;
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
