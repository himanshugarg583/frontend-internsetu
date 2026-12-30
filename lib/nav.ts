export const navItems = [
  { href: "/dashboard", label: "Overview", icon: "LayoutDashboard" },
  { href: "/dashboard/internship", label: "My Internship", icon: "Briefcase" },
  { href: "/dashboard/tasks", label: "Tasks", icon: "ListChecks" },
  { href: "/dashboard/documents", label: "Documents", icon: "FileText" },
  { href: "/dashboard/payments", label: "Payments", icon: "CreditCard" },
  { href: "/dashboard/profile", label: "My Profile", icon: "User" },
] as const;

export const adminNavItems = [
  { href: "/admin", label: "Dashboard", icon: "LayoutDashboard" },
  { href: "/admin/students", label: "Students", icon: "Users" },
  { href: "/admin/domains", label: "Domains", icon: "Layers" },
  { href: "/admin/tasks", label: "Tasks", icon: "ListChecks" },
  { href: "/admin/submissions", label: "Task Submissions", icon: "Inbox" },
  { href: "/admin/payments", label: "Payments", icon: "CreditCard" },
  { href: "/admin/certificates", label: "Certificates", icon: "Award" },
  { href: "/admin/enquiries", label: "Enquiries", icon: "MessageSquare" },
  { href: "/admin/visitors", label: "Visitors", icon: "Globe" },
  { href: "/admin/reports", label: "Reports", icon: "BarChart3" },
  { href: "/admin/settings", label: "Settings", icon: "Settings" },
] as const;
