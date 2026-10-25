"use client";

import { useMemo } from "react";
import { useDemoStore } from "@/store/demo-store";
import { buildTasks, computeProgress } from "@/lib/selectors";
import { useInternship } from "./use-internship";

export function useTasks() {
  const data = useInternship();
  const submissions = useDemoStore((s) => s.submissions);
  const submitTask = useDemoStore((s) => s.submitTask);
  const mockReview = useDemoStore((s) => s.mockReview);

  return useMemo(() => {
    if (!data.internship) return { tasks: [], progress: computeProgress([]), submitTask, mockReview, internshipId: undefined };
    const subs = submissions.filter((s) => s.internshipId === data.internship.id);
    const tasks = buildTasks(data.domain, data.offerLetter, subs);
    return { tasks, progress: computeProgress(tasks), submitTask, mockReview, internshipId: data.internship.id };
  }, [data, submissions, submitTask, mockReview]);
}
