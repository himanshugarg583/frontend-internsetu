import type { AppNotification } from "@/types";

export const notifications: AppNotification[] = [
  { id: "ntf_001", title: "Task 3 under review", message: "Your REST API submission is in the review queue.", createdAt: "2026-10-20T20:11:00+05:30", read: false, kind: "info", href: "/dashboard/tasks" },
  { id: "ntf_002", title: "Task 2 approved", message: "Your React To-Do App was approved (demo review).", createdAt: "2026-09-20T11:00:00+05:30", read: false, kind: "success", href: "/dashboard/tasks" },
  { id: "ntf_003", title: "Certificate unlock reminder", message: "Certificate payment unlocks after 50% tasks and internship end date.", createdAt: "2026-09-21T09:00:00+05:30", read: true, kind: "warning", href: "/dashboard/documents" },
];

export const adminNotifications: AppNotification[] = [
  { id: "antf_001", title: "New submissions awaiting review", message: "Several task submissions are pending review.", createdAt: "2026-10-24T10:30:00+05:30", read: false, kind: "info", href: "/admin/submissions" },
  { id: "antf_002", title: "Pending certificate payment", message: "A demo certificate payment is still pending confirmation.", createdAt: "2026-10-23T16:05:00+05:30", read: false, kind: "warning", href: "/admin/payments" },
  { id: "antf_003", title: "New student registration", message: "A new student registered and is awaiting email verification.", createdAt: "2026-10-21T11:12:00+05:30", read: true, kind: "success", href: "/admin/students" },
];
