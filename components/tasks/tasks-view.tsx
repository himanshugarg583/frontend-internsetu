"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useMemo, useState } from "react";
import { AlertTriangle, Compass, Inbox, Lock } from "lucide-react";
import { Badge, Button, Card, EmptyState, PageHeader, ProgressBar, Spinner } from "@/components/ui";
import { errorMessage } from "@/lib/api/client";
import { TaskStatusBadge } from "@/components/dashboard/status-badges";
import { SubmitTaskModal } from "@/components/tasks/submit-task-modal";
import { TaskDetailModal } from "@/components/tasks/task-detail-modal";
import { useTasks } from "@/hooks/use-tasks";
import { cn, formatDate } from "@/lib/utils";
import type { TaskStatus, TaskView } from "@/types";

type Filter = "all" | "pending" | "review" | "approved" | "rejected" | "locked";
const filterMatch: Record<Filter, (s: TaskStatus) => boolean> = {
  all: () => true,
  pending: (s) => s === "unlocked",
  review: (s) => s === "submitted" || s === "pending_review",
  approved: (s) => s === "approved",
  rejected: (s) => s === "rejected",
  locked: (s) => s === "locked",
};
const filterLabels: Record<Filter, string> = { all: "All Tasks", pending: "Pending", review: "In Review", approved: "Approved", rejected: "Rejected", locked: "Locked" };

export function TasksView() {
  const { tasks, progress, submitTask, internshipId, loading, error, refetch } = useTasks();
  const params = useSearchParams();
  const [filter, setFilter] = useState<Filter>("all");
  const [detailId, setDetailId] = useState<string | null>(params.get("task"));
  const [submitId, setSubmitId] = useState<string | null>(null);
  const visible = useMemo(() => tasks.filter((t) => filterMatch[filter](t.status)), [tasks, filter]);
  const detail = tasks.find((t) => t.id === detailId) ?? null;
  const submitting = tasks.find((t) => t.id === submitId) ?? null;

  if (loading) return <Spinner label="Loading tasks" />;
  if (error && !tasks.length)
    return <Card><EmptyState icon={<AlertTriangle className="h-6 w-6" />} title="Could not load your tasks" description={errorMessage(error)} action={<Button variant="outline" onClick={() => void refetch()}>Try again</Button>} /></Card>;

  if (!internshipId)
    return (
      <div>
        <PageHeader title="My Tasks" />
        <Card><EmptyState icon={<Compass className="h-6 w-6" />} title="No internship yet" description="Enroll in a domain to unlock your tasks." action={<Link href="/dashboard/domains" className="text-blue-600 hover:underline">Explore Domains</Link>} /></Card>
      </div>
    );

  const openSubmit = (t: TaskView) => { setDetailId(null); setSubmitId(t.id); };

  return (
    <div className="space-y-5">
      <PageHeader title="My Tasks" description="Complete your tasks and submit the required links."
        action={<div className="w-full sm:w-64"><div className="mb-1 flex justify-between text-xs text-slate-500"><span>{progress.approved} of {progress.total} tasks approved</span><span className="font-semibold text-slate-800">{progress.percent}%</span></div><ProgressBar value={progress.percent} label="Tasks progress" /></div>} />
      <Card className="p-0">
        <div role="tablist" aria-label="Filter tasks" className="flex gap-1 overflow-x-auto border-b border-slate-200 px-3">
          {(Object.keys(filterLabels) as Filter[]).map((f) => (
            <button key={f} role="tab" type="button" aria-selected={filter === f} onClick={() => setFilter(f)}
              className={cn("-mb-px whitespace-nowrap border-b-2 px-3 py-3 text-sm font-medium", filter === f ? "border-blue-600 text-blue-600" : "border-transparent text-slate-500 hover:text-slate-800")}>
              {filterLabels[f]} ({tasks.filter((t) => filterMatch[f](t.status)).length})
            </button>
          ))}
        </div>
        {visible.length === 0 ? (
          <EmptyState icon={<Inbox className="h-6 w-6" />} title="No tasks in this view" />
        ) : (
          <ul className="divide-y divide-slate-100">
            {visible.map((t) => (
              <li key={t.id} className="flex flex-col gap-3 p-4 sm:flex-row sm:items-start">
                <span className={cn("flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-sm font-bold", t.status === "approved" ? "bg-blue-50 text-blue-600" : t.status === "locked" ? "bg-slate-100 text-slate-500" : t.status === "rejected" ? "bg-red-50 text-red-600" : "bg-amber-50 text-amber-600")}>{t.order + 1}</span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2"><h3 className="font-semibold text-slate-900">{t.order + 1}. {t.title}</h3>{t.isJoining && <Badge tone="blue">Joining Task</Badge>}</div>
                  <p className="mt-0.5 text-sm text-slate-500">{t.description}</p>
                  <div className="mt-2 flex flex-wrap items-center gap-2 text-xs"><span className="text-slate-500">Required:</span>{t.requires.map((r) => <Badge key={r} tone="slate">{r === "github" ? "GitHub Repository URL" : "LinkedIn Post URL"}</Badge>)}</div>
                  {t.submission?.remarks && <p className={cn("mt-2 text-xs", t.status === "rejected" ? "text-red-600" : "text-slate-500")}>{t.submission.remarks}</p>}
                </div>
                <div className="flex flex-row flex-wrap items-center gap-2 sm:flex-col sm:items-end sm:text-right">
                  <TaskStatusBadge status={t.status} />
                  <p className="text-xs text-slate-500">
                    {t.status === "approved" && `Approved on ${formatDate(t.submission?.reviewedAt)}`}
                    {(t.status === "submitted" || t.status === "pending_review" || t.status === "rejected") && `Submitted on ${formatDate(t.submission?.submittedAt)}`}
                    {t.status === "locked" && <span className="inline-flex items-center gap-1"><Lock className="h-3 w-3" aria-hidden /> {t.isJoining ? "Download offer letter first" : "Unlocks after joining task approval"}</span>}
                  </p>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" onClick={() => setDetailId(t.id)}>{t.submission ? "View Submission" : "View Details"}</Button>
                    {(t.status === "unlocked" || t.status === "rejected") && <Button size="sm" onClick={() => openSubmit(t)}>{t.status === "rejected" ? "Resubmit" : "Submit"}</Button>}
                  </div>
                </div>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <TaskDetailModal task={detail} onClose={() => setDetailId(null)} onSubmit={openSubmit} />
      <SubmitTaskModal task={submitting} onClose={() => setSubmitId(null)} onSubmit={(v) => (submitting ? submitTask(internshipId, submitting.id, v) : Promise.resolve({ ok: false as const, error: "No task selected." }))} />
    </div>
  );
}
