import type {
  AccountStatus,
  AdminTask,
  Certificate,
  Domain,
  FeeBreakdown,
  Gender,
  Internship,
  LinkRequirement,
  OfferLetter,
  Payment,
  PaymentStatus,
  PlatformSettings,
  Submission,
  SubmissionStatus,
  TaskView,
  User,
} from "@/types";
import type {
  ApiAccountStatus,
  ApiCertificate,
  ApiCertificateStatus,
  ApiDomain,
  ApiEnrollment,
  ApiEnrollmentStatus,
  ApiPayment,
  ApiPaymentStatus,
  ApiSettings,
  ApiStudentTask,
  ApiSubmission,
  ApiSubmissionSummary,
  ApiTask,
  ApiUser,
  ApiVerifyResult,
} from "./types";

export const num = (v: string | number | null | undefined) => (v === null || v === undefined ? 0 : Number(v));
const dateOnly = (iso: string) => iso.slice(0, 10);
const genders: Gender[] = ["Male", "Female", "Other", "Prefer not to say"];

/* ---------------- Enums ---------------- */

export const paymentStatusFromApi: Record<ApiPaymentStatus, PaymentStatus> = { PAID: "success", CREATED: "pending", FAILED: "failed", REFUNDED: "refunded" };
export const paymentStatusToApi: Record<PaymentStatus, ApiPaymentStatus> = { success: "PAID", pending: "CREATED", failed: "FAILED", refunded: "REFUNDED" };

export const submissionStatusFromApi: Record<ApiSubmissionStatus, SubmissionStatus> = { PENDING: "pending_review", APPROVED: "approved", REJECTED: "rejected" };
type ApiSubmissionStatus = ApiSubmission["status"];
export const submissionStatusToApi: Partial<Record<SubmissionStatus, ApiSubmissionStatus>> = { submitted: "PENDING", pending_review: "PENDING", approved: "APPROVED", rejected: "REJECTED" };

export const certificateStatusFromApi: Record<ApiCertificateStatus, "issued" | "revoked"> = { VALID: "issued", REVOKED: "revoked" };
export const certificateStatusToApi: Record<"issued" | "revoked", ApiCertificateStatus> = { issued: "VALID", revoked: "REVOKED" };

export const enrollmentStatusToApi: Record<string, ApiEnrollmentStatus | "NONE" | undefined> = { active: "ACTIVE", completed: "COMPLETED", cancelled: "CANCELLED", not_enrolled: "NONE" };

export function accountStatusFromApi(status: ApiAccountStatus, emailVerifiedAt: string | null | undefined): AccountStatus {
  if (status === "BLOCKED") return "suspended";
  return emailVerifiedAt ? "active" : "pending_verification";
}

/* ---------------- Users ---------------- */

const AVATAR_KEY = (id: string) => `internsetu.avatar.${id}`;
/** Profile photos are a client-side preview only (the API has no avatar storage). */
export const getLocalAvatar = (id: string) => (typeof window === "undefined" ? null : window.localStorage.getItem(AVATAR_KEY(id)));
export function setLocalAvatar(id: string, url: string | null) {
  if (typeof window === "undefined") return;
  if (url) window.localStorage.setItem(AVATAR_KEY(id), url);
  else window.localStorage.removeItem(AVATAR_KEY(id));
}

export function mapUser(u: ApiUser): User {
  return {
    id: u.id,
    fullName: u.name,
    email: u.email,
    phone: u.phone ?? "",
    college: u.college ?? "",
    course: u.course ?? "",
    year: u.academicYear ?? "",
    dob: u.dob ?? "",
    gender: genders.includes(u.gender as Gender) ? (u.gender as Gender) : "Prefer not to say",
    city: u.city ?? "",
    emailVerified: Boolean(u.emailVerifiedAt),
    accountStatus: accountStatusFromApi(u.status, u.emailVerifiedAt),
    role: u.role === "ADMIN" ? "admin" : "student",
    avatarUrl: getLocalAvatar(u.id),
    joinedAt: u.createdAt,
  };
}

/** Backend phone validation accepts only digits with an optional leading "+". */
export const normalizePhone = (p: string) => p.replace(/[\s-]/g, "");

/* ---------------- Domains ---------------- */

