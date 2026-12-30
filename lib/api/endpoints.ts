import { api, apiDownload, buildUrl } from "./client";
import type {
  ApiActivity,
  ApiAdminEnrollmentDetail,
  ApiAdminEnrollmentRow,
  ApiAdminUserDetail,
  ApiAdminUserLogin,
  ApiAdminUserRow,
  ApiCertificate,
  ApiDomain,
  ApiEligibility,
  ApiEnrollment,
  ApiEnrollmentDetail,
  ApiEnquiry,
  ApiEnquiryStatus,
  ApiEnquiryType,
  ApiMyLogin,
  ApiPayment,
  ApiPaymentOrder,
  ApiPaymentReport,
  ApiPublicConfig,
  ApiRegistrationReport,
  ApiReportsOverview,
  ApiSettings,
  ApiStats,
  ApiStudentTask,
  ApiSubmission,
  ApiTask,
  ApiUser,
  ApiVerifyResult,
  ApiVisitor,
  ApiVisitorDetail,
  ApiVisitorStats,
  LoginResponse,
  Paged,
} from "./types";

type Q = Record<string, string | number | boolean | undefined>;

export const authApi = {
  login: (email: string, password: string) => api<LoginResponse>("/auth/login", { method: "POST", body: { email, password }, auth: false }),
  register: (body: { name: string; email: string; phone: string; password: string; college: string; course: string; academicYear: string }) =>
    api<{ id: string; email: string; emailVerified: boolean }>("/auth/register", { method: "POST", body, auth: false }),
  sendOtp: (email: string, purpose: "EMAIL_VERIFICATION" | "PASSWORD_RESET" = "EMAIL_VERIFICATION") =>
    api<{ message: string }>("/auth/otp/send", { method: "POST", body: { email, purpose }, auth: false }),
  verifyOtp: (email: string, otp: string) => api<{ verified: boolean }>("/auth/otp/verify", { method: "POST", body: { email, otp }, auth: false }),
  forgot: (email: string) => api<{ message: string }>("/auth/password/forgot", { method: "POST", body: { email }, auth: false }),
  reset: (email: string, otp: string, newPassword: string) =>
    api<{ message: string }>("/auth/password/reset", { method: "POST", body: { email, otp, newPassword }, auth: false }),
  changePassword: (currentPassword: string, newPassword: string) =>
    api<{ message: string }>("/auth/password/change", { method: "POST", body: { currentPassword, newPassword } }),
  logout: () => api<{ loggedOut: boolean }>("/auth/logout", { method: "POST" }),
  me: () => api<ApiUser>("/auth/me"),
};

export const studentApi = {
  updateMe: (body: Partial<{ name: string; phone: string; college: string; course: string; academicYear: string; dob: string | null; gender: string | null; city: string | null }>) =>
    api<ApiUser>("/me", { method: "PATCH", body }),
  myLogins: () => api<ApiMyLogin[]>("/me/logins"),
  config: () => api<ApiPublicConfig>("/config", { auth: false }),
  domains: (q: Q = {}) => api<Paged<ApiDomain>>("/domains", { query: { limit: 100, ...q }, auth: false }),
  enroll: (domainId: string, durationWeeks: number, startDate: string) =>
    api<ApiEnrollment>("/internships/enroll", { method: "POST", body: { domainId, durationWeeks, startDate } }),
  myInternships: () => api<ApiEnrollment[]>("/internships/my"),
  internship: (id: string) => api<ApiEnrollmentDetail>(`/internships/${id}`),
  tasks: (id: string) => api<ApiStudentTask[]>(`/internships/${id}/tasks`),
  eligibility: (id: string) => api<ApiEligibility>(`/internships/${id}/certificate/eligibility`),
  submit: (id: string, taskId: string, body: { githubUrl?: string; linkedinUrl?: string; notes?: string }) =>
    api<ApiSubmission>(`/internships/${id}/tasks/${taskId}/submissions`, { method: "POST", body }),
  downloadOfferLetter: (id: string, internId: string) => apiDownload(`/internships/${id}/offer-letter`, `Offer-Letter-${internId}.pdf`),
  createPaymentOrder: (id: string) => api<ApiPaymentOrder>(`/internships/${id}/certificate/payment-order`, { method: "POST" }),
  verifyPayment: (body: { razorpay_order_id: string; razorpay_payment_id: string; razorpay_signature: string }) =>
    api<{ payment: ApiPayment; certificateId?: string }>("/payments/verify", { method: "POST", body }),
  myPayments: () => api<ApiPayment[]>("/payments/my"),
  myCertificates: () => api<ApiCertificate[]>("/certificates/my"),
};

