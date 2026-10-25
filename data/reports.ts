/** Month buckets shown in admin charts and reports (derived values come from the store data). */
export const REPORT_MONTHS = ["2026-03", "2026-04", "2026-05", "2026-06", "2026-07", "2026-08", "2026-09", "2026-10"] as const;

export const REPORT_DEFAULT_RANGE = { from: "2026-03-01", to: "2026-10-31" } as const;

export const reportSections = [
  { id: "registrations", label: "Student registrations" },
  { id: "enrollments", label: "Domain-wise enrollments" },
  { id: "internships", label: "Internship status distribution" },
  { id: "tasks", label: "Task completion & approval rates" },
  { id: "revenue", label: "Monthly revenue" },
  { id: "payments", label: "Payment success/failure distribution" },
  { id: "certificates", label: "Certificates issued" },
] as const;

export type ReportSectionId = (typeof reportSections)[number]["id"];