const OUTCOMES_MARKER = "\n\nLearning outcomes:\n";

/** Learning outcomes are persisted inside the domain description (the API has no dedicated field). */
export function splitDomainDescription(raw: string | null): { description: string; outcomes: string[] } {
  const text = raw ?? "";
  const i = text.indexOf(OUTCOMES_MARKER);
  if (i < 0) return { description: text, outcomes: [] };
  return {
    description: text.slice(0, i),
    outcomes: text.slice(i + OUTCOMES_MARKER.length).split("\n").map((s) => s.replace(/^-\s*/, "").trim()).filter(Boolean),
  };
}

export const joinDomainDescription = (description: string, outcomes: string[]) =>
  outcomes.length ? `${description.trim()}${OUTCOMES_MARKER}${outcomes.map((o) => `- ${o}`).join("\n")}` : description.trim();

export const domainCode = (name: string) =>
  name.split(/[\s/&-]+/).filter(Boolean).map((w) => w[0]).join("").toUpperCase().slice(0, 3) || name.slice(0, 2).toUpperCase();

export function mapDomain(d: ApiDomain, durations: number[] = []): Domain {
  const { description, outcomes } = splitDomainDescription(d.description);
  return {
    id: d.id,
    code: domainCode(d.name),
    slug: d.slug,
    name: d.name,
    category: d.category,
    description,
    learningOutcomes: outcomes,
    durations,
    active: d.isActive,
  };
}

/* ---------------- Tasks ---------------- */

/** Task instructions are persisted after a blank line in the task description. */
export function splitTaskDescription(raw: string): { description: string; details: string[] } {
  const [first, ...rest] = raw.split(/\r?\n\s*\r?\n/);
  return {
    description: first.trim(),
    details: rest.join("\n").split(/\r?\n/).map((s) => s.replace(/^[-*\d.)\s]+/, "").trim()).filter(Boolean),
  };
}

export const joinTaskDescription = (description: string, details: string[]) =>
  details.length ? `${description.trim()}\n\n${details.map((d) => `- ${d}`).join("\n")}` : description.trim();

export function requiresOf(t: { requiresGithub: boolean; requiresLinkedin: boolean }): LinkRequirement[] {
  const r: LinkRequirement[] = [];
  if (t.requiresGithub) r.push("github");
  if (t.requiresLinkedin) r.push("linkedin");
  return r.length ? r : ["github"];
}

export function mapSubmission(s: ApiSubmissionSummary & { taskId?: string; enrollmentId?: string }, taskId = s.taskId ?? "", internshipId = s.enrollmentId ?? ""): Submission {
  return {
    id: s.id,
    taskId,
    internshipId,
    githubUrl: s.githubUrl ?? undefined,
    linkedinUrl: s.linkedinUrl ?? undefined,
    notes: s.notes ?? undefined,
    status: submissionStatusFromApi[s.status],
    submittedAt: s.submittedAt,
    reviewedAt: s.reviewedAt ?? undefined,
    remarks: s.adminRemarks ?? undefined,
    attempt: s.attempt,
  };
}

export function mapStudentTask(t: ApiStudentTask, internshipId: string): TaskView {
  const { description, details } = splitTaskDescription(t.description);
  const submission = t.submission ? mapSubmission(t.submission, t.id, internshipId) : undefined;
  return {
    id: t.id,
    order: t.sequence,
    title: t.title,
    description,
    details,
    requires: requiresOf(t),
    isJoining: t.isJoiningTask || undefined,
    status: submission ? submission.status : t.locked ? "locked" : "unlocked",
    submission,
  };
}

export function mapAdminTask(t: ApiTask): AdminTask {
  const { description, details } = splitTaskDescription(t.description);
  return {
    id: t.id,
    order: t.sequence,
    title: t.title,
    description,
    details,
    requires: requiresOf(t),
    isJoining: t.isJoiningTask || undefined,
    type: t.isJoiningTask ? "joining" : "domain",
    domainId: t.domainId,
    active: t.isActive,
  };
}

/* ---------------- Internships ---------------- */

export function mapInternship(e: ApiEnrollment): Internship {
  return {
    id: e.id,
    userId: e.userId,
    domainId: e.domainId,
    internId: e.internId,
    durationWeeks: e.durationWeeks,
    startDate: dateOnly(e.startDate),
    endDate: dateOnly(e.endDate),
    enrolledAt: e.createdAt,
    mentor: null,
    cancelled: e.status === "CANCELLED" || undefined,
  };
}

