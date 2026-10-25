"use client";

import { useMemo } from "react";
import { useDemoStore } from "@/store/demo-store";
import { buildActivity } from "@/lib/selectors";
import { useInternship } from "./use-internship";
import { usePayments } from "./use-payments";
import { useCurrentUser } from "./use-profile";
import { useTasks } from "./use-tasks";

export function useDashboard() {
  const user = useCurrentUser();
  const internshipData = useInternship();
  const { tasks, progress } = useTasks();
  const pay = usePayments();
  const notifications = useDemoStore((s) => s.notifications);

  return useMemo(() => {
    const { internship, offerLetter, certificate } = internshipData;
    const nextTask = tasks.find((t) => t.status === "unlocked" || t.status === "rejected") ?? tasks.find((t) => t.status === "submitted" || t.status === "pending_review");
    const activity = internship ? buildActivity(tasks, offerLetter, internship, pay.payments, certificate) : [];
    return { user, ...internshipData, tasks, progress, nextTask, activity, notifications, ...pay };
  }, [user, internshipData, tasks, progress, pay, notifications]);
}
