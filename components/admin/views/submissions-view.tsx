"use client";

import { useMemo, useState } from "react";
import { Check, Eye, Inbox, X } from "lucide-react";
import { Badge, Button, InfoRow, ProgressBar } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog, DataTable, DateFilter, DrawerSection, EmptyState, ExtLink, FilterBar, FilterSelect, PageHeader, Pagination, PersonCell, SearchInput, SideDrawer, StatCard, StatusBadge, TableCard, type Column } from "@/components/admin/admin-ui";
import { useAdminData, usePagination, useSort, withQuery, type QueryProps } from "@/hooks/use-admin";
import { inDateRange } from "@/lib/admin-selectors";
import { useDemoStore } from "@/store/demo-store";
import { formatDateTime } from "@/lib/utils";
import type { Submission } from "@/types";

const isPending = (s: Submission) => s.status === "pending_review" || s.status === "submitted";

function SubmissionsView({ initialQuery }: QueryProps) {
  const d = useAdminData();
  const review = useDemoStore((s) => s.reviewSubmission);
  const toast = useToast();
  const [q, setQ] = useState(initialQuery);
  const [domain, setDomain] = useState("all");
  const [status, setStatus] = useState("pending_review");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [viewId, setViewId] = useState<string | null>(null);
  const [action, setAction] = useState<{ id: string; decision: "approved" | "rejected" } | null>(null);

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return d.submissions
      .map((s) => ({ s, e: d.enrollmentById.get(s.internshipId), title: d.taskTitle(s.taskId) }))
      .filter(({ s, e, title }) =>
        (!term || title.toLowerCase().includes(term) || (e?.user?.fullName.toLowerCase().includes(term) ?? false) || (e?.internship.internId.toLowerCase().includes(term) ?? false)) &&
        (domain === "all" || e?.internship.domainId === domain) &&
        (status === "all" || (status === "pending_review" ? isPending(s) : s.status === status)) &&
        inDateRange(s.submittedAt, from, to),
      );
  }, [d, q, domain, status, from, to]);
  const sort = useSort(rows, "date", { name: (r) => r.e?.user?.fullName ?? "", date: (r) => r.s.submittedAt, task: (r) => r.title });
  const key = [q, domain, status, from, to].join("|");
  const pg = usePagination(sort.sorted, key);

  const counts = {
    pending: d.submissions.filter(isPending).length,
    approved: d.submissions.filter((s) => s.status === "approved").length,
    rejected: d.submissions.filter((s) => s.status === "rejected").length,
  };
  const viewed = viewId ? rows.find((r) => r.s.id === viewId) ?? (() => { const s = d.submissions.find((x) => x.id === viewId); return s ? { s, e: d.enrollmentById.get(s.internshipId), title: d.taskTitle(s.taskId) } : undefined; })() : undefined;
  const acting = action ? d.submissions.find((s) => s.id === action.id) : undefined;
  const actingEnrollment = acting ? d.enrollmentById.get(acting.internshipId) : undefined;
  const domainOptions = [...new Set(d.enrollments.map((e) => e.internship.domainId))].map((id) => ({ value: id, label: d.domainById.get(id)?.name ?? id })).sort((a, b) => a.label.localeCompare(b.label));

  const columns: Column<(typeof rows)[number]>[] = [
    { key: "name", header: "Student", sortKey: "name", render: (r) => <PersonCell name={r.e?.user?.fullName ?? "Unknown"} sub={r.e?.internship.internId} /> },
    { key: "task", header: "Task", sortKey: "task", render: (r) => <div className="max-w-[220px]"><p className="truncate font-medium">{r.title}</p><p className="truncate text-xs text-slate-500">{r.e?.domain?.name}</p></div> },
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
      <PageHeader title="Task Submissions" description="Review student task submissions. Approvals update internship progress immediately (demo)." />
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
        <DataTable caption="Task submissions" columns={columns} rows={pg.rows} rowKey={(r) => r.s.id} sort={sort} empty={<EmptyState icon={<Inbox className="h-5 w-5" />} title={status === "pending_review" ? "No submissions pending review" : "No submissions match your filters"} description="Try changing the status or date filters." />} />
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
            {viewed.e && (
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
        message={<><strong>{actingEnrollment?.user?.fullName}</strong> · {acting ? d.taskTitle(acting.taskId) : ""}{action?.decision === "approved" ? <span className="mt-2 block">Approving will count this task towards the student&apos;s progress ({actingEnrollment?.progress.approved ?? 0} → {(actingEnrollment?.progress.approved ?? 0) + 1} approved).</span> : <span className="mt-2 block">The student will be asked to revise and resubmit. Approved counts will not change.</span>}</>}
        onConfirm={(reason) => {
          if (!action) return;
          const res = review(action.id, action.decision, reason);
          toast(res.ok ? `Submission ${action.decision} (demo).` : res.error, res.ok ? "success" : "error");
          setAction(null);
        }}
      />
    </div>
  );
}

export const AdminSubmissionsView = withQuery(SubmissionsView);
