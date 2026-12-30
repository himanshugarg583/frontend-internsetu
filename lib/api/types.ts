/** Raw response shapes returned by the InternSetu backend (`/api/v1`). Dates are ISO strings, money is decimal strings. */

export type ApiRole = "STUDENT" | "ADMIN";
export type ApiAccountStatus = "ACTIVE" | "BLOCKED";
export type ApiEnrollmentStatus = "ACTIVE" | "COMPLETED" | "CANCELLED";
export type ApiSubmissionStatus = "PENDING" | "APPROVED" | "REJECTED";
export type ApiPaymentStatus = "CREATED" | "PAID" | "FAILED" | "REFUNDED";
export type ApiCertificateStatus = "VALID" | "REVOKED";
type Money = string | number;

export interface Paged<T> {
  items: T[];
  meta: { total: number; page: number; limit: number; pages: number };
}

export interface ApiUser {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  college: string | null;
  course: string | null;
  academicYear: string | null;
  dob?: string | null;
  gender?: string | null;
  city?: string | null;
  role: ApiRole;
  status: ApiAccountStatus;
  emailVerifiedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface LoginResponse {
  user: ApiUser;
  accessToken: string;
  refreshToken: string;
}

export interface ApiDomain {
  id: string;
  name: string;
  slug: string;
  category: string;
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  _count?: { tasks: number; enrollments: number };
}

export interface ApiTask {
  id: string;
  domainId: string;
  title: string;
  description: string;
  sequence: number;
  isJoiningTask: boolean;
  requiresGithub: boolean;
  requiresLinkedin: boolean;
  isActive: boolean;
  createdAt: string;
  domain?: { id: string; name: string; slug: string };
  _count?: { submissions: number };
}

export interface ApiOfferLetterSummary {
  id?: string;
  generatedAt: string;
  downloadCount: number;
  lastDownloadedAt?: string | null;
}

export interface ApiEnrollment {
  id: string;
  userId: string;
  domainId: string;
  internId: string;
  durationWeeks: number;
  startDate: string;
  endDate: string;
  status: ApiEnrollmentStatus;
  createdAt: string;
  updatedAt: string;
  domain?: ApiDomain;
  offerLetter?: ApiOfferLetterSummary | null;
}

export interface ApiProgress {
  totalTasks: number;
  approvedTasks: number;
  pendingTasks: number;
  rejectedTasks: number;
  percent: number;
}

export interface ApiEligibility {
  eligible: boolean;
  progressPercent: number;
  requiredPercent: number;
  progressMet: boolean;
  endDate: string;
  endDateReached: boolean;
  alreadyIssued: boolean;
  certificateId: string | null;
  reasons: string[];
  fee: { baseAmount: string; gstAmount: string; totalAmount: string; gstPercent: number; totalPaise: number; currency: string };
}

export interface ApiEnrollmentDetail extends ApiEnrollment {
  progress: ApiProgress;
  certificate: ApiEligibility;
}

export interface ApiSubmissionSummary {
  id: string;
  status: ApiSubmissionStatus;
  githubUrl: string | null;
  linkedinUrl: string | null;
  notes: string | null;
  adminRemarks: string | null;
  attempt: number;
  submittedAt: string;
  reviewedAt: string | null;
}

export interface ApiStudentTask {
  id: string;
  title: string;
  description: string;
  sequence: number;
  isJoiningTask: boolean;
  requiresGithub: boolean;
  requiresLinkedin: boolean;
  locked: boolean;
  lockReason: string | null;
  submission: ApiSubmissionSummary | null;
}

export interface ApiSubmission extends ApiSubmissionSummary {
  enrollmentId: string;
  taskId: string;
  reviewerId: string | null;
  createdAt: string;
  updatedAt: string;
  task?: { id?: string; title: string; sequence: number; isJoiningTask: boolean; description?: string; domainId?: string };
  enrollment?: {
    id?: string;
    internId: string;
    domain?: { id: string; name: string };
    user: { id: string; name: string; email: string };
  };
}

export interface ApiPayment {
  id: string;
  userId: string;
  enrollmentId: string;
  purpose: string;
  gateway: string;
  gatewayOrderId: string;
  gatewayPaymentId: string | null;
  baseAmount: Money;
  gstAmount: Money;
  totalAmount: Money;
  currency: string;
  status: ApiPaymentStatus;
  paidAt: string | null;
  createdAt: string;
  updatedAt: string;
  user?: { id: string; name: string; email: string };
  enrollment?: { internId: string; domainId?: string };
  certificate?: { id: string; verificationId: string; status: ApiCertificateStatus } | null;
}

export interface ApiCertificate {
  id: string;
  userId?: string;
  enrollmentId?: string;
  paymentId?: string;
  verificationId: string;
  type: string;
  issueDate: string;
  status: ApiCertificateStatus;
  revokedAt: string | null;
  revocationReason: string | null;
  createdAt?: string;
  user?: { id: string; name: string; email: string };
  enrollment?: { id?: string; internId: string; startDate?: string; endDate?: string; domain?: { id?: string; name: string } };
}

export interface ApiVerifyResult {
  verificationId: string;
  status: "Valid" | "Revoked";
  type: string;
  studentName: string;
  domain: string;
  internId: string;
  startDate: string;
  endDate: string;
  durationWeeks: number;
  issueDate: string;
  revokedAt: string | null;
}

export interface ApiPublicConfig {
  allowedDurationsWeeks: number[];
  certificateMinProgress: number;
  fee: { baseAmount: string; gstAmount: string; totalAmount: string; gstPercent: number; currency: string };
  durationFees?: Record<number, number>;
}

export interface ApiPaymentOrder {
  paymentId: string;
  orderId: string;
  keyId: string;
  amountPaise: number;
  currency: string;
  breakdown: { baseAmount: Money; gstAmount: Money; totalAmount: Money; gstPercent: number };
}

export interface ApiAdminUserRow extends ApiUser {
  enrollments?: { id: string; internId: string; status: ApiEnrollmentStatus; startDate: string; endDate: string; domain: { id: string; name: string } }[];
}

export interface ApiAdminUserDetail extends ApiUser {
  enrollments: (ApiEnrollment & { domain: { name: string; slug: string } })[];
  payments: ApiPayment[];
  certificates: { id: string; verificationId: string; status: ApiCertificateStatus; issueDate: string }[];
}

export interface ApiAdminEnrollmentRow extends ApiEnrollment {
  domain: ApiDomain & { name: string };
  user: { id: string; name: string; email: string };
  progress?: ApiProgress;
  payments?: { id: string }[];
  certificates?: { id: string }[];
}

export interface ApiAdminEnrollmentDetail extends ApiEnrollment {
  domain: ApiDomain;
  user: { id: string; name: string; email: string; phone: string | null; college: string | null; status?: ApiAccountStatus; emailVerifiedAt?: string | null };
  offerLetter: (ApiOfferLetterSummary & { id: string }) | null;
  submissions: ApiSubmission[];
  payments: ApiPayment[];
  certificates: ApiCertificate[];
  progress: ApiProgress;
}

export interface ApiStats {
  students: number;
  verifiedStudents: number;
  enrollments: number;
  activeDomains: number;
  pendingSubmissions: number;
  certificatesIssued: number;
  certificatesRevoked: number;
  paidPayments: number;
  revenue: string;
  offerLetterDownloadRate: number;
}

export interface ApiActivity {
  type: string;
  id: string;
  at: string;
  user: { id: string; name: string; email: string };
  message: string;
}

export interface ApiSettings {
  platformName: string;
  supportEmail: string | null;
  supportPhone: string | null;
  notifications: {
    emailOnRegistration: boolean;
    emailOnSubmissionReview: boolean;
    emailOnPayment: boolean;
    emailOnCertificate: boolean;
    adminDigest: boolean;
  };
  updatedAt: string;
  readOnly: {
    certificateBaseFee: string;
    gstPercent: number;
    gstAmount: string;
    totalFee: string;
    currency: string;
    allowedDurationsWeeks: number[];
    certificateMinProgress: number;
  };
}

export interface ApiSeriesPoint {
  period: string;
  count: number;
}

export interface ApiRegistrationReport {
  registrations: ApiSeriesPoint[];
  enrollments: ApiSeriesPoint[];
  enrollmentsByDomain: { domainId: string; domain?: string; count: number }[];
}

export interface ApiPaymentReport {
  rows: { period: string; status: ApiPaymentStatus; count: number; baseAmount: string; gstAmount: string; totalAmount: string }[];
  paidSummary: { count: number; baseAmount: string; gstAmount: string; totalAmount: string };
}

export interface ApiDistribution<S extends string> {
  total: number;
  rows: { status: S; count: number; percent: number; totalAmount?: string }[];
}

export interface ApiReportsOverview {
  domainEnrollments: { rows: { domainId: string; domain: string; slug: string; isActive: boolean; total: number; byStatus: Record<ApiEnrollmentStatus, number> }[] };
  internshipStatus: ApiDistribution<ApiEnrollmentStatus>;
  taskCompletion: {
    submissions: { total: number; PENDING: number; APPROVED: number; REJECTED: number };
    approvalRate: number;
    rejectionRate: number;
    reviewedRate: number;
    completionRate: number | null;
  };
  certificates: { total: number; rows: { period: string; issued: number; valid: number; revoked: number }[] };
  paymentStatus: ApiDistribution<ApiPaymentStatus>;
}

export type ApiEnquiryType = "GENERAL" | "ENROLLMENT" | "TASK_SUBMISSION" | "PAYMENT" | "CERTIFICATE" | "TECHNICAL" | "OTHER";
export type ApiEnquiryStatus = "NEW" | "IN_PROGRESS" | "RESOLVED" | "CLOSED";
export interface ApiEnquiry {
  id: string;
  name: string;
  email: string;
  subject: string;
  type: ApiEnquiryType;
  message: string;
  status: ApiEnquiryStatus;
  adminNote: string | null;
  resolvedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface ApiVisitor {
  id: string;
  ipAddress: string;
  city: string | null;
  state: string | null;
  country: string | null;
  zipCode: string | null;
  latitude: number | null;
  longitude: number | null;
  userAgent: string | null;
  lastPage: string;
  visitCount: number;
  pageViews: number;
  totalDurationSeconds: number;
  firstVisitAt: string;
  lastVisitAt: string;
}
export interface ApiUserLogin {
  id: string;
  device: string;
  deviceType: "Mobile" | "Tablet" | "Desktop" | "Unknown";
  ipAddress: string;
  city: string | null;
  state: string | null;
  country: string | null;
  zipCode: string | null;
  loginCount: number;
  lastLoginAt: string;
  lastActiveAt: string;
}
export interface ApiMyLogin extends ApiUserLogin {
  /** The device this request came from. */
  current: boolean;
}
export interface ApiAdminUserLogin extends ApiUserLogin {
  active: boolean;
  user: { id: string; name: string; email: string; status: "ACTIVE" | "BLOCKED" };
}
export interface ApiVisitorPage {
  id: string;
  path: string;
  views: number;
  totalDurationSeconds: number;
  firstViewedAt: string;
  lastViewedAt: string;
}
export interface ApiVisitorDetail extends ApiVisitor {
  pages: ApiVisitorPage[];
}
export interface ApiVisitorStats {
  totalVisitors: number;
  activeLast24h: number;
  pageViews: number;
  avgVisitSeconds: number;
  topPages: { path: string; visitors: number; views: number; totalDurationSeconds: number }[];
}
