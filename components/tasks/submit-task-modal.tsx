"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { Button, Field, Input, Modal, Textarea } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { submissionSchema, type SubmissionFormValues } from "@/lib/validation";
import type { Result } from "@/hooks/use-profile";
import type { TaskView } from "@/types";

export function SubmitTaskModal({ task, onClose, onSubmit }: { task: TaskView | null; onClose: () => void; onSubmit: (v: SubmissionFormValues) => Promise<Result> }) {
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  return (
    <Modal open={Boolean(task)} onClose={() => !busy && onClose()} title={task ? `${task.submission ? "Resubmit" : "Submit"}: ${task.title}` : ""}
      footer={<><Button variant="outline" disabled={busy} onClick={onClose}>Cancel</Button><Button type="submit" form="submit-task-form" loading={busy}>{task?.submission ? "Resubmit" : "Submit"}</Button></>}>
      {task && (
        <SubmitForm
          key={task.id + (task.submission?.attempt ?? 0)}
          task={task}
          onDone={async (v) => {
            setBusy(true);
            const res = await onSubmit(v);
            setBusy(false);
            if (!res.ok) { toast(res.error, "error"); return; }
            toast(`${task.title.split(":")[0]} submitted.`);
            onClose();
          }}
        />
      )}
    </Modal>
  );
}

function SubmitForm({ task, onDone }: { task: TaskView; onDone: (v: SubmissionFormValues) => Promise<void> }) {
  const { register, handleSubmit, formState: { errors } } = useForm<SubmissionFormValues>({
    resolver: zodResolver(submissionSchema(task.requires)),
    defaultValues: { githubUrl: task.submission?.githubUrl ?? "", linkedinUrl: task.submission?.linkedinUrl ?? "", notes: task.submission?.notes ?? "" },
  });
  return (
    <form id="submit-task-form" onSubmit={handleSubmit(onDone)} className="space-y-4" noValidate>
      <p className="text-sm text-slate-600">{task.description}</p>
      {task.status === "rejected" && task.submission?.remarks && (
        <div className="rounded-lg bg-red-50 p-3 text-sm text-red-700"><strong>Previous remark:</strong> {task.submission.remarks}</div>
      )}
      {task.requires.includes("github") && (
        <Field label="GitHub Repository URL" required error={errors.githubUrl?.message} hint="e.g. https://github.com/username/repo">
          {(id, d) => <Input id={id} aria-describedby={d} type="url" placeholder="https://github.com/username/repo" invalid={!!errors.githubUrl} {...register("githubUrl")} />}
        </Field>
      )}
      {task.requires.includes("linkedin") && (
        <Field label="LinkedIn Post URL" required error={errors.linkedinUrl?.message} hint="e.g. https://www.linkedin.com/posts/...">
          {(id, d) => <Input id={id} aria-describedby={d} type="url" placeholder="https://www.linkedin.com/posts/..." invalid={!!errors.linkedinUrl} {...register("linkedinUrl")} />}
        </Field>
      )}
      <Field label="Notes (optional)" error={errors.notes?.message}>
        {(id, d) => <Textarea id={id} aria-describedby={d} rows={3} invalid={!!errors.notes} {...register("notes")} />}
      </Field>
    </form>
  );
}