/** The offer letter is generated on first download, so every enrollment has one available. */
export function mapOfferLetter(e: Pick<ApiEnrollment, "id" | "createdAt" | "offerLetter">): OfferLetter {
  const o = e.offerLetter;
  return {
    id: o?.id ?? e.id,
    internshipId: e.id,
    issuedAt: o?.generatedAt ?? e.createdAt,
    downloadedAt: o && o.downloadCount > 0 ? (o.lastDownloadedAt ?? o.generatedAt) : null,
  };
}

/* ---------------- Payments ---------------- */

export function mapPayment(p: ApiPayment): Payment {
  return {
    id: p.id,
    transactionId: p.gatewayPaymentId ?? p.gatewayOrderId,
    orderId: p.gatewayOrderId,
    userId: p.userId,
    internshipId: p.enrollmentId,
    currency: p.currency,
    purpose: "Internship Certificate Fee",
    amount: num(p.totalAmount),
    base: num(p.baseAmount),
    gst: num(p.gstAmount),
    status: paymentStatusFromApi[p.status],
    method: p.gateway === "RAZORPAY" ? "Razorpay" : p.gateway,
    createdAt: p.createdAt,
    paidAt: p.paidAt ?? undefined,
    refundedAt: p.status === "REFUNDED" ? p.updatedAt : undefined,
  };
}

export function mapFee(fee: { baseAmount: string | number; gstAmount: string | number; totalAmount: string | number; gstPercent: number }): FeeBreakdown {
  return { base: num(fee.baseAmount), gst: num(fee.gstAmount), total: num(fee.totalAmount), gstRate: fee.gstPercent / 100 };
}

/* ---------------- Certificates ---------------- */

export function mapCertificate(
  c: ApiCertificate,
  fallback: { holderName?: string; domainName?: string; internId?: string; startDate?: string; endDate?: string; internshipId?: string } = {},
): Certificate {
  return {
    id: c.id,
    verificationId: c.verificationId,
    internshipId: c.enrollment?.id ?? c.enrollmentId ?? fallback.internshipId ?? "",
    holderName: c.user?.name ?? fallback.holderName ?? "",
    domainName: c.enrollment?.domain?.name ?? fallback.domainName ?? "",
    internId: c.enrollment?.internId ?? fallback.internId ?? "",
    startDate: c.enrollment?.startDate ? dateOnly(c.enrollment.startDate) : (fallback.startDate ?? ""),
    endDate: c.enrollment?.endDate ? dateOnly(c.enrollment.endDate) : (fallback.endDate ?? ""),
    status: certificateStatusFromApi[c.status],
    issuedAt: c.createdAt ?? c.issueDate,
    revokedAt: c.revokedAt ?? undefined,
    revokeReason: c.revocationReason ?? undefined,
  };
}

export function mapVerifiedCertificate(v: ApiVerifyResult): Certificate {
  return {
    id: v.verificationId,
    verificationId: v.verificationId,
    internshipId: "",
    holderName: v.studentName,
    domainName: v.domain,
    internId: v.internId,
    startDate: dateOnly(v.startDate),
    endDate: dateOnly(v.endDate),
    status: v.status === "Valid" ? "issued" : "revoked",
    issuedAt: v.issueDate,
    revokedAt: v.revokedAt ?? undefined,
  };
}

/* ---------------- Settings ---------------- */

export function mapSettings(s: ApiSettings): PlatformSettings {
  return {
    platformName: s.platformName,
    supportEmail: s.supportEmail ?? "",
    supportPhone: s.supportPhone ?? "",
    notifications: s.notifications,
    readOnly: {
      certificateFee: num(s.readOnly.certificateBaseFee),
      gstRate: s.readOnly.gstPercent,
      gstAmount: num(s.readOnly.gstAmount),
      totalFee: num(s.readOnly.totalFee),
      currency: s.readOnly.currency,
      allowedDurationsWeeks: s.readOnly.allowedDurationsWeeks,
      certificateMinProgress: s.readOnly.certificateMinProgress,
    },
  };
}
