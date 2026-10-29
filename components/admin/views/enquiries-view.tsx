"use client";

import { useState } from "react";
import { Mail, MessageSquare } from "lucide-react";
import { Badge, Button, Field, InfoRow, Select, Textarea } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { DataTable, DrawerSection, EmptyState, FilterBar, FilterSelect, LoadingState, PageHeader, Pagination, PersonCell, SearchInput, SideDrawer, TableCard, type Column } from "@/components/admin/admin-ui";
import { useDebounced, useServerTable } from "@/hooks/use-admin";
import { errorMessage } from "@/lib/api/client";
import { adminApi } from "@/lib/api/endpoints";
import { invalidate } from "@/lib/api/query";
import type { ApiEnquiry, ApiEnquiryStatus, ApiEnquiryType } from "@/lib/api/types";
import { formatDateTime } from "@/lib/utils";

const typeLabel: Record<ApiEnquiryType, string> = {
  GENERAL: "General",
  ENROLLMENT: "Enrollment",
  TASK_SUBMISSION: "Task Submission",
  PAYMENT: "Payment",
  CERTIFICATE: "Certificate",
  TECHNICAL: "Technical",
  OTHER: "Other",
};
const statusMeta: Record<ApiEnquiryStatus, { label: string; tone: "blue" | "amber" | "green" | "slate" }> = {
  NEW: { label: "New", tone: "blue" },
  IN_PROGRESS: { label: "In Progress", tone: "amber" },
  RESOLVED: { label: "Resolved", tone: "green" },
  CLOSED: { label: "Closed", tone: "slate" },
};
const StatusPill = ({ s }: { s: ApiEnquiryStatus }) => <Badge tone={statusMeta[s].tone}>{statusMeta[s].label}</Badge>;

export function AdminEnquiriesView() {
  const toast = useToast();
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("all");
  const [type, setType] = useState("all");
  const [view, setView] = useState<ApiEnquiry | null>(null);
  const [draft, setDraft] = useState<{ status: ApiEnquiryStatus; note: string }>({ status: "NEW", note: "" });
  const [saving, setSaving] = useState(false);
  const search = useDebounced(q.trim());

  const table = useServerTable("enquiries", adminApi.enquiries, {
    search: search || undefined,
    status: status === "all" ? undefined : status,
    type: type === "all" ? undefined : type,
  }, { sortKey: "createdAt", dir: "desc" });

  const open = (e: ApiEnquiry) => {
    setView(e);
    setDraft({ status: e.status, note: e.adminNote ?? "" });
  };

  const save = async () => {
    if (!view) return;
    setSaving(true);
    try {
      const updated = await adminApi.updateEnquiry(view.id, { status: draft.status, adminNote: draft.note.trim() || null });
      setView(updated);
      invalidate("admin:enquiries");
      toast("Enquiry updated.");
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setSaving(false);
    }
  };

  const columns: Column<ApiEnquiry>[] = [
    { key: "name", header: "From", render: (e) => <PersonCell name={e.name} sub={e.email} /> },
    { key: "subject", header: "Subject", render: (e) => <span className="line-clamp-2 max-w-xs text-slate-700">{e.subject}</span> },
    { key: "type", header: "Type", render: (e) => <span className="whitespace-nowrap text-slate-600">{typeLabel[e.type]}</span> },
    { key: "createdAt", header: "Received", sortKey: "createdAt", render: (e) => <span className="whitespace-nowrap text-xs">{formatDateTime(e.createdAt)}</span> },
    { key: "status", header: "Status", sortKey: "status", render: (e) => <StatusPill s={e.status} /> },
    { key: "actions", header: "Actions", render: (e) => <Button size="sm" variant="outline" onClick={() => open(e)}>View</Button> },
  ];

  return (
    <div>
      <PageHeader title="Enquiries" description="Messages submitted through the public Contact Us form." />
      <TableCard>
        <FilterBar active={!!q || status !== "all" || type !== "all"} onReset={() => { setQ(""); setStatus("all"); setType("all"); }}>
          <SearchInput value={q} onChange={setQ} placeholder="Search name, email or subject" />
          <FilterSelect label="Filter by status" value={status} onChange={setStatus} options={[{ value: "all", label: "All statuses" }, ...Object.entries(statusMeta).map(([v, m]) => ({ value: v, label: m.label }))]} />
          <FilterSelect label="Filter by type" value={type} onChange={setType} options={[{ value: "all", label: "All types" }, ...Object.entries(typeLabel).map(([v, l]) => ({ value: v, label: l }))]} />
        </FilterBar>
        {table.loading ? <LoadingState label="Loading enquiries" /> : table.error ? <EmptyState icon={<MessageSquare className="h-5 w-5" />} title="Could not load enquiries" description={errorMessage(table.error)} /> : (
          <DataTable caption="Enquiries" columns={columns} rows={table.items} rowKey={(e) => e.id} sort={table.sort} empty={<EmptyState icon={<MessageSquare className="h-5 w-5" />} title="No enquiries found" />} />
        )}
        <Pagination {...table.pg} />
      </TableCard>

      <SideDrawer open={!!view} onClose={() => setView(null)} title="Enquiry details" footer={view && <Button loading={saving} onClick={() => void save()}>Save changes</Button>}>
        {view && (
          <>
            <DrawerSection title="Sender">
              <dl className="divide-y divide-slate-100">
                <InfoRow label="Name" value={view.name} />
                <InfoRow label="Email" value={<a href={`mailto:${view.email}?subject=${encodeURIComponent(`Re: ${view.subject}`)}`} className="inline-flex items-center gap-1 text-blue-600 hover:underline"><Mail className="h-3.5 w-3.5" aria-hidden />{view.email}</a>} />
                <InfoRow label="Type" value={typeLabel[view.type]} />
                <InfoRow label="Received" value={formatDateTime(view.createdAt)} />
                <InfoRow label="Status" value={<StatusPill s={view.status} />} />
                {view.resolvedAt && <InfoRow label="Resolved" value={formatDateTime(view.resolvedAt)} />}
              </dl>
            </DrawerSection>
            <DrawerSection title="Message">
              <p className="font-semibold text-slate-900">{view.subject}</p>
              <p className="mt-2 whitespace-pre-wrap text-sm leading-relaxed text-slate-700">{view.message}</p>
            </DrawerSection>
            <DrawerSection title="Manage">
              <div className="space-y-4">
                <Field label="Status">
                  {(id) => <Select id={id} value={draft.status} onChange={(e) => setDraft((d) => ({ ...d, status: e.target.value as ApiEnquiryStatus }))}>
                    {Object.entries(statusMeta).map(([v, m]) => <option key={v} value={v}>{m.label}</option>)}
                  </Select>}
                </Field>
                <Field label="Internal note" hint="Visible to admins only.">
                  {(id, d) => <Textarea id={id} aria-describedby={d} rows={4} maxLength={1000} value={draft.note} onChange={(e) => setDraft((d) => ({ ...d, note: e.target.value }))} />}
                </Field>
              </div>
            </DrawerSection>
          </>
        )}
      </SideDrawer>
    </div>
  );
}