export const fileApi = {
  receipt: (paymentId: string, ref: string) => apiDownload(`/payments/${paymentId}/receipt`, `Receipt-${ref}.pdf`),
  certificate: (certificateId: string, verificationId: string) => apiDownload(`/certificates/${certificateId}/download`, `Certificate-${verificationId}.pdf`),
  offerLetter: (internshipId: string, internId: string) => apiDownload(`/internships/${internshipId}/offer-letter`, `Offer-Letter-${internId}.pdf`),
};

export const publicApi = {
  contact: (body: { name: string; email: string; subject: string; type: ApiEnquiryType; message: string; consent: true; website?: string }) =>
    api<{ id: string; createdAt: string }>("/contact", { method: "POST", body, auth: false }),
  verifyCertificate: (id: string) => api<ApiVerifyResult>(`/certificates/verify/${encodeURIComponent(id.trim())}`, { auth: false }),
};

/** Fire-and-forget: tracking must never affect the page. text/plain avoids a CORS preflight; keepalive lets it finish on unload. */
const track = (path: string, body: object) => {
  void fetch(buildUrl(path), { method: "POST", body: JSON.stringify(body), headers: { "Content-Type": "text/plain" }, credentials: "omit", keepalive: true }).catch(() => {});
};

export const visitorApi = {
  pageView: (path: string, newVisit: boolean) => track("/visitors/page-view", { path, newVisit }),
  duration: (path: string, seconds: number) => track("/visitors/duration", { path, seconds }),
};

