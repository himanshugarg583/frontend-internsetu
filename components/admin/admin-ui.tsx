"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown, ChevronLeft, ChevronRight, Loader2, Search, TrendingDown, TrendingUp, X } from "lucide-react";
import { Badge, Button, Card, Field, Modal, Textarea } from "@/components/ui";
import { cn } from "@/lib/utils";
import type { SortDir } from "@/hooks/use-admin";

export { EmptyState, PageHeader } from "@/components/ui";

/* ---------------- StatCard ---------------- */
type StatTone = "blue" | "green" | "amber" | "purple" | "red";
const statTones: Record<StatTone, string> = {
  blue: "bg-blue-50 text-blue-600",
  green: "bg-emerald-50 text-emerald-600",
  amber: "bg-amber-50 text-amber-600",
  purple: "bg-purple-50 text-purple-600",
  red: "bg-red-50 text-red-600",
};

export function StatCard({ label, value, icon, tone = "blue", change, hint }: { label: string; value: ReactNode; icon: ReactNode; tone?: StatTone; change?: number | null; hint?: string }) {
  return (
    <Card className="p-4">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-500">{label}</p>
          <p className="mt-2 truncate text-2xl font-bold text-slate-900">{value}</p>
        </div>
        <span className={cn("rounded-lg p-2", statTones[tone])} aria-hidden>{icon}</span>
      </div>
      {(change !== undefined && change !== null) || hint ? (
        <p className="mt-2 flex items-center gap-1 text-xs text-slate-500">
          {change !== undefined && change !== null && (
            <span className={cn("inline-flex items-center gap-0.5 font-medium", change >= 0 ? "text-emerald-600" : "text-red-600")}>
              {change >= 0 ? <TrendingUp className="h-3 w-3" aria-hidden /> : <TrendingDown className="h-3 w-3" aria-hidden />}
              {change >= 0 ? "+" : ""}{change}%
            </span>
          )}
          {hint}
        </p>
      ) : null}
    </Card>
  );
}

/* ---------------- StatusBadge ---------------- */
type BadgeTone = "green" | "blue" | "amber" | "red" | "slate" | "purple";
const statusMap: Record<string, [string, BadgeTone]> = {
  active: ["Active", "green"],
  inactive: ["Inactive", "slate"],
  completed: ["Completed", "blue"],
  cancelled: ["Cancelled", "red"],
  pending: ["Pending", "amber"],
  pending_verification: ["Pending Verification", "amber"],
  suspended: ["Blocked", "red"],
  submitted: ["Pending Review", "amber"],
  pending_review: ["Pending Review", "amber"],
  approved: ["Approved", "green"],
  rejected: ["Rejected", "red"],
  success: ["Successful", "green"],
  failed: ["Failed", "red"],
  refunded: ["Refunded", "purple"],
  issued: ["Issued", "green"],
  processing: ["Processing", "blue"],
  revoked: ["Revoked", "red"],
  eligible: ["Eligible", "blue"],
  not_eligible: ["Not Eligible", "slate"],
  awaiting_payment: ["Awaiting Payment", "amber"],
  not_enrolled: ["Not Enrolled", "slate"],
};

export const statusLabel = (s: string) => statusMap[s]?.[0] ?? s;

export function StatusBadge({ status, label }: { status: string; label?: string }) {
  const [text, tone] = statusMap[status] ?? [status, "slate" as const];
  return <Badge tone={tone}>{label ?? text}</Badge>;
}

/* ---------------- SearchInput & FilterBar ---------------- */
export function SearchInput({ value, onChange, placeholder, label }: { value: string; onChange: (v: string) => void; placeholder: string; label?: string }) {
  return (
    <div className="relative w-full sm:max-w-xs">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
      <input
        type="search"
        aria-label={label ?? placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="block h-10 w-full rounded-lg border border-slate-300 bg-white pl-9 pr-3 text-sm placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  );
}

export function FilterSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <select aria-label={label} value={value} onChange={(e) => onChange(e.target.value)} className="h-10 rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500">
      {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
    </select>
  );
}

export function DateFilter({ label, value, onChange }: { label: string; value: string; onChange: (v: string) => void }) {
  return (
    <label className="flex items-center gap-1.5 text-xs text-slate-500">
      {label}
      <input type="date" value={value} onChange={(e) => onChange(e.target.value)} className="h-10 rounded-lg border border-slate-300 bg-white px-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-blue-500" />
    </label>
  );
}

export function FilterBar({ children, onReset, active }: { children: ReactNode; onReset?: () => void; active?: boolean }) {
  return (
    <div className="mb-4 flex flex-col flex-wrap gap-2 sm:flex-row sm:items-center">
      {children}
      {onReset && active && (
        <Button variant="ghost" size="sm" onClick={onReset} className="self-start sm:self-auto">
          <X className="h-3.5 w-3.5" aria-hidden /> Clear filters
        </Button>
      )}
    </div>
  );
}

/* ---------------- DataTable ---------------- */
export interface Column<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
  sortKey?: string;
  className?: string;
}

