import { CERTIFICATE_TASK_THRESHOLD, DEMO_TODAY, getDomainById, getTaskTemplates } from "@/data";
import type {
  Activity,
  Certificate,
  CertificateStatus,
  Domain,
  Internship,
  InternshipStatus,
  OfferLetter,
  Payment,
  Submission,
  TaskStatus,
  TaskView,
  TimelineItem,
} from "@/types";

export function getInternshipStatus(i: Internship, today = DEMO_TODAY): InternshipStatus {
  const t = new Date(today).getTime();
  if (t < new Date(`${i.startDate}T00:00:00+05:30`).getTime()) return "upcoming";
  if (t >= new Date(`${i.endDate}T00:00:00+05:30`).getTime()) return "completed";
  return "active";
}

export function buildTasks(domain: Domain, offer: OfferLetter | undefined, subs: Submission[]): TaskView[] {
  const templates = getTaskTemplates(domain);
  const result: TaskView[] = [];
  let prevApproved = Boolean(offer?.downloadedAt);
  for (const t of templates) {
    const submission = subs.find((s) => s.taskId === t.id);
    let status: TaskStatus;
    if (submission) status = submission.status;
    else status = prevApproved ? "unlocked" : "locked";
    result.push({ ...t, status, submission });
    prevApproved = status === "approved";
  }
  return result;
}

export interface Progress {
  total: number;
  approved: number;
  percent: number;
  counts: Record<TaskStatus, number>;
}

export function computeProgress(tasks: TaskView[]): Progress {
  const counts: Record<TaskStatus, number> = { locked: 0, unlocked: 0, submitted: 0, pending_review: 0, approved: 0, rejected: 0 };
  tasks.forEach((t) => counts[t.status]++);
  const total = tasks.length;
  const approved = counts.approved;
  return { total, approved, percent: total ? Math.round((approved / total) * 100) : 0, counts };
}

export interface Eligibility {
  tasksMet: boolean;
  endMet: boolean;
  eligible: boolean;
  requiredApproved: number;
}

export function computeEligibility(progress: Progress, internship: Internship, demoEndReached: boolean, today = DEMO_TODAY): Eligibility {
  const requiredApproved = Math.ceil(progress.total * CERTIFICATE_TASK_THRESHOLD);
  const tasksMet = progress.approved >= requiredApproved && progress.total > 0;
  const endMet = demoEndReached || getInternshipStatus(internship, today) === "completed";
  return { tasksMet, endMet, eligible: tasksMet && endMet, requiredApproved };
}

export function computeCertificateStatus(eligibility: Eligibility, cert: Certificate | undefined, paid: boolean): CertificateStatus {
  if (cert) return cert.status;
  if (!eligibility.eligible) return "locked";
  return paid ? "processing" : "awaiting_payment";
}

export function buildTimeline(i: Internship, offer: OfferLetter | undefined, cert: Certificate | undefined, today = DEMO_TODAY): TimelineItem[] {
  const t = new Date(today).getTime();
  const start = new Date(`${i.startDate}T00:00:00+05:30`).getTime();
  const end = new Date(`${i.endDate}T00:00:00+05:30`).getTime();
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
  if (offer) items.push({ id: "act_offer", text: "Offer letter generated", createdAt: offer.issuedAt, kind: "info" });
  for (const t of tasks) {
    const s = t.submission;
    if (!s) continue;
    const short = t.title.split(":")[0];
    items.push({ id: `act_sub_${s.id}`, text: `${short} submitted for review`, createdAt: s.submittedAt, kind: "info" });
    if (s.reviewedAt && (s.status === "approved" || s.status === "rejected"))
      items.push({
        id: `act_rev_${s.id}`,
        text: `${short} ${s.status === "approved" ? "approved" : "needs changes"} (demo review)`,
        createdAt: s.reviewedAt,
        kind: s.status === "approved" ? "success" : "warning",
      });
  }
  payments.forEach((p) => items.push({ id: `act_pay_${p.id}`, text: `Demo payment ${p.status === "success" ? "successful" : "failed"}`, createdAt: p.createdAt, kind: p.status === "success" ? "success" : "warning" }));
  if (cert?.issuedAt) items.push({ id: "act_cert", text: "Sample certificate generated", createdAt: cert.issuedAt, kind: "success" });
  return items.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
}

export function resolveDomain(i: Internship): Domain {
  const d = getDomainById(i.domainId);
  if (!d) throw new Error(`Unknown domain ${i.domainId}`);
  return d;
}