export const adminApi = {
  stats: () => api<ApiStats>("/admin/dashboard/stats"),
  activity: (limit = 20) => api<ApiActivity[]>("/admin/activity", { query: { limit } }),

  users: (q: Q) => api<Paged<ApiAdminUserRow>>("/admin/users", { query: q }),
  user: (id: string) => api<ApiAdminUserDetail>(`/admin/users/${id}`),
  createUser: (body: { name: string; email: string; password: string; phone?: string; college?: string; course?: string; academicYear?: string; city?: string; emailVerified?: boolean }) =>
    api<ApiUser>("/admin/users", { method: "POST", body }),
  setUserStatus: (id: string, status: "ACTIVE" | "BLOCKED") => api<ApiUser>(`/admin/users/${id}/status`, { method: "PATCH", body: { status } }),

  domains: (q: Q = {}) => api<Paged<ApiDomain>>("/admin/domains", { query: { limit: 100, ...q } }),
  domain: (id: string) => api<ApiDomain>(`/admin/domains/${id}`),
  createDomain: (body: { name: string; slug: string; category: string; description?: string }) => api<ApiDomain>("/admin/domains", { method: "POST", body }),
  updateDomain: (id: string, body: Partial<{ name: string; slug: string; category: string; description: string }>) =>
    api<ApiDomain>(`/admin/domains/${id}`, { method: "PATCH", body }),
  setDomainStatus: (id: string, isActive: boolean) => api<ApiDomain>(`/admin/domains/${id}/status`, { method: "PATCH", body: { isActive } }),
  domainTasks: (id: string) => api<ApiTask[]>(`/admin/domains/${id}/tasks`),

  tasks: (q: Q) => api<Paged<ApiTask>>("/admin/tasks", { query: q }),
  createTask: (domainId: string, body: { title: string; description: string; sequence: number; isJoiningTask: boolean; requiresGithub: boolean; requiresLinkedin: boolean }) =>
    api<ApiTask>(`/admin/domains/${domainId}/tasks`, { method: "POST", body }),
  updateTask: (id: string, body: Partial<{ title: string; description: string; sequence: number; requiresGithub: boolean; requiresLinkedin: boolean }>) =>
    api<ApiTask>(`/admin/tasks/${id}`, { method: "PATCH", body }),
  setTaskStatus: (id: string, isActive: boolean) => api<ApiTask>(`/admin/tasks/${id}/status`, { method: "PATCH", body: { isActive } }),

  internships: (q: Q) => api<Paged<ApiAdminEnrollmentRow>>("/admin/internships", { query: q }),
  internship: (id: string) => api<ApiAdminEnrollmentDetail>(`/admin/internships/${id}`),
  internshipTasks: (id: string) => api<ApiStudentTask[]>(`/internships/${id}/tasks`),
  internshipEligibility: (id: string) => api<ApiEligibility>(`/internships/${id}/certificate/eligibility`),
  cancelInternship: (id: string, reason: string) => api<ApiEnrollment>(`/admin/internships/${id}/cancel`, { method: "POST", body: { reason } }),
  issueCertificate: (id: string) => api<{ certificate: ApiCertificate; alreadyIssued: boolean }>(`/admin/internships/${id}/certificate`, { method: "POST" }),

  submissions: (q: Q) => api<Paged<ApiSubmission>>("/admin/task-submissions", { query: q }),
  submission: (id: string) => api<ApiSubmission>(`/admin/task-submissions/${id}`),
  approve: (id: string, remarks?: string) => api<ApiSubmission>(`/admin/task-submissions/${id}/approve`, { method: "POST", body: remarks ? { remarks } : {} }),
  reject: (id: string, remarks: string) => api<ApiSubmission>(`/admin/task-submissions/${id}/reject`, { method: "POST", body: { remarks } }),

  payments: (q: Q) => api<Paged<ApiPayment>>("/admin/payments", { query: q }),
  payment: (id: string) => api<ApiPayment>(`/admin/payments/${id}`),
  refund: (id: string, reason: string) => api<ApiPayment>(`/admin/payments/${id}/refund`, { method: "POST", body: { reason } }),

  certificates: (q: Q) => api<Paged<ApiCertificate>>("/admin/certificates", { query: q }),
  certificate: (id: string) => api<ApiCertificate>(`/admin/certificates/${id}`),
  revoke: (id: string, reason: string) => api<ApiCertificate>(`/admin/certificates/${id}/revoke`, { method: "POST", body: { reason } }),

  reportsOverview: (q: Q) => api<ApiReportsOverview>("/admin/reports/overview", { query: q }),
  registrationReport: (q: Q) => api<ApiRegistrationReport>("/admin/reports/registrations", { query: q }),
  paymentReport: (q: Q) => api<ApiPaymentReport>("/admin/reports/payments", { query: q }),
  taskCompletionReport: (q: Q) => api<ApiReportsOverview["taskCompletion"]>("/admin/reports/task-completion", { query: q }),

  enquiries: (q: Q) => api<Paged<ApiEnquiry>>("/admin/enquiries", { query: q }),
  updateEnquiry: (id: string, body: { status?: ApiEnquiryStatus; adminNote?: string | null }) =>
    api<ApiEnquiry>(`/admin/enquiries/${id}`, { method: "PATCH", body }),
  userLogins: (q: Q) => api<Paged<ApiAdminUserLogin>>("/admin/user-logins", { query: q }),
  visitors: (q: Q) => api<Paged<ApiVisitor>>("/admin/visitors", { query: q }),
  visitor: (id: string) => api<ApiVisitorDetail>(`/admin/visitors/${id}`),
  visitorStats: () => api<ApiVisitorStats>("/admin/visitors/stats"),
  settings: () => api<ApiSettings>("/admin/settings"),
  updateSettings: (body: Partial<{ platformName: string; supportEmail: string | null; supportPhone: string | null; notifications: Partial<ApiSettings["notifications"]> }>) =>
    api<ApiSettings>("/admin/settings", { method: "PATCH", body }),
};