export function DataTable<T>({ columns, rows, rowKey, empty, sort, caption }: {
  columns: Column<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  empty: ReactNode;
  sort?: { sortKey: string; dir: SortDir; toggle: (k: string) => void };
  caption: string;
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] text-left text-sm">
        <caption className="sr-only">{caption}</caption>
        <thead>
          <tr className="border-b border-slate-200 text-xs uppercase tracking-wide text-slate-500">
            {columns.map((c) => {
              const sorted = sort && c.sortKey && sort.sortKey === c.sortKey;
              return (
                <th key={c.key} scope="col" className={cn("whitespace-nowrap px-3 py-3 font-medium", c.className)} aria-sort={sorted ? (sort.dir === "asc" ? "ascending" : "descending") : undefined}>
                  {sort && c.sortKey ? (
                    <button type="button" onClick={() => sort.toggle(c.sortKey!)} className="inline-flex items-center gap-1 rounded uppercase hover:text-slate-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500">
                      {c.header}
                      {sorted ? (sort.dir === "asc" ? <ArrowUp className="h-3 w-3" aria-hidden /> : <ArrowDown className="h-3 w-3" aria-hidden />) : <ArrowUpDown className="h-3 w-3 opacity-40" aria-hidden />}
                    </button>
                  ) : c.header}
                </th>
              );
            })}
          </tr>
        </thead>
        <tbody>
          {rows.length === 0 ? (
            <tr><td colSpan={columns.length}>{empty}</td></tr>
          ) : (
            rows.map((r) => (
              <tr key={rowKey(r)} className="border-b border-slate-100 last:border-0 hover:bg-slate-50/70">
                {columns.map((c) => <td key={c.key} className={cn("px-3 py-3 align-middle", c.className)}>{c.render(r)}</td>)}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

/* ---------------- Pagination ---------------- */
export function Pagination({ page, pageCount, total, pageSize, setPage }: { page: number; pageCount: number; total: number; pageSize: number; setPage: (p: number) => void }) {
  if (!total) return null;
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(total, page * pageSize);
  return (
    <nav aria-label="Pagination" className="mt-4 flex flex-col items-center justify-between gap-2 border-t border-slate-100 pt-4 text-sm text-slate-500 sm:flex-row">
      <span>Showing {from}–{to} of {total}</span>
      <div className="flex items-center gap-1">
        <Button variant="outline" size="sm" onClick={() => setPage(page - 1)} disabled={page <= 1} aria-label="Previous page"><ChevronLeft className="h-4 w-4" /></Button>
        {Array.from({ length: pageCount }, (_, i) => i + 1)
          .filter((p) => p === 1 || p === pageCount || Math.abs(p - page) <= 1)
          .map((p, idx, arr) => (
            <span key={p} className="flex items-center">
              {idx > 0 && p - arr[idx - 1] > 1 && <span className="px-1">…</span>}
              <Button variant={p === page ? "primary" : "ghost"} size="sm" onClick={() => setPage(p)} aria-current={p === page ? "page" : undefined} aria-label={`Page ${p}`}>{p}</Button>
            </span>
          ))}
        <Button variant="outline" size="sm" onClick={() => setPage(page + 1)} disabled={page >= pageCount} aria-label="Next page"><ChevronRight className="h-4 w-4" /></Button>
      </div>
    </nav>
  );
}

/* ---------------- ConfirmDialog ---------------- */
export function ConfirmDialog({ open, title, message, confirmLabel = "Confirm", tone = "primary", requireReason, reasonLabel = "Reason", onConfirm, onClose }: {
  open: boolean;
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  tone?: "primary" | "danger" | "success";
  requireReason?: boolean;
  reasonLabel?: string;
  onConfirm: (reason: string) => void;
  onClose: () => void;
}) {
  return (
    <Modal open={open} onClose={onClose} title={title}>
      {open && <ConfirmBody message={message} confirmLabel={confirmLabel} tone={tone} requireReason={requireReason} reasonLabel={reasonLabel} onConfirm={onConfirm} onClose={onClose} />}
    </Modal>
  );
}

function ConfirmBody({ message, confirmLabel, tone, requireReason, reasonLabel, onConfirm, onClose }: {
  message: ReactNode; confirmLabel: string; tone: "primary" | "danger" | "success"; requireReason?: boolean; reasonLabel: string; onConfirm: (reason: string) => void; onClose: () => void;
}) {
  const [reason, setReason] = useState("");
  const [error, setError] = useState<string>();
  const submit = () => {
    if (requireReason && reason.trim().length < 5) {
      setError(`${reasonLabel} is required (at least 5 characters).`);
      return;
    }
    onConfirm(reason.trim());
  };
  return (
    <div className="space-y-4 text-sm text-slate-600">
      <div>{message}</div>
      {requireReason && (
        <Field label={reasonLabel} required error={error}>
          {(id, d) => <Textarea id={id} aria-describedby={d} rows={3} value={reason} invalid={!!error} onChange={(e) => setReason(e.target.value)} maxLength={300} />}
        </Field>
      )}
      <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 pt-4">
        <Button variant="outline" onClick={onClose}>Cancel</Button>
        <Button variant={tone} onClick={submit}>{confirmLabel}</Button>
      </div>
    </div>
  );
}

/* ---------------- SideDrawer ---------------- */
export function SideDrawer({ open, onClose, title, children, footer }: { open: boolean; onClose: () => void; title: string; children: ReactNode; footer?: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  useEffect(() => {
    if (!open) return;
    const prev = document.activeElement as HTMLElement | null;
    ref.current?.querySelector<HTMLElement>("button")?.focus();
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") onClose(); };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
      prev?.focus();
    };
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex justify-end bg-slate-900/50" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={ref} role="dialog" aria-modal="true" aria-labelledby={titleId} className="flex h-full w-full max-w-xl flex-col bg-white shadow-xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h2 id={titleId} className="text-lg font-semibold text-slate-900">{title}</h2>
          <button type="button" onClick={onClose} aria-label="Close panel" className="rounded-md p-1 text-slate-500 hover:bg-slate-100 focus-visible:ring-2 focus-visible:ring-blue-500"><X className="h-5 w-5" /></button>
        </div>
        <div className="flex-1 overflow-y-auto px-5 py-4">{children}</div>
        {footer && <div className="flex flex-wrap justify-end gap-2 border-t border-slate-100 px-5 py-4">{footer}</div>}
      </div>
    </div>
  );
}

export function DrawerSection({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="mb-5">
      <h3 className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">{title}</h3>
      {children}
    </section>
  );
}

/* ---------------- LoadingState ---------------- */
export function LoadingState({ label = "Loading" }: { label?: string }) {
  return (
    <div role="status" className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
      <Loader2 className="h-5 w-5 animate-spin text-blue-600" aria-hidden /> {label}…
    </div>
  );
}

export function TableCard({ children, className }: { children: ReactNode; className?: string }) {
  return <Card className={cn("p-4 sm:p-5", className)}>{children}</Card>;
}

export function ExtLink({ href, children }: { href: string; children: ReactNode }) {
  return <a href={href} target="_blank" rel="noopener noreferrer" className="break-all text-blue-600 hover:underline">{children}</a>;
}

export function PersonCell({ name, sub }: { name: string; sub?: string }) {
  const ini = name.split(" ").filter(Boolean).slice(0, 2).map((p) => p[0]).join("").toUpperCase();
  return (
    <div className="flex items-center gap-3">
      <span aria-hidden className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-100 text-xs font-semibold text-blue-700">{ini}</span>
      <div className="min-w-0">
        <p className="truncate font-medium text-slate-900">{name}</p>
        {sub && <p className="truncate text-xs text-slate-500">{sub}</p>}
      </div>
    </div>
  );
}
