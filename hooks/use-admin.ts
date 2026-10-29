"use client";

import { Suspense, createElement, useMemo, useState, type ComponentType } from "react";
import { useSearchParams } from "next/navigation";
import { adminApi } from "@/lib/api/endpoints";
import { mapDomain } from "@/lib/api/mappers";
import { useQuery } from "@/lib/api/query";
import type { Paged } from "@/lib/api/types";

export { useDebounced } from "@/lib/api/query";

export const ADMIN_PAGE_SIZE = 8;

/** All domains (active + inactive) for filters and name lookups. */
export function useAdminDomains() {
  const q = useQuery("admin:domains:all", () => adminApi.domains({ limit: 100 }));
  return useMemo(() => {
    const domains = (q.data?.items ?? []).map((d) => mapDomain(d));
    return { ...q, domains, domainById: new Map(domains.map((d) => [d.id, d])), counts: new Map((q.data?.items ?? []).map((d) => [d.id, d._count])) };
  }, [q]);
}

/** Client-side pagination for small, already-loaded lists. `resetKey` resets to page 1 when filters change. */
export function usePagination<T>(items: T[], resetKey = "", pageSize = ADMIN_PAGE_SIZE) {
  const [state, setState] = useState({ page: 1, key: resetKey });
  const page = state.key === resetKey ? state.page : 1;
  const setPage = (p: number) => setState({ page: p, key: resetKey });
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(page, pageCount);
  return { page: current, setPage, pageCount, total: items.length, pageSize, rows: items.slice((current - 1) * pageSize, current * pageSize) };
}

export type SortDir = "asc" | "desc";

/**
 * Server-side list: page/sort state + query against a paginated admin endpoint.
 * `params` are the filters (already mapped to API values); page resets when they change.
 */
export function useServerTable<T>(
  name: string,
  fetcher: (q: Record<string, string | number | boolean | undefined>) => Promise<Paged<T>>,
  params: Record<string, string | number | boolean | undefined>,
  opts: { sortKey?: string; dir?: SortDir; sortMap?: Record<string, string>; pageSize?: number } = {},
) {
  const pageSize = opts.pageSize ?? ADMIN_PAGE_SIZE;
  const resetKey = JSON.stringify(params);
  const [state, setState] = useState({ page: 1, key: resetKey });
  const [sortKey, setSortKey] = useState(opts.sortKey ?? "");
  const [dir, setDir] = useState<SortDir>(opts.dir ?? "desc");
  const page = state.key === resetKey ? state.page : 1;
  const sortBy = sortKey ? (opts.sortMap?.[sortKey] ?? sortKey) : undefined;
  const query = { ...params, page, limit: pageSize, ...(sortBy ? { sortBy, sortOrder: dir } : {}) };
  const key = `admin:${name}:${JSON.stringify(query)}`;
  const q = useQuery(key, () => fetcher(query));
  const total = q.data?.meta.total ?? 0;
  const toggle = (k: string) => {
    if (k === sortKey) setDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(k);
      setDir("asc");
    }
  };
  return {
    items: q.data?.items ?? [],
    loading: q.loading,
    error: q.error,
    refetch: q.refetch,
    pg: { page, setPage: (p: number) => setState({ page: p, key: resetKey }), pageCount: Math.max(1, q.data?.meta.pages ?? 1), total, pageSize },
    sort: { sortKey, dir, toggle },
  };
}

export interface QueryProps {
  initialQuery: string;
  openNew: boolean;
}

function QueryReader({ Comp }: { Comp: ComponentType<QueryProps> }) {
  const sp = useSearchParams();
  const q = sp.get("q") ?? "";
  const openNew = sp.get("new") === "1";
  return createElement(Comp, { key: `${q}|${openNew}`, initialQuery: q, openNew });
}

/** Wraps an admin view so it receives `?q=` / `?new=1` URL params (used by global search & quick actions). */
export function withQuery(Comp: ComponentType<QueryProps>) {
  return function WithQuery() {
    return createElement(Suspense, { fallback: null }, createElement(QueryReader, { Comp }));
  };
}
