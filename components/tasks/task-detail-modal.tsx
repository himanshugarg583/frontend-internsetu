"use client";

import { ExternalLink } from "lucide-react";
import { Badge, Button, InfoRow, Modal } from "@/components/ui";
import { TaskStatusBadge } from "@/components/dashboard/status-badges";
import { formatDateTime } from "@/lib/utils";
import type { TaskView } from "@/types";

export function TaskDetailModal({ task, onClose, onSubmit }: {
  task: TaskView | null;
  onClose: () => void;
  onSubmit: (t: TaskView) => void;
}) {
  if (!task) return <Modal open={false} onClose={onClose} title="">{null}</Modal>;
  const s = task.submission;
  const canSubmit = task.status === "unlocked" || task.status === "rejected";
  return (
    <Modal open onClose={onClose} title={task.title} size="lg"
      footer={<><Button variant="outline" onClick={onClose}>Close</Button>{canSubmit && <Button onClick={() => onSubmit(task)}>{s ? "Resubmit" : "Submit Task"}</Button>}</>}>
      <div className="space-y-5">
        <div className="flex flex-wrap items-center gap-2"><TaskStatusBadge status={task.status} />{task.isJoining && <Badge tone="blue">Joining Task</Badge>}</div>
        <p className="text-sm text-slate-600">{task.description}</p>
        <div>
          <h3 className="mb-2 text-sm font-semibold">Instructions</h3>
          <ul className="list-disc space-y-1 pl-5 text-sm text-slate-600">{task.details.map((d) => <li key={d}>{d}</li>)}</ul>
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="text-slate-500">Required:</span>
          {task.requires.map((r) => <Badge key={r} tone="slate">{r === "github" ? "GitHub Repository URL" : "LinkedIn Post URL"}</Badge>)}
        </div>
        {task.status === "locked" && <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-600">{task.isJoining ? "Download your offer letter to unlock this task." : "Will be unlocked after the joining task is approved."}</p>}
        {s && (
          <div className="rounded-xl border border-slate-200 p-4">
            <h3 className="mb-2 text-sm font-semibold">Your Submission (attempt {s.attempt})</h3>
            <dl className="divide-y divide-slate-100">
              {s.githubUrl && <InfoRow label="GitHub" value={<a href={s.githubUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 break-all text-blue-600 hover:underline">{s.githubUrl}<ExternalLink className="h-3 w-3" aria-hidden /></a>} />}
              {s.linkedinUrl && <InfoRow label="LinkedIn" value={<a href={s.linkedinUrl} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1 break-all text-blue-600 hover:underline">{s.linkedinUrl.slice(0, 48)}…<ExternalLink className="h-3 w-3" aria-hidden /></a>} />}
              {s.notes && <InfoRow label="Notes" value={s.notes} />}
              <InfoRow label="Submitted at" value={formatDateTime(s.submittedAt)} />
              {s.reviewedAt && <InfoRow label="Reviewed at" value={formatDateTime(s.reviewedAt)} />}
              <InfoRow label="Remarks" value={s.remarks ?? "No remarks yet"} />
            </dl>
          </div>
        )}
      </div>
    </Modal>
  );
}
