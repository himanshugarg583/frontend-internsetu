import { DEMO_TODAY } from "@/data";
import type { AdminInternshipStatus, Certificate, Domain, Internship, OfferLetter, Payment, Submission, User } from "@/types";
import { buildTasks, computeEligibility, computeProgress, getInternshipStatus, type Eligibility, type Progress } from "./selectors";
import type { TaskView } from "@/types";

export interface EnrollmentRow {
  internship: Internship;
  user: User | undefined;
  domain: Domain | undefined;
  status: AdminInternshipStatus;
  tasks: TaskView[];
  progress: Progress;
  eligibility: Eligibility | null;
  offerLetter: OfferLetter | undefined;
  payments: Payment[];
  paid: boolean;
  certificate: Certificate | undefined;
}

export function getAdminInternshipStatus(i: Internship, today = DEMO_TODAY): AdminInternshipStatus {
  if (i.cancelledAt) return "cancelled";
  const s = getInternshipStatus(i, today);
  return s === "upcoming" ? "pending" : s;
}

export interface AdminSource {
  users: User[];
  internships: Internship[];
  offerLetters: OfferLetter[];
  submissions: Submission[];
  payments: Payment[];
  certificates: Certificate[];
  domains: Domain[];
}

export function buildEnrollments(src: AdminSource): EnrollmentRow[] {
  return src.internships.map((internship) => {
    const user = src.users.find((u) => u.id === internship.userId);
    const domain = src.domains.find((d) => d.id === internship.domainId);
    const offerLetter = src.offerLetters.find((o) => o.internshipId === internship.id);
    const subs = src.submissions.filter((s) => s.internshipId === internship.id);
    const tasks = domain ? buildTasks(domain, offerLetter, subs) : [];
    const progress = computeProgress(tasks);
    const status = getAdminInternshipStatus(internship);
    const eligibility = domain && status !== "cancelled" ? computeEligibility(progress, internship, false) : null;
    const payments = src.payments.filter((p) => p.internshipId === internship.id || (!p.internshipId && p.userId === internship.userId));
    return {
      internship,
      user,
      domain,
      status,
      tasks,
      progress,
      eligibility,
      offerLetter,
      payments,
      paid: payments.some((p) => p.status === "success"),
      certificate: src.certificates.find((c) => c.internshipId === internship.id),
    };
  });
}

export const monthKey = (isoValue: string) => new Date(new Date(isoValue).getTime() + 5.5 * 3600_000).toISOString().slice(0, 7);

export function monthLabel(key: string) {
  const [y, m] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, 1)).toLocaleString("en-IN", { month: "short", timeZone: "UTC" });
}

export function countBy<T>(items: T[], key: (t: T) => string): Record<string, number> {
  return items.reduce<Record<string, number>>((acc, it) => {
    const k = key(it);
    acc[k] = (acc[k] ?? 0) + 1;
    return acc;
  }, {});
}

export function inDateRange(value: string, from?: string, to?: string) {
  const d = new Date(new Date(value).getTime() + 5.5 * 3600_000).toISOString().slice(0, 10);
  return (!from || d >= from) && (!to || d <= to);
}

/** Revenue counts only successful (not refunded) payments. */
export const revenueOf = (payments: Payment[]) => payments.filter((p) => p.status === "success").reduce((sum, p) => sum + p.amount, 0);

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
