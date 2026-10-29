"use client";

import { useCallback, useMemo } from "react";
import { errorMessage } from "@/lib/api/client";
import { studentApi } from "@/lib/api/endpoints";
import { mapStudentTask } from "@/lib/api/mappers";
import { invalidate, useQuery } from "@/lib/api/query";
import { computeProgress } from "@/lib/selectors";
import { qk, useInternship } from "./use-internship";
import type { Result } from "./use-profile";

export function useTasks() {
  const data = useInternship();
  const id = data.internship?.id;
  const q = useQuery(id ? qk.tasks(id) : null, () => studentApi.tasks(id!));

  const submitTask = useCallback(
    async (internshipId: string, taskId: string, values: { githubUrl?: string; linkedinUrl?: string; notes?: string }): Promise<Result> => {
      try {
        await studentApi.submit(internshipId, taskId, {
          githubUrl: values.githubUrl?.trim() || undefined,
          linkedinUrl: values.linkedinUrl?.trim() || undefined,
          notes: values.notes?.trim() || undefined,
        });
        invalidate(qk.tasks(internshipId), qk.internship(internshipId));
        return { ok: true };
      } catch (e) {
        return { ok: false, error: errorMessage(e) };
      }
    },
    [],
  );

  return useMemo(() => {
    const tasks = id && q.data ? q.data.map((t) => mapStudentTask(t, id)) : [];
    return {
      tasks,
      progress: computeProgress(tasks, data.detail?.progress),
      submitTask,
      internshipId: id,
      loading: data.loading || (Boolean(id) && q.loading),
      error: data.error ?? q.error,
      refetch: q.refetch,
    };
  }, [id, q, data.detail, data.loading, data.error, submitTask]);
}
