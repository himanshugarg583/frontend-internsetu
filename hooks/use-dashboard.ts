"use client";

import { useMemo } from "react";
import { buildActivity } from "@/lib/selectors";
import { useInternship } from "./use-internship";
import { usePayments } from "./use-payments";
import { useCurrentUser } from "./use-profile";
import { useTasks } from "./use-tasks";

export function useDashboard() {
  const user = useCurrentUser();
  const internshipData = useInternship();
  const { tasks, progress, loading: tasksLoading } = useTasks();
  const pay = usePayments();

  return useMemo(() => {
    const { internship, offerLetter, certificate } = internshipData;
    const nextTask = tasks.find((t) => t.status === "unlocked" || t.status === "rejected") ?? tasks.find((t) => t.status === "submitted" || t.status === "pending_review");
    const activity = internship ? buildActivity(tasks, offerLetter, internship, pay.payments, certificate) : [];
    return { user, ...internshipData, tasks, progress, nextTask, activity, ...pay, loading: internshipData.loading || tasksLoading || pay.loading };
  }, [user, internshipData, tasks, progress, pay, tasksLoading]);
}
