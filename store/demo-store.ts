"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import {
  DEMO_OTP,
  DEMO_TODAY,
  certificates as seedCertificates,
  getDomainById,
  getFeeBreakdown,
  internships as seedInternships,
  notifications as seedNotifications,
  offerLetters as seedOfferLetters,
  payments as seedPayments,
  submissions as seedSubmissions,
  users as seedUsers,
  adminCohort,
  adminNotifications as seedAdminNotifications,
  adminUsers,
  buildAdminTasks,
  defaultPlatformSettings,
  domains as seedDomains,
} from "@/data";
import type {
  AppNotification,
  Certificate,
  Internship,
  OfferLetter,
  Payment,
  Submission,
  User,
  AccountStatus,
  AdminTask,
  Domain,
  PlatformSettings,
} from "@/types";
import { buildTasks, computeEligibility, computeProgress } from "@/lib/selectors";
import { addMonths, randomDigits, randomId } from "@/lib/utils";

type Result = { ok: true } | { ok: false; error: string };

interface PendingOtp {
  purpose: "register" | "reset";
  email: string;
  /** Demo OTP is shown on screen – nothing is emailed. */
  code: string;
}

interface DemoState {
  hydrated: boolean;
  users: User[];
  internships: Internship[];
  offerLetters: OfferLetter[];
  submissions: Submission[];
  payments: Payment[];
  certificates: Certificate[];
  notifications: AppNotification[];
  currentUserId: string | null;
  pendingOtp: PendingOtp | null;
  /** Demo switch: treat the internship end date as already reached. */
  demoEndReached: boolean;

  setHydrated: () => void;
  login: (email: string, password: string) => Result;
  logout: () => void;
  register: (data: Pick<User, "fullName" | "email" | "phone" | "college" | "course" | "year"> & { password: string }) => Result;
  verifyOtp: (code: string) => Result;
  resendOtp: () => void;
  requestPasswordReset: (email: string) => Result;
  resetPassword: (code: string, password: string) => Result;
  changePassword: (current: string, next: string) => Result;
  updateProfile: (patch: Partial<Omit<User, "id" | "email" | "demoPassword">>) => void;
  enroll: (domainId: string, durationMonths: number, startDate: string) => Result;
  markOfferLetterDownloaded: (internshipId: string) => void;
  submitTask: (internshipId: string, taskId: string, values: { githubUrl?: string; linkedinUrl?: string; notes?: string }) => void;
  mockReview: (submissionId: string, decision: "pending_review" | "approved" | "rejected", remarks?: string) => void;
  setDemoEndReached: (value: boolean) => void;
  payDemo: (internshipId: string, method: string, simulateFailure?: boolean) => Promise<Result>;
  markNotificationsRead: () => void;
  resetDemo: () => void;

  // ---- Admin demo state & actions (local only, no network) ----
  domains: Domain[];
  adminTasks: AdminTask[];
  adminNotifications: AppNotification[];
  settings: PlatformSettings;
  setAccountStatus: (userId: string, status: AccountStatus) => void;
  addStudent: (data: Pick<User, "fullName" | "email" | "phone" | "college" | "course" | "year" | "city">) => Result;
  saveDomain: (domain: Domain) => Result;
  setDomainActive: (id: string, active: boolean) => void;
  saveTask: (task: AdminTask) => Result;
  setTaskActive: (id: string, active: boolean) => void;
  reviewSubmission: (submissionId: string, decision: "approved" | "rejected", remarks: string) => Result;
  cancelInternship: (internshipId: string, reason: string) => Result;
  refundPayment: (paymentId: string, reason: string) => Result;
  issueCertificate: (internshipId: string) => Result;
  revokeCertificate: (certificateId: string, reason: string) => Result;
  updateSettings: (patch: Partial<PlatformSettings>) => void;
  markAdminNotificationsRead: () => void;
}

const now = () => new Date().toISOString();

