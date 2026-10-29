import type { Activity, Certificate, CertificateStatus, Internship, InternshipStatus, OfferLetter, Payment, TaskStatus, TaskView, TimelineItem } from "@/types";
import type { ApiEligibility, ApiProgress } from "@/lib/api/types";

export const nowIso = () => new Date().toISOString();

export function getInternshipStatus(i: Internship, today = nowIso()): InternshipStatus {
  if (i.cancelled) return "cancelled";
  const t = new Date(today).getTime();
  if (t < new Date(`${i.startDate}T00:00:00+05:30`).getTime()) return "upcoming";
  // endDate is inclusive (last day of the internship).
  if (t >= new Date(`${i.endDate}T00:00:00+05:30`).getTime() + 86_400_000) return "completed";
  return "active";
}

export interface Progress {
  total: number;
  approved: number;
  percent: number;
  counts: Record<TaskStatus, number>;
}

export function countTasks(tasks: TaskView[]): Record<TaskStatus, number> {
  const counts: Record<TaskStatus, number> = { locked: 0, unlocked: 0, submitted: 0, pending_review: 0, approved: 0, rejected: 0 };
  tasks.forEach((t) => counts[t.status]++);
  return counts;
}

/** Uses the server progress (approved, active, non-joining tasks) when available. */
export function computeProgress(tasks: TaskView[], server?: ApiProgress): Progress {
  const counts = countTasks(tasks);
  if (server) return { total: server.totalTasks, approved: server.approvedTasks, percent: Math.round(server.percent), counts };
  const graded = tasks.filter((t) => !t.isJoining);
  const approved = graded.filter((t) => t.status === "approved").length;
  return { total: graded.length, approved, percent: graded.length ? Math.round((approved / graded.length) * 100) : 0, counts };
}

export interface Eligibility {
  tasksMet: boolean;
  endMet: boolean;
  eligible: boolean;
  requiredApproved: number;
  requiredPercent: number;
  reasons: string[];
}

export function mapEligibility(e: ApiEligibility, progress: Progress, cancelled = false): Eligibility {
  return {
    tasksMet: e.progressMet,
    endMet: e.endDateReached,
    eligible: Boolean(e.eligible && !cancelled),
    requiredApproved: Math.ceil((progress.total * e.requiredPercent) / 100),
    requiredPercent: e.requiredPercent,
    reasons: e.reasons,
  };
}

export function computeCertificateStatus(eligibility: Eligibility, cert: Certificate | undefined, paid: boolean): CertificateStatus {
  if (cert) return cert.status;
  if (paid) return "processing";
  if (!eligibility.eligible) return "locked";
  return "awaiting_payment";
}

export function buildTimeline(i: Internship, offer: OfferLetter | undefined, cert: Certificate | undefined, today = nowIso()): TimelineItem[] {
  const t = new Date(today).getTime();
  const start = new Date(`${i.startDate}T00:00:00+05:30`).getTime();
  const end = new Date(`${i.endDate}T00:00:00+05:30`).getTime() + 86_400_000;
  const mid = new Date(start + (end - start) / 2).toISOString();
  return [
    { label: "Enrollment Confirmed", date: i.enrolledAt, done: true },
    { label: "Offer Letter Issued", date: offer?.issuedAt ?? i.enrolledAt, done: Boolean(offer) },
    { label: "Internship Started", date: i.startDate, done: t >= start },
    { label: "Mid Review", date: mid, done: t >= new Date(mid).getTime() },
    { label: "Internship Ends", date: i.endDate, done: t >= end },
    { label: "Certificate Issued", date: cert?.issuedAt ?? i.endDate, done: cert?.status === "issued" },
  ];
}

export function buildActivity(tasks: TaskView[], offer: OfferLetter | undefined, internship: Internship, payments: Payment[], cert: Certificate | undefined): Activity[] {
  const items: Activity[] = [];
  items.push({ id: "act_enroll", text: "Enrolled in internship", createdAt: internship.enrolledAt, kind: "info" });
  if (offer?.downloadedAt) items.push({ id: "act_offer", text: "Offer letter downloaded", createdAt: offer.downloadedAt, kind: "info" });
  for (const t of tasks) {
    const s = t.submission;
    if (!s) continue;
    const short = t.title.split(":")[0];
    items.push({ id: `act_sub_${s.id}`, text: `${short} submitted for review`, createdAt: s.submittedAt, kind: "info" });
    if (s.reviewedAt && (s.status === "approved" || s.status === "rejected"))
      items.push({
        id: `act_rev_${s.id}`,
        text: `${short} ${s.status === "approved" ? "approved" : "needs changes"}`,
        createdAt: s.reviewedAt,
        kind: s.status === "approved" ? "success" : "warning",
      });
  }
  payments
    .filter((p) => p.status !== "pending")
    .forEach((p) => items.push({ id: `act_pay_${p.id}`, text: `Payment ${p.status === "success" ? "successful" : p.status}`, createdAt: p.paidAt ?? p.createdAt, kind: p.status === "success" ? "success" : "warning" }));
  if (cert?.issuedAt) items.push({ id: "act_cert", text: cert.status === "revoked" ? "Certificate revoked" : "Certificate issued", createdAt: cert.revokedAt ?? cert.issuedAt, kind: cert.status === "revoked" ? "warning" : "success" });
  return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}
