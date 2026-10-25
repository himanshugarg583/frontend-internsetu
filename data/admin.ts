import type { User } from "@/types";

export const ADMIN_DEMO_CREDENTIALS = {
  email: "admin@internsetu.in",
  password: "Admin@1234",
} as const;

export const adminUsers: User[] = [
  {
    id: "usr_admin",
    fullName: "Neha Raghavan",
    email: ADMIN_DEMO_CREDENTIALS.email,
    phone: "+91 9000012345",
    dob: "",
    gender: "Female",
    college: "InternSetu",
    course: "Platform Administrator",
    year: "",
    city: "Bengaluru",
    emailVerified: true,
    accountStatus: "active",
    role: "admin",
    avatarUrl: null,
    demoPassword: ADMIN_DEMO_CREDENTIALS.password,
    joinedAt: "2026-01-05T10:00:00+05:30",
  },
];

export const adminNavItems = [
  { href: "/admin", label: "Dashboard", icon: "LayoutDashboard" },
  { href: "/admin/students", label: "Students", icon: "Users" },
  { href: "/admin/domains", label: "Domains", icon: "Layers" },
  { href: "/admin/tasks", label: "Tasks", icon: "ListChecks" },
  { href: "/admin/internships", label: "Internships", icon: "Briefcase" },
  { href: "/admin/submissions", label: "Task Submissions", icon: "Inbox" },
  { href: "/admin/payments", label: "Payments", icon: "CreditCard" },
  { href: "/admin/certificates", label: "Certificates", icon: "Award" },
  { href: "/admin/reports", label: "Reports", icon: "BarChart3" },
  { href: "/admin/settings", label: "Settings", icon: "Settings" },
] as const;

export const ADMIN_PAGE_SIZE = 8;