const seed = () => ({
  users: structuredClone([...seedUsers, ...adminUsers, ...adminCohort.users]),
  internships: structuredClone([...seedInternships, ...adminCohort.internships]),
  offerLetters: structuredClone([...seedOfferLetters, ...adminCohort.offerLetters]),
  submissions: structuredClone([...seedSubmissions, ...adminCohort.submissions]),
  payments: structuredClone([...seedPayments, ...adminCohort.payments]),
  certificates: structuredClone([...seedCertificates, ...adminCohort.certificates]),
  notifications: structuredClone(seedNotifications),
  domains: structuredClone(seedDomains),
  adminTasks: buildAdminTasks(seedDomains),
  adminNotifications: structuredClone(seedAdminNotifications),
  settings: structuredClone(defaultPlatformSettings),
});

const ok: Result = { ok: true };
const fail = (error: string): Result => ({ ok: false, error });

function notify(state: DemoState, n: Omit<AppNotification, "id" | "createdAt" | "read">): AppNotification[] {
  return [{ ...n, id: randomId("ntf"), createdAt: now(), read: false }, ...state.notifications];
}

export const useDemoStore = create<DemoState>()(
  persist(
    (set, get) => ({
      hydrated: false,
      ...seed(),
      currentUserId: null,
      pendingOtp: null,
      demoEndReached: false,

      setHydrated: () => set({ hydrated: true }),

      login: (email, password) => {
        const user = get().users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
        if (!user || user.demoPassword !== password) return { ok: false, error: "Invalid email or password (demo)." };
        if (user.accountStatus === "suspended") return { ok: false, error: "This demo account has been blocked by an admin." };
        if (!user.emailVerified) {
          set({ pendingOtp: { purpose: "register", email: user.email, code: DEMO_OTP } });
          return { ok: false, error: "VERIFY" };
        }
        set({ currentUserId: user.id });
        return { ok: true };
      },

      logout: () => set({ currentUserId: null }),

      register: ({ password, ...data }) => {
        if (get().users.some((u) => u.email.toLowerCase() === data.email.toLowerCase()))
          return { ok: false, error: "An account with this email already exists." };
        const user: User = {
          ...data,
          id: randomId("usr"),
          dob: "",
          gender: "Prefer not to say",
          city: "",
          emailVerified: false,
          accountStatus: "pending_verification",
          role: "student",
          avatarUrl: null,
          demoPassword: password,
          joinedAt: now(),
        };
        set((s) => ({ users: [...s.users, user], pendingOtp: { purpose: "register", email: user.email, code: DEMO_OTP } }));
        return { ok: true };
      },

      verifyOtp: (code) => {
        const p = get().pendingOtp;
        if (!p || p.purpose !== "register") return { ok: false, error: "No pending verification. Please register again." };
        if (code !== p.code) return { ok: false, error: "Incorrect code. Use the demo code shown above." };
        const user = get().users.find((u) => u.email === p.email);
        if (!user) return { ok: false, error: "Account not found." };
        set((s) => ({
          users: s.users.map((u) => (u.id === user.id ? { ...u, emailVerified: true, accountStatus: "active" } : u)),
          currentUserId: user.id,
          pendingOtp: null,
        }));
        return { ok: true };
      },

      resendOtp: () => set((s) => (s.pendingOtp ? { pendingOtp: { ...s.pendingOtp, code: DEMO_OTP } } : {})),

      requestPasswordReset: (email) => {
        const user = get().users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
        if (!user) return { ok: false, error: "No demo account found with this email." };
        set({ pendingOtp: { purpose: "reset", email: user.email, code: DEMO_OTP } });
        return { ok: true };
      },

      resetPassword: (code, password) => {
        const p = get().pendingOtp;
        if (!p || p.purpose !== "reset") return { ok: false, error: "Start from Forgot Password first." };
        if (code !== p.code) return { ok: false, error: "Incorrect code. Use the demo code shown above." };
        set((s) => ({ users: s.users.map((u) => (u.email === p.email ? { ...u, demoPassword: password } : u)), pendingOtp: null }));
        return { ok: true };
      },

      changePassword: (current, next) => {
        const user = get().users.find((u) => u.id === get().currentUserId);
        if (!user) return { ok: false, error: "Not signed in." };
        if (user.demoPassword !== current) return { ok: false, error: "Current password is incorrect." };
        set((s) => ({ users: s.users.map((u) => (u.id === user.id ? { ...u, demoPassword: next } : u)) }));
        return { ok: true };
      },

      updateProfile: (patch) =>
        set((s) => ({ users: s.users.map((u) => (u.id === s.currentUserId ? { ...u, ...patch } : u)) })),

      enroll: (domainId, durationMonths, startDate) => {
        const { currentUserId, internships } = get();
        const domain = getDomainById(domainId);
        if (!currentUserId || !domain) return { ok: false, error: "Unable to enroll." };
        if (internships.some((i) => i.userId === currentUserId)) return { ok: false, error: "You are already enrolled in an internship." };
        const year = startDate.slice(0, 4);
        let internId = "";
        do internId = `ISX-${year}-${domain.code}-${randomDigits(6)}`;
        while (internships.some((i) => i.internId === internId));
        const internship: Internship = {
          id: randomId("int"),
          userId: currentUserId,
          domainId,
          internId,
          durationMonths,
          startDate,
          endDate: addMonths(startDate, durationMonths),
          enrolledAt: now(),
          mentor: null,
        };
        const offer: OfferLetter = { id: randomId("ofl"), internshipId: internship.id, issuedAt: now(), downloadedAt: null };
        set((s) => ({
          internships: [...s.internships, internship],
          offerLetters: [...s.offerLetters, offer],
          notifications: notify(s, { title: "Offer letter ready", message: `Your ${domain.name} offer letter is ready to download.`, kind: "success", href: "/dashboard/documents" }),
        }));
        return { ok: true };
      },

      markOfferLetterDownloaded: (internshipId) =>
        set((s) => ({
          offerLetters: s.offerLetters.map((o) => (o.internshipId === internshipId && !o.downloadedAt ? { ...o, downloadedAt: now() } : o)),
        })),

      submitTask: (internshipId, taskId, values) =>
        set((s) => {
          const prev = s.submissions.find((x) => x.internshipId === internshipId && x.taskId === taskId);
          const sub: Submission = {
            id: prev?.id ?? randomId("sub"),
            taskId,
            internshipId,
            githubUrl: values.githubUrl || undefined,
            linkedinUrl: values.linkedinUrl || undefined,
            notes: values.notes || undefined,
            status: "submitted",
            submittedAt: now(),
            mockReviewed: false,
            attempt: (prev?.attempt ?? 0) + 1,
          };
          return {
            submissions: prev ? s.submissions.map((x) => (x.id === prev.id ? sub : x)) : [...s.submissions, sub],
            notifications: notify(s, { title: "Submission received", message: "Your task was submitted and is awaiting review.", kind: "info", href: "/dashboard/tasks" }),
          };
        }),

      mockReview: (submissionId, decision, remarks) =>
        set((s) => ({
          submissions: s.submissions.map((x) =>
            x.id === submissionId
              ? {
                  ...x,
                  status: decision,
                  mockReviewed: true,
                  reviewedAt: decision === "pending_review" ? undefined : now(),
                  remarks: decision === "pending_review" ? undefined : `Demo remark: ${remarks?.trim() || (decision === "approved" ? "Looks good." : "Please revise and resubmit.")}`,
                }
              : x,
          ),
          notifications:
            decision === "pending_review"
              ? s.notifications
              : notify(s, {
                  title: decision === "approved" ? "Task approved (demo)" : "Task needs changes (demo)",
                  message: "Status changed via the mock admin demo control.",
                  kind: decision === "approved" ? "success" : "warning",
                  href: "/dashboard/tasks",
                }),
        })),

      setDemoEndReached: (value) => set({ demoEndReached: value }),

      payDemo: async (internshipId, method, simulateFailure = false) => {
        const { currentUserId, internships, users } = get();
        const internship = internships.find((i) => i.id === internshipId);
        const user = users.find((u) => u.id === currentUserId);
        if (!internship || !user) return { ok: false, error: "Internship not found." };
        await new Promise((r) => setTimeout(r, 1200));
        const fee = getFeeBreakdown();
        const payment: Payment = {
          id: randomId("pay"),
          transactionId: `DEMO-TXN-${randomDigits(10)}`,
          userId: user.id,
          internshipId,
          currency: "INR",
          purpose: "Internship Certificate Fee",
          amount: fee.total,
          base: fee.base,
          gst: fee.gst,
          status: simulateFailure ? "failed" : "success",
          method,
          createdAt: now(),
          isDemo: true,
        };
        if (simulateFailure) {
          set((s) => ({ payments: [payment, ...s.payments] }));
          return { ok: false, error: "Demo payment failed (simulated). No money was charged." };
        }
        const domain = getDomainById(internship.domainId);
        const cert: Certificate = {
          id: randomId("cert"),
          verificationId: `ISX-CERT-${randomDigits(8)}`,
          internshipId,
          holderName: user.fullName,
          domainName: domain?.name ?? internship.domainId,
          internId: internship.internId,
          startDate: internship.startDate,
          endDate: internship.endDate,
          status: "processing",
          issuedAt: null,
          isSample: true,
        };
        set((s) => ({
          payments: [payment, ...s.payments],
          certificates: [...s.certificates.filter((c) => c.internshipId !== internshipId), cert],
          notifications: notify(s, { title: "Demo payment successful", message: "Your sample certificate is being generated.", kind: "success", href: "/dashboard/documents" }),
        }));
        setTimeout(() => {
          set((s) => ({
            certificates: s.certificates.map((c) => (c.id === cert.id ? { ...c, status: "issued", issuedAt: now() } : c)),
            notifications: notify(s, { title: "Sample certificate ready", message: "Your demo certificate can now be downloaded.", kind: "success", href: "/dashboard/documents" }),
          }));
        }, 4000);
        return { ok: true };
      },

      markNotificationsRead: () => set((s) => ({ notifications: s.notifications.map((n) => ({ ...n, read: true })) })),

      resetDemo: () => set({ ...seed(), pendingOtp: null, demoEndReached: false }),

      setAccountStatus: (userId, status) =>
        set((s) => ({ users: s.users.map((u) => (u.id === userId && u.role !== "admin" ? { ...u, accountStatus: status } : u)) })),

      addStudent: (data) => {
        if (get().users.some((u) => u.email.toLowerCase() === data.email.trim().toLowerCase())) return fail("A user with this email already exists.");
        const user: User = {
          ...data,
          email: data.email.trim(),
          id: randomId("usr"),
          dob: "",
          gender: "Prefer not to say",
          emailVerified: false,
          accountStatus: "pending_verification",
          role: "student",
          avatarUrl: null,
          demoPassword: "Demo@1234",
          joinedAt: new Date(DEMO_TODAY).toISOString(),
        };
        set((s) => ({ users: [...s.users, user] }));
        return ok;
      },

      saveDomain: (domain) => {
        const { domains } = get();
        if (domains.some((d) => d.id !== domain.id && (d.name.toLowerCase() === domain.name.trim().toLowerCase() || d.code === domain.code)))
          return fail("A domain with this name or code already exists.");
        set((s) => ({ domains: s.domains.some((d) => d.id === domain.id) ? s.domains.map((d) => (d.id === domain.id ? domain : d)) : [...s.domains, domain] }));
        return ok;
      },

      setDomainActive: (id, active) => set((s) => ({ domains: s.domains.map((d) => (d.id === id ? { ...d, active } : d)) })),

      saveTask: (task) => {
        set((s) => ({ adminTasks: s.adminTasks.some((t) => t.id === task.id) ? s.adminTasks.map((t) => (t.id === task.id ? task : t)) : [...s.adminTasks, task] }));
        return ok;
      },

      setTaskActive: (id, active) => set((s) => ({ adminTasks: s.adminTasks.map((t) => (t.id === id ? { ...t, active } : t)) })),

      reviewSubmission: (submissionId, decision, remarks) => {
        const sub = get().submissions.find((x) => x.id === submissionId);
        if (!sub) return fail("Submission not found.");
        if (sub.status !== "pending_review" && sub.status !== "submitted") return fail("This submission has already been reviewed.");
        if (decision === "rejected" && !remarks.trim()) return fail("A rejection reason is required.");
        set((s) => ({
          submissions: s.submissions.map((x) =>
            x.id === submissionId ? { ...x, status: decision, mockReviewed: true, reviewedAt: now(), remarks: remarks.trim() || "Approved by admin (demo)." } : x,
          ),
          notifications: notify(s, {
            title: decision === "approved" ? "Task approved" : "Task needs changes",
            message: decision === "approved" ? "Your submission was approved by the admin (demo)." : `Admin remark: ${remarks.trim()}`,
            kind: decision === "approved" ? "success" : "warning",
            href: "/dashboard/tasks",
          }),
        }));
        return ok;
      },

      cancelInternship: (internshipId, reason) => {
        if (!reason.trim()) return fail("A cancellation reason is required.");
        const i = get().internships.find((x) => x.id === internshipId);
        if (!i) return fail("Internship not found.");
        if (i.cancelledAt) return fail("Internship is already cancelled.");
        set((s) => ({ internships: s.internships.map((x) => (x.id === internshipId ? { ...x, cancelledAt: now(), cancelReason: reason.trim() } : x)) }));
        return ok;
      },

      refundPayment: (paymentId, reason) => {
        if (!reason.trim()) return fail("A refund reason is required.");
        const p = get().payments.find((x) => x.id === paymentId);
        if (!p || p.status !== "success") return fail("Only successful payments can be refunded.");
        set((s) => ({ payments: s.payments.map((x) => (x.id === paymentId ? { ...x, status: "refunded", refundedAt: now(), refundReason: reason.trim() } : x)) }));
        return ok;
      },

      issueCertificate: (internshipId) => {
        const s = get();
        const internship = s.internships.find((i) => i.id === internshipId);
        const domain = internship && s.domains.find((d) => d.id === internship.domainId);
        const user = internship && s.users.find((u) => u.id === internship.userId);
        if (!internship || !domain || !user) return fail("Internship not found.");
        if (internship.cancelledAt) return fail("Cancelled internships are not eligible.");
        const tasks = buildTasks(domain, s.offerLetters.find((o) => o.internshipId === internshipId), s.submissions.filter((x) => x.internshipId === internshipId));
        const elig = computeEligibility(computeProgress(tasks), internship, false);
        if (!elig.eligible) return fail("Eligibility conditions are not met yet.");
        if (!s.payments.some((p) => p.internshipId === internshipId && p.status === "success")) return fail("No successful certificate payment found.");
        const existing = s.certificates.find((c) => c.internshipId === internshipId);
        if (existing && existing.status !== "revoked") return fail("A certificate already exists for this internship.");
        const cert: Certificate = {
          id: randomId("cert"),
          verificationId: `ISX-CERT-${randomDigits(8)}`,
          internshipId,
          holderName: user.fullName,
          domainName: domain.name,
          internId: internship.internId,
          startDate: internship.startDate,
          endDate: internship.endDate,
          status: "issued",
          issuedAt: now(),
          isSample: true,
        };
        set((st) => ({ certificates: [...st.certificates.filter((c) => c.internshipId !== internshipId), cert] }));
        return ok;
      },

      revokeCertificate: (certificateId, reason) => {
        if (!reason.trim()) return fail("A revocation reason is required.");
        const c = get().certificates.find((x) => x.id === certificateId);
        if (!c || c.status !== "issued") return fail("Only issued certificates can be revoked.");
        set((s) => ({ certificates: s.certificates.map((x) => (x.id === certificateId ? { ...x, status: "revoked", revokedAt: now(), revokeReason: reason.trim() } : x)) }));
        return ok;
      },

      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),

      markAdminNotificationsRead: () => set((s) => ({ adminNotifications: s.adminNotifications.map((n) => ({ ...n, read: true })) })),
    }),
    {
      name: "internsetu-demo",
      version: 2,
      migrate: () => ({ ...seed(), currentUserId: null, pendingOtp: null, demoEndReached: false }) as unknown as DemoState,
      storage: createJSONStorage(() => sessionStorage),
      partialize: ({ hydrated: _h, ...rest }) => {
        void _h;
        return Object.fromEntries(Object.entries(rest).filter(([, v]) => typeof v !== "function"));
      },
      skipHydration: true,
      onRehydrateStorage: () => (state) => {
        // Finish any certificate that was mid-processing when the page reloaded.
        if (state) {
          useDemoStore.setState((s) => ({
            certificates: s.certificates.map((c) => (c.status === "processing" ? { ...c, status: "issued", issuedAt: c.issuedAt ?? now() } : c)),
          }));
        }
        useDemoStore.getState().setHydrated();
      },
    },
  ),
);

export const DEMO_NOW = DEMO_TODAY;
