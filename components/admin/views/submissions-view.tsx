"use client";

import { useMemo, useState } from "react";
import { Check, Eye, Inbox, X } from "lucide-react";
import { Badge, Button, InfoRow, ProgressBar } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog, DataTable, DateFilter, DrawerSection, EmptyState, ExtLink, FilterBar, FilterSelect, LoadingState, PageHeader, Pagination, PersonCell, SearchInput, SideDrawer, StatCard, StatusBadge, TableCard, type Column } from "@/components/admin/admin-ui";
import { useAdminDomains, useDebounced, useServerTable, withQuery, type QueryProps } from "@/hooks/use-admin";
import { errorMessage } from "@/lib/api/client";
import { adminApi } from "@/lib/api/endpoints";
import { mapSubmission, submissionStatusToApi } from "@/lib/api/mappers";
import { invalidate, useQuery } from "@/lib/api/query";
import type { ApiSubmission } from "@/lib/api/types";
import { formatDateTime } from "@/lib/utils";
import type { Submission } from "@/types";

const isPending = (s: Submission) => s.status === "pending_review" || s.status === "submitted";

interface Row {
  s: Submission;
  e: { user: { fullName: string }; internship: { id: string; internId: string }; domain: { name: string } | undefined; progress?: { approved: number; total: number; percent: number } } | undefined;
  title: string;
}

const toRow = (x: ApiSubmission): Row => ({
  s: mapSubmission(x),
  e: x.enrollment ? { user: { fullName: x.enrollment.user.name }, internship: { id: x.enrollmentId, internId: x.enrollment.internId }, domain: x.enrollment.domain } : undefined,
  title: x.task?.title ?? "Task",
});

