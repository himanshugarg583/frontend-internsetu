"use client";

import { Suspense, createElement, useMemo, useState, type ComponentType } from "react";
import { useSearchParams } from "next/navigation";
import { useDemoStore } from "@/store/demo-store";
import { buildEnrollments } from "@/lib/admin-selectors";
import { ADMIN_PAGE_SIZE } from "@/data";

export function useAdminData() {
  const users = useDemoStore((s) => s.users);
  const internships = useDemoStore((s) => s.internships);
  const offerLetters = useDemoStore((s) => s.offerLetters);
  const submissions = useDemoStore((s) => s.submissions);
  const payments = useDemoStore((s) => s.payments);
  const certificates = useDemoStore((s) => s.certificates);
  const domains = useDemoStore((s) => s.domains);
  const adminTasks = useDemoStore((s) => s.adminTasks);

  return useMemo(() => {
    const students = users.filter((u) => u.role !== "admin");
    const enrollments = buildEnrollments({ users, internships, offerLetters, submissions, payments, certificates, domains });
    const userById = new Map(users.map((u) => [u.id, u]));
    const domainById = new Map(domains.map((d) => [d.id, d]));
    const enrollmentById = new Map(enrollments.map((e) => [e.internship.id, e]));
    const enrollmentByUser = new Map(enrollments.map((e) => [e.internship.userId, e]));
    const taskTitle = (taskId: string) => adminTasks.find((t) => t.id === taskId)?.title ?? taskId;
    return { students, enrollments, submissions, payments, certificates, domains, adminTasks, userById, domainById, enrollmentById, enrollmentByUser, taskTitle };
  }, [users, internships, offerLetters, submissions, payments, certificates, domains, adminTasks]);
}

/** `resetKey` should encode the active filters; the page resets to 1 whenever it changes. */
export function usePagination<T>(items: T[], resetKey = "", pageSize = ADMIN_PAGE_SIZE) {
  const [state, setState] = useState({ page: 1, key: resetKey });
  const page = state.key === resetKey ? state.page : 1;
  const setPage = (p: number) => setState({ page: p, key: resetKey });
  const pageCount = Math.max(1, Math.ceil(items.length / pageSize));
  const current = Math.min(page, pageCount);
  return { page: current, setPage, pageCount, total: items.length, pageSize, rows: items.slice((current - 1) * pageSize, current * pageSize) };
}

export type SortDir = "asc" | "desc";

export function useSort<T>(items: T[], initial: string, getters: Record<string, (t: T) => string | number>, initialDir: SortDir = "desc") {
  const [sortKey, setSortKey] = useState(initial);
  const [dir, setDir] = useState<SortDir>(initialDir);
  const get = getters[sortKey];
  const sorted = [...items].sort((a, b) => {
    const x = get(a);
    const y = get(b);
    const r = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
    return dir === "asc" ? r : -r;
  });
  const toggle = (k: string) => {
    if (k === sortKey) setDir((d) => (d === "asc" ? "desc" : "asc"));
    else {
      setSortKey(k);
      setDir("asc");
    }
  };
  return { sorted, sortKey, dir, toggle };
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
