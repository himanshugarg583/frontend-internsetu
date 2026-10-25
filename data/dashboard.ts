/**
 * Demo "today" used for all date-based calculations so the mock data stays consistent.
 * Change this to test different stages of the internship lifecycle.
 */
export const DEMO_TODAY = "2026-10-24T17:00:00+05:30";

export const CERTIFICATE_TASK_THRESHOLD = 0.5;

export const navItems = [
  { href: "/dashboard", label: "Overview", icon: "LayoutDashboard" },
  { href: "/dashboard/internship", label: "My Internship", icon: "Briefcase" },
  { href: "/dashboard/tasks", label: "Tasks", icon: "ListChecks" },
  { href: "/dashboard/documents", label: "Documents", icon: "FileText" },
  { href: "/dashboard/payments", label: "Payments", icon: "CreditCard" },
  { href: "/dashboard/profile", label: "My Profile", icon: "User" },
] as const;
