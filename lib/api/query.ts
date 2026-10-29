"use client";

import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";

/**
 * Minimal shared query cache (SWR-style): de-duplicates in-flight requests per key,
 * shares results between components and supports prefix invalidation after mutations.
 */
interface Entry {
  data?: unknown;
  error?: unknown;
  promise?: Promise<void>;
  fetcher?: () => Promise<unknown>;
  version: number;
}

const cache = new Map<string, Entry>();
const listeners = new Map<string, Set<() => void>>();

function entry(key: string): Entry {
  let e = cache.get(key);
  if (!e) {
    e = { version: 0 };
    cache.set(key, e);
  }
  return e;
}

function emit(key: string) {
  listeners.get(key)?.forEach((l) => l());
}

function load(key: string, fetcher: () => Promise<unknown>, force = false) {
  const e = entry(key);
  e.fetcher = fetcher;
  if (e.promise && !force) return e.promise;
  const p = fetcher()
    .then((data) => {
      if (e.promise !== p) return;
      e.data = data;
      e.error = undefined;
    })
    .catch((error) => {
      if (e.promise !== p) return;
      e.error = error;
    })
    .finally(() => {
      if (e.promise === p) e.promise = undefined;
      e.version++;
      emit(key);
    });
  e.promise = p;
  e.version++;
  emit(key);
  return p;
}

/** Re-fetches every mounted query whose key starts with one of the prefixes; drops unmounted ones. */
export function invalidate(...prefixes: string[]) {
  for (const [key, e] of cache) {
    if (!prefixes.some((p) => key.startsWith(p))) continue;
    if (listeners.get(key)?.size && e.fetcher) void load(key, e.fetcher, true);
    else cache.delete(key);
  }
}

export function clearQueryCache() {
  cache.clear();
}

export interface QueryResult<T> {
  data: T | undefined;
  error: unknown;
  loading: boolean;
  refetch: () => Promise<void>;
}

export function useQuery<T>(key: string | null, fetcher: () => Promise<T>): QueryResult<T> {
  const fetcherRef = useRef(fetcher);
  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  const subscribe = useCallback(
    (cb: () => void) => {
      if (!key) return () => {};
      let set = listeners.get(key);
      if (!set) listeners.set(key, (set = new Set()));
      set.add(cb);
      return () => {
        set.delete(cb);
      };
    },
    [key],
  );
  const version = useSyncExternalStore(
    subscribe,
    () => (key ? (cache.get(key)?.version ?? -1) : -1),
    () => -1,
  );

  useEffect(() => {
    if (!key) return;
    const e = cache.get(key);
    if (!e || (e.data === undefined && e.error === undefined && !e.promise)) void load(key, () => fetcherRef.current());
  }, [key]);

  const refetch = useCallback(() => (key ? load(key, () => fetcherRef.current(), true) : Promise.resolve()), [key]);
  void version;
  const e = key ? cache.get(key) : undefined;
  return {
    data: e?.data as T | undefined,
    error: e?.error,
    loading: Boolean(key) && (!e || (e.data === undefined && e.error === undefined)),
    refetch,
  };
}

/** Debounces a fast-changing value (e.g. search input) before it is used in a query key. */
export function useDebounced<T>(value: T, ms = 300): T {
  const [v, setV] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setV(value), ms);
    return () => clearTimeout(t);
  }, [value, ms]);
  return v;
}