function SubmissionsView({ initialQuery }: QueryProps) {
  const { domains } = useAdminDomains();
  const toast = useToast();
  const [q, setQ] = useState(initialQuery);
  const [domain, setDomain] = useState("all");
  const [status, setStatus] = useState("pending_review");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [viewId, setViewId] = useState<string | null>(null);
  const [action, setAction] = useState<{ id: string; decision: "approved" | "rejected" } | null>(null);
  const search = useDebounced(q.trim());

  const table = useServerTable("task-submissions", adminApi.submissions, {
    search: search || undefined,
    domainId: domain === "all" ? undefined : domain,
    status: status === "all" ? undefined : submissionStatusToApi[status as Submission["status"]],
    from: from || undefined,
    to: to || undefined,
  }, { sortKey: "date", dir: "desc", sortMap: { date: "submittedAt" } });
  const rows = useMemo(() => table.items.map(toRow), [table.items]);
  const { sort, pg } = table;
  const key = [q, domain, status, from, to].join("|");

  const stats = useQuery("admin:reports:task-completion:all", () => adminApi.taskCompletionReport({}));
  const counts = {
    pending: stats.data?.submissions.PENDING ?? 0,
    approved: stats.data?.submissions.APPROVED ?? 0,
    rejected: stats.data?.submissions.REJECTED ?? 0,
  };
  const viewedQ = useQuery(viewId ? `admin:task-submission:${viewId}` : null, () => adminApi.submission(viewId!));
  const viewedProgress = useQuery(viewedQ.data ? `admin:internship:${viewedQ.data.enrollmentId}` : null, () => adminApi.internship(viewedQ.data!.enrollmentId));
  const viewed = viewedQ.data
    ? (() => {
        const r = toRow(viewedQ.data);
        const p = viewedProgress.data?.progress;
        const listed = rows.find((x) => x.s.id === viewId);
        return { ...r, e: r.e ? { ...r.e, domain: r.e.domain ?? listed?.e?.domain ?? (viewedProgress.data ? { name: viewedProgress.data.domain.name } : undefined), progress: p ? { approved: p.approvedTasks, total: p.totalTasks, percent: Math.round(p.percent) } : undefined } : undefined };
      })()
    : undefined;
  const actingRow = action ? (rows.find((r) => r.s.id === action.id) ?? (viewed?.s.id === action.id ? viewed : undefined)) : undefined;
  const acting = actingRow?.s;
  const actingEnrollment = actingRow?.e;
  const actingProgress = useQuery(actingRow?.e ? `admin:internship:${actingRow.e.internship.id}` : null, () => adminApi.internship(actingRow!.e!.internship.id)).data?.progress;
  const domainOptions = domains.map((x) => ({ value: x.id, label: x.name })).sort((a, b) => a.label.localeCompare(b.label));

  const columns: Column<(typeof rows)[number]>[] = [
    { key: "name", header: "Student", sortKey: "name", render: (r) => <PersonCell name={r.e?.user?.fullName ?? "Unknown"} sub={r.e?.internship.internId} /> },
    { key: "task", header: "Task", render: (r) => <div className="max-w-[220px]"><p className="truncate font-medium">{r.title}</p><p className="truncate text-xs text-slate-500">{r.e?.domain?.name}</p></div> },
    { key: "date", header: "Submitted", sortKey: "date", render: (r) => <span className="whitespace-nowrap text-xs">{formatDateTime(r.s.submittedAt)}</span> },
    {
      key: "links", header: "Links", render: (r) => (
        <div className="flex flex-col gap-0.5 text-xs">
          {r.s.githubUrl && <ExtLink href={r.s.githubUrl}>GitHub ↗</ExtLink>}
          {r.s.linkedinUrl && <ExtLink href={r.s.linkedinUrl}>LinkedIn ↗</ExtLink>}
        </div>
      ),
    },
    { key: "status", header: "Status", render: (r) => <div className="flex items-center gap-1"><StatusBadge status={r.s.status} />{r.s.attempt > 1 && <Badge tone="slate">#{r.s.attempt}</Badge>}</div> },
    {
      key: "actions", header: "Actions", render: (r) => (
        <div className="flex gap-1">
          <Button size="sm" variant="ghost" onClick={() => setViewId(r.s.id)} aria-label={`View submission by ${r.e?.user?.fullName}`}><Eye className="h-4 w-4" /></Button>
          {isPending(r.s) && (
            <>
              <Button size="sm" variant="ghost" onClick={() => setAction({ id: r.s.id, decision: "approved" })} aria-label="Approve submission"><Check className="h-4 w-4 text-emerald-600" /></Button>
              <Button size="sm" variant="ghost" onClick={() => setAction({ id: r.s.id, decision: "rejected" })} aria-label="Reject submission"><X className="h-4 w-4 text-red-600" /></Button>
            </>
          )}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Task Submissions" description="Review student task submissions. Approvals update internship progress immediately." />
      <div className="mb-4 grid gap-4 sm:grid-cols-3">
        <StatCard label="Pending review" value={counts.pending} icon={<Inbox className="h-5 w-5" />} tone="amber" />
        <StatCard label="Approved" value={counts.approved} icon={<Check className="h-5 w-5" />} tone="green" />
        <StatCard label="Rejected" value={counts.rejected} icon={<X className="h-5 w-5" />} tone="red" />
      </div>
      <TableCard>
        <FilterBar active={key !== "|all|pending_review||"} onReset={() => { setQ(""); setDomain("all"); setStatus("pending_review"); setFrom(""); setTo(""); }}>
          <SearchInput value={q} onChange={setQ} placeholder="Search student, Intern ID or task" />
          <FilterSelect label="Filter by domain" value={domain} onChange={setDomain} options={[{ value: "all", label: "All domains" }, ...domainOptions]} />
          <FilterSelect label="Filter by status" value={status} onChange={setStatus} options={[{ value: "all", label: "All statuses" }, { value: "pending_review", label: "Pending Review" }, { value: "approved", label: "Approved" }, { value: "rejected", label: "Rejected" }]} />
          <DateFilter label="From" value={from} onChange={setFrom} />
          <DateFilter label="to" value={to} onChange={setTo} />
        </FilterBar>
        {table.loading ? <LoadingState label="Loading submissions" /> : table.error ? <EmptyState icon={<Inbox className="h-5 w-5" />} title="Could not load submissions" description={errorMessage(table.error)} /> : <DataTable caption="Task submissions" columns={columns} rows={rows} rowKey={(r) => r.s.id} sort={sort} empty={<EmptyState icon={<Inbox className="h-5 w-5" />} title={status === "pending_review" ? "No submissions pending review" : "No submissions match your filters"} description="Try changing the status or date filters." />} />}
        <Pagination {...pg} />
      </TableCard>

      <SideDrawer
        open={!!viewed}
        onClose={() => setViewId(null)}
        title="Submission details"
        footer={viewed && isPending(viewed.s) ? (
          <>
            <Button variant="danger" onClick={() => setAction({ id: viewed.s.id, decision: "rejected" })}><X className="h-4 w-4" aria-hidden /> Reject</Button>
            <Button variant="success" onClick={() => setAction({ id: viewed.s.id, decision: "approved" })}><Check className="h-4 w-4" aria-hidden /> Approve</Button>
          </>
        ) : undefined}
      >
        {viewed && (
          <>
            <DrawerSection title="Submission">
              <dl className="divide-y divide-slate-100">
                <InfoRow label="Student" value={viewed.e?.user?.fullName} />
                <InfoRow label="Intern ID" value={<span className="font-mono text-xs">{viewed.e?.internship.internId}</span>} />
                <InfoRow label="Domain" value={viewed.e?.domain?.name} />
                <InfoRow label="Task" value={viewed.title} />
                <InfoRow label="Submitted" value={formatDateTime(viewed.s.submittedAt)} />
                <InfoRow label="Attempt" value={`#${viewed.s.attempt}`} />
                <InfoRow label="Status" value={<StatusBadge status={viewed.s.status} />} />
              </dl>
            </DrawerSection>
            <DrawerSection title="Links">
              <div className="space-y-1 text-sm">
                {viewed.s.githubUrl && <p>GitHub: <ExtLink href={viewed.s.githubUrl}>{viewed.s.githubUrl}</ExtLink></p>}
                {viewed.s.linkedinUrl && <p>LinkedIn: <ExtLink href={viewed.s.linkedinUrl}>{viewed.s.linkedinUrl}</ExtLink></p>}
              </div>
            </DrawerSection>
            <DrawerSection title="Student notes"><p className="text-sm text-slate-600">{viewed.s.notes ?? "No notes provided."}</p></DrawerSection>
            <DrawerSection title="Review remarks">
              {viewed.s.remarks ? <p className="rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{viewed.s.remarks}<span className="mt-1 block text-xs text-slate-400">Reviewed {formatDateTime(viewed.s.reviewedAt)}</span></p> : <p className="text-sm text-slate-500">Not reviewed yet.</p>}
              {viewed.s.attempt > 1 && <p className="mt-2 text-xs text-slate-500">This is resubmission #{viewed.s.attempt}; earlier attempts were returned for changes.</p>}
            </DrawerSection>
            {viewed.e?.progress && (
              <DrawerSection title="Internship progress">
                <p className="mb-1 text-xs text-slate-500">{viewed.e.progress.approved}/{viewed.e.progress.total} tasks approved</p>
                <ProgressBar value={viewed.e.progress.percent} label="Internship progress" />
              </DrawerSection>
            )}
          </>
        )}
      </SideDrawer>

      <ConfirmDialog
        open={!!acting}
        onClose={() => setAction(null)}
        title={action?.decision === "approved" ? "Approve submission?" : "Reject submission?"}
        tone={action?.decision === "approved" ? "success" : "danger"}
        confirmLabel={action?.decision === "approved" ? "Approve" : "Reject"}
        requireReason={action?.decision === "rejected"}
        reasonLabel="Rejection reason / review remark"
        message={<><strong>{actingEnrollment?.user?.fullName}</strong> · {actingRow?.title ?? ""}{action?.decision === "approved" ? <span className="mt-2 block">Approving will count this task towards the student&apos;s progress ({actingProgress?.approvedTasks ?? 0} → {(actingProgress?.approvedTasks ?? 0) + 1} approved).</span> : <span className="mt-2 block">The student will be asked to revise and resubmit. Approved counts will not change.</span>}</>}
        onConfirm={async (reason) => {
          if (!action) return;
          try {
            if (action.decision === "approved") await adminApi.approve(action.id, reason.trim() || undefined);
            else await adminApi.reject(action.id, reason.trim());
            invalidate("admin:");
            toast(`Submission ${action.decision}.`);
          } catch (e) {
            toast(errorMessage(e), "error");
          }
          setAction(null);
        }}
      />
    </div>
  );
}

export const AdminSubmissionsView = withQuery(SubmissionsView);
