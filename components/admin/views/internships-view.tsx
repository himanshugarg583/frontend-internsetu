"use client";

import { useMemo, useState } from "react";
import { Briefcase, CheckCircle2, Circle, Eye, XCircle } from "lucide-react";
import { Button, InfoRow, ProgressBar } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog, DataTable, DateFilter, DrawerSection, EmptyState, FilterBar, FilterSelect, PageHeader, Pagination, PersonCell, SearchInput, SideDrawer, StatusBadge, TableCard, type Column } from "@/components/admin/admin-ui";
import { CERTIFICATE_TASK_THRESHOLD } from "@/data";
import { useAdminData, usePagination, useSort, withQuery, type QueryProps } from "@/hooks/use-admin";
import { buildTimeline } from "@/lib/selectors";
import type { EnrollmentRow } from "@/lib/admin-selectors";
import { useDemoStore } from "@/store/demo-store";
import { formatDate } from "@/lib/utils";

export function certificateState(e: EnrollmentRow): string {
  if (e.certificate) return e.certificate.status;
  if (!e.eligibility?.eligible) return "not_eligible";
  return e.paid ? "eligible" : "awaiting_payment";
}

function InternshipsView({ initialQuery }: QueryProps) {
  const d = useAdminData();
  const cancelInternship = useDemoStore((s) => s.cancelInternship);
  const toast = useToast();
  const [q, setQ] = useState(initialQuery);
  const [domain, setDomain] = useState("all");
  const [status, setStatus] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [viewId, setViewId] = useState<string | null>(null);
  const [cancelId, setCancelId] = useState<string | null>(null);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return d.enrollments.filter((e) =>
      (!term || e.internship.internId.toLowerCase().includes(term) || (e.user?.fullName.toLowerCase().includes(term) ?? false)) &&
      (domain === "all" || e.internship.domainId === domain) &&
      (status === "all" || e.status === status) &&
      (!from || e.internship.startDate >= from) &&
      (!to || e.internship.startDate <= to),
    );
  }, [d.enrollments, q, domain, status, from, to]);
  const sort = useSort(filtered, "enrolled", {
    name: (e) => e.user?.fullName ?? "",
    start: (e) => e.internship.startDate,
    end: (e) => e.internship.endDate,
    progress: (e) => e.progress.percent,
    enrolled: (e) => e.internship.enrolledAt,
  });
  const key = [q, domain, status, from, to].join("|");
  const pg = usePagination(sort.sorted, key);
  const viewed = viewId ? d.enrollmentById.get(viewId) : undefined;
  const toCancel = cancelId ? d.enrollmentById.get(cancelId) : undefined;
  const domainOptions = [...new Set(d.enrollments.map((e) => e.internship.domainId))].map((id) => ({ value: id, label: d.domainById.get(id)?.name ?? id })).sort((a, b) => a.label.localeCompare(b.label));

  const columns: Column<EnrollmentRow>[] = [
    { key: "id", header: "Intern ID", render: (e) => <span className="whitespace-nowrap font-mono text-xs">{e.internship.internId}</span> },
    { key: "name", header: "Student", sortKey: "name", render: (e) => <PersonCell name={e.user?.fullName ?? "Unknown"} sub={e.user?.email} /> },
    { key: "domain", header: "Domain", render: (e) => e.domain?.name },
    { key: "start", header: "Start", sortKey: "start", render: (e) => <span className="whitespace-nowrap">{formatDate(e.internship.startDate)}</span> },
    { key: "end", header: "End", sortKey: "end", render: (e) => <span className="whitespace-nowrap">{formatDate(e.internship.endDate)}</span> },
    { key: "status", header: "Status", render: (e) => <StatusBadge status={e.status} /> },
    { key: "progress", header: "Progress", sortKey: "progress", render: (e) => <div className="w-28"><p className="mb-1 text-xs text-slate-500">{e.progress.approved}/{e.progress.total} approved</p><ProgressBar value={e.progress.percent} label={`Progress for ${e.internship.internId}`} /></div> },
    { key: "enrolled", header: "Enrolled", sortKey: "enrolled", render: (e) => <span className="whitespace-nowrap">{formatDate(e.internship.enrolledAt)}</span> },
    {
      key: "actions", header: "Actions", render: (e) => (
        <div className="flex gap-1">
          <Button size="sm" variant="ghost" onClick={() => setViewId(e.internship.id)} aria-label={`View ${e.internship.internId}`}><Eye className="h-4 w-4" /></Button>
          {(e.status === "active" || e.status === "pending") && <Button size="sm" variant="ghost" onClick={() => setCancelId(e.internship.id)} aria-label={`Cancel ${e.internship.internId}`}><XCircle className="h-4 w-4 text-red-600" /></Button>}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Internships" description="All internship enrollments. Completion is based on the end date — not on task completion." />
      <TableCard>
        <FilterBar active={key !== "|all|all||"} onReset={() => { setQ(""); setDomain("all"); setStatus("all"); setFrom(""); setTo(""); }}>
          <SearchInput value={q} onChange={setQ} placeholder="Search Intern ID or student" />
          <FilterSelect label="Filter by domain" value={domain} onChange={setDomain} options={[{ value: "all", label: "All domains" }, ...domainOptions]} />
          <FilterSelect label="Filter by status" value={status} onChange={setStatus} options={[{ value: "all", label: "All statuses" }, { value: "active", label: "Active" }, { value: "completed", label: "Completed" }, { value: "pending", label: "Pending" }, { value: "cancelled", label: "Cancelled" }]} />
          <DateFilter label="Start from" value={from} onChange={setFrom} />
          <DateFilter label="to" value={to} onChange={setTo} />
        </FilterBar>
        <DataTable caption="Internship enrollments" columns={columns} rows={pg.rows} rowKey={(e) => e.internship.id} sort={sort} empty={<EmptyState icon={<Briefcase className="h-5 w-5" />} title="No enrollments match your filters" />} />
        <Pagination {...pg} />
      </TableCard>

      <SideDrawer open={!!viewed} onClose={() => setViewId(null)} title={viewed ? `${viewed.internship.internId}` : "Enrollment"}>
        {viewed && (
          <>
            <DrawerSection title="Student">
              <dl className="divide-y divide-slate-100">
                <InfoRow label="Name" value={viewed.user?.fullName} />
                <InfoRow label="Email" value={viewed.user?.email} />
                <InfoRow label="College" value={viewed.user?.college} />
                <InfoRow label="Account" value={<StatusBadge status={viewed.user?.accountStatus ?? "inactive"} />} />
              </dl>
            </DrawerSection>
            <DrawerSection title="Internship">
              <dl className="divide-y divide-slate-100">
                <InfoRow label="Domain" value={viewed.domain?.name} />
                <InfoRow label="Duration" value={`${viewed.internship.durationMonths} month(s)`} />
                <InfoRow label="Status" value={<StatusBadge status={viewed.status} />} />
                <InfoRow label="Offer letter" value={viewed.offerLetter ? `Issued ${formatDate(viewed.offerLetter.issuedAt)}${viewed.offerLetter.downloadedAt ? " · downloaded" : ""}` : "Not issued"} />
                <InfoRow label="Payment" value={<StatusBadge status={viewed.paid ? "success" : viewed.payments[0]?.status ?? "pending"} label={viewed.paid ? "Paid" : viewed.payments.length ? undefined : "Not paid"} />} />
                <InfoRow label="Certificate" value={<StatusBadge status={certificateState(viewed)} />} />
              </dl>
              {viewed.internship.cancelReason && <p className="mt-2 rounded-lg bg-red-50 p-2 text-xs text-red-700">Cancelled {formatDate(viewed.internship.cancelledAt)}: {viewed.internship.cancelReason}</p>}
            </DrawerSection>
            <DrawerSection title="Timeline">
              <ol className="space-y-2">
                {buildTimeline(viewed.internship, viewed.offerLetter, viewed.certificate).map((t) => (
                  <li key={t.label} className="flex items-center gap-2 text-sm">
                    {t.done ? <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-hidden /> : <Circle className="h-4 w-4 text-slate-300" aria-hidden />}
                    <span className={t.done ? "text-slate-800" : "text-slate-500"}>{t.label}</span>
                    <span className="ml-auto text-xs text-slate-400">{formatDate(t.date)}</span>
                  </li>
                ))}
              </ol>
            </DrawerSection>
            <DrawerSection title={`Assigned tasks · ${viewed.progress.approved}/${viewed.progress.total} approved`}>
              <ul className="space-y-1.5 text-sm">
                {viewed.tasks.map((t) => <li key={t.id} className="flex items-center justify-between gap-2"><span className="truncate">{t.title}</span><StatusBadge status={t.status === "locked" ? "inactive" : t.status === "unlocked" ? "pending" : t.status} label={t.status === "locked" ? "Locked" : t.status === "unlocked" ? "Not submitted" : undefined} /></li>)}
              </ul>
            </DrawerSection>
            <DrawerSection title="Certificate eligibility">
              {viewed.eligibility ? (
                <ul className="space-y-1 text-sm">
                  <li>{viewed.eligibility.tasksMet ? "✅" : "⬜"} At least {Math.round(CERTIFICATE_TASK_THRESHOLD * 100)}% tasks approved ({viewed.progress.approved}/{viewed.eligibility.requiredApproved} required)</li>
                  <li>{viewed.eligibility.endMet ? "✅" : "⬜"} Internship end date reached ({formatDate(viewed.internship.endDate)})</li>
                  <li>{viewed.paid ? "✅" : "⬜"} Certificate fee paid (demo)</li>
                </ul>
              ) : <p className="text-sm text-slate-500">Cancelled internships are not eligible.</p>}
            </DrawerSection>
          </>
        )}
      </SideDrawer>

      <ConfirmDialog
        open={!!toCancel}
        onClose={() => setCancelId(null)}
        title="Cancel internship?"
        tone="danger"
        confirmLabel="Cancel internship"
        requireReason
        reasonLabel="Cancellation reason"
        message={<>Cancel <strong>{toCancel?.internship.internId}</strong> for {toCancel?.user?.fullName}? This is a local demo action.</>}
        onConfirm={(reason) => {
          if (!toCancel) return;
          const res = cancelInternship(toCancel.internship.id, reason);
          toast(res.ok ? "Internship cancelled (demo)." : res.error, res.ok ? "success" : "error");
          setCancelId(null);
        }}
      />
    </div>
  );
}

export const AdminInternshipsView = withQuery(InternshipsView);
