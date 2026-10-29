import type { AdminInternshipStatus } from "@/types";
import type { ApiEnrollmentStatus } from "@/lib/api/types";

/** ACTIVE enrollments that have not started yet are shown as "pending" to admins. */
export function adminInternshipStatus(status: ApiEnrollmentStatus, startDate: string, today = new Date().toISOString()): AdminInternshipStatus {
  if (status === "CANCELLED") return "cancelled";
  if (status === "COMPLETED") return "completed";
  const t = new Date(today).getTime();
  if (t < new Date(`${startDate.slice(0, 10)}T00:00:00+05:30`).getTime()) return "pending";
  return "active";
}

export const monthKey = (isoValue: string) => new Date(new Date(isoValue).getTime() + 5.5 * 3600_000).toISOString().slice(0, 7);

export function monthLabel(key: string) {
  const [y, m] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleString("en-IN", { month: "short", timeZone: "UTC" });
}

/** Last `n` month keys (YYYY-MM) ending with the current month. */
export function lastMonths(n: number, today = new Date()): string[] {
  const out: string[] = [];
  for (let i = n - 1; i >= 0; i--) {
    const d = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - i, 1));
    out.push(d.toISOString().slice(0, 7));
  }
  return out;
}

/** Month keys covered by an inclusive YYYY-MM-DD range. */
export function monthsBetween(from: string, to: string): string[] {
  const out: string[] = [];
  const start = new Date(`${from.slice(0, 7)}-01T00:00:00Z`);
  const end = new Date(`${to.slice(0, 7)}-01T00:00:00Z`);
  for (let d = start; d <= end && out.length < 60; d = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + 1, 1))) out.push(d.toISOString().slice(0, 7));
  return out;
}

export function pctChange(current: number, previous: number): number | null {
  if (!previous) return current ? 100 : null;
  return Math.round(((current - previous) / previous) * 100);
}

export function toCsv(rows: Record<string, string | number>[]): string {
  if (!rows.length) return "";
  const headers = Object.keys(rows[0]);
  const esc = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  return [headers.map(esc).join(","), ...rows.map((r) => headers.map((h) => esc(r[h] ?? "")).join(","))].join("\r\n");
}

export function downloadFile(filename: string, content: string, type = "text/csv;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([content], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
