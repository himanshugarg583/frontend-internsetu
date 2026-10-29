"use client";

import { useMemo, useState } from "react";
import { Award, Ban, Download, Eye, GraduationCap, Stamp } from "lucide-react";
import { Button, Card, CardTitle, InfoRow } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog, DataTable, DrawerSection, EmptyState, FilterBar, FilterSelect, LoadingState, PageHeader, Pagination, PersonCell, SearchInput, SideDrawer, StatusBadge, TableCard, type Column } from "@/components/admin/admin-ui";
import { useAdminDomains, useDebounced, useServerTable, withQuery, type QueryProps } from "@/hooks/use-admin";
import { useEnrollmentRow } from "@/hooks/use-admin-enrollment";
import { useConfig } from "@/hooks/use-internship";
import { errorMessage } from "@/lib/api/client";
import { adminApi, fileApi } from "@/lib/api/endpoints";
import { certificateStatusToApi, mapCertificate } from "@/lib/api/mappers";
import { invalidate, useQuery } from "@/lib/api/query";
import { formatDate } from "@/lib/utils";
import type { Certificate } from "@/types";

/** Decorative, deterministic QR-style pattern. It is NOT a scannable QR code. */
function MockQr({ value }: { value: string }) {
  let h = 0;
  for (const ch of value) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  const cells: boolean[] = [];
  for (let i = 0; i < 121; i++) { h = (h * 1103515245 + 12345) >>> 0; cells.push((h >>> 16) % 2 === 0); }
  const finder = (x: number, y: number) => (x < 3 && y < 3) || (x > 7 && y < 3) || (x < 3 && y > 7);
  return (
    <svg viewBox="0 0 11 11" className="h-20 w-20" role="img" aria-label="QR pattern preview (scan the QR on the PDF)">
      <rect width="11" height="11" fill="white" />
      {cells.map((on, i) => { const x = i % 11; const y = Math.floor(i / 11); return (finder(x, y) || on) ? <rect key={i} x={x} y={y} width="1" height="1" fill="#0f172a" /> : null; })}
    </svg>
  );
}

function CertificatePreview({ cert }: { cert: Certificate }) {
  return (
    <div className="relative overflow-hidden rounded-xl border-4 border-double border-blue-200 bg-gradient-to-br from-white to-blue-50 p-6 text-center">
      {cert.status === "revoked" && <span className="absolute right-4 top-4 rotate-12 rounded border-2 border-red-500 px-2 py-0.5 text-xs font-bold uppercase text-red-600">Revoked</span>}
      <GraduationCap className="mx-auto h-8 w-8 text-blue-600" aria-hidden />
      <p className="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">Infovance Technology</p>
      <p className="mt-3 text-lg font-bold text-slate-900">Certificate of Internship Completion</p>
      <p className="mt-3 text-xs text-slate-500">This is to certify that</p>
      <p className="mt-1 font-serif text-2xl font-semibold text-slate-900">{cert.holderName}</p>
      <p className="mt-2 text-sm text-slate-600">has completed the <strong>{cert.domainName}</strong> internship from {formatDate(cert.startDate)} to {formatDate(cert.endDate)}.</p>
      <div className="mt-4 flex items-end justify-between text-left text-[11px] text-slate-500">
        <div><p>Certificate ID</p><p className="font-mono text-slate-800">{cert.verificationId}</p><p className="mt-1">Intern ID</p><p className="font-mono text-slate-800">{cert.internId}</p></div>
        <MockQr value={cert.verificationId} />
      </div>
    </div>
  );
}

interface Candidate {
  id: string;
  internId: string;
  name: string;
  domainName: string;
  approved: number;
  required: number;
  tasksMet: boolean;
  paid: boolean;
}

function CertificatesView({ initialQuery }: QueryProps) {
  const { domains } = useAdminDomains();
  const config = useConfig();
  const toast = useToast();
  const [q, setQ] = useState(initialQuery);
  const [status, setStatus] = useState("all");
  const [domain, setDomain] = useState("all");
  const [viewId, setViewId] = useState<string | null>(null);
  const [revokeId, setRevokeId] = useState<string | null>(null);
  const [issueId, setIssueId] = useState<string | null>(null);
  const [downloading, setDownloading] = useState(false);
  const search = useDebounced(q.trim());

  const table = useServerTable("certificates", adminApi.certificates, {
    search: search || undefined,
    status: status === "issued" || status === "revoked" ? certificateStatusToApi[status] : undefined,
    domainId: domain === "all" ? undefined : domain,
  }, { sortKey: "date", dir: "desc", sortMap: { date: "createdAt", id: "verificationId" } });
  const rows = useMemo(() => (status === "processing" ? [] : table.items.map((c) => mapCertificate(c))), [table.items, status]);
  const { pg } = table;
  const key = [q, status, domain].join("|");

  // "Completed" = end date passed; the API keeps such enrollments ACTIVE until certified.
  const ended = useQuery("admin:internships:cert-candidates", () => adminApi.internships({ status: "ACTIVE", to: undefined, limit: 100, sortBy: "endDate", sortOrder: "asc" }));
  const minProgress = config.data?.certificateMinProgress ?? 50;
  const today = new Date().toISOString().slice(0, 10);
  const candidates: Candidate[] = (ended.data?.items ?? [])
    .filter((e) => e.endDate.slice(0, 10) < today && !(e.certificates?.length))
    .map((e) => {
      const total = e.progress?.totalTasks ?? 0;
      const approved = e.progress?.approvedTasks ?? 0;
      return { id: e.id, internId: e.internId, name: e.user.name, domainName: e.domain.name, approved, required: Math.ceil((total * minProgress) / 100), tasksMet: total > 0 && (e.progress?.percent ?? 0) >= minProgress, paid: Boolean(e.payments?.length) };
    });
  const detail = useQuery(viewId ? `admin:certificate:${viewId}` : null, () => adminApi.certificate(viewId!));
  const viewed = detail.data ? mapCertificate(detail.data) : undefined;
  const viewedEnrollment = useEnrollmentRow(detail.data?.enrollmentId).data;
  const revoking = revokeId ? (rows.find((c) => c.id === revokeId) ?? (viewed?.id === revokeId ? viewed : undefined)) : undefined;
  const issuing = issueId ? candidates.find((c) => c.id === issueId) : undefined;
  const domainOptions = domains.map((x) => ({ value: x.id, label: x.name })).sort((a, b) => a.label.localeCompare(b.label));

  const columns: Column<Certificate>[] = [
    { key: "id", header: "Certificate ID", sortKey: "id", render: (c) => <span className="whitespace-nowrap font-mono text-xs">{c.verificationId}</span> },
    { key: "name", header: "Student", render: (c) => <PersonCell name={c.holderName} sub={c.internId} /> },
    { key: "domain", header: "Domain", render: (c) => c.domainName },
    { key: "date", header: "Issued", sortKey: "date", render: (c) => <span className="whitespace-nowrap">{formatDate(c.issuedAt)}</span> },
    { key: "status", header: "Status", render: (c) => <StatusBadge status={c.status} /> },
    {
      key: "actions", header: "Actions", render: (c) => (
        <div className="flex gap-1">
          <Button size="sm" variant="ghost" onClick={() => setViewId(c.id)} aria-label={`Preview ${c.verificationId}`}><Eye className="h-4 w-4" /></Button>
          {c.status === "issued" && <Button size="sm" variant="ghost" onClick={() => setRevokeId(c.id)} aria-label={`Revoke ${c.verificationId}`}><Ban className="h-4 w-4 text-red-600" /></Button>}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Certificates" description="Certificates issued after verified certificate-fee payments." />

      <Card className="mb-4">
        <CardTitle>Completed internships without an active certificate</CardTitle>
        {ended.loading ? <LoadingState label="Loading internships" /> : candidates.length === 0 ? <p className="text-sm text-slate-500">Every completed internship has a certificate.</p> : (
          <ul className="divide-y divide-slate-100">
            {candidates.map((e) => {
              const ready = e.tasksMet && e.paid;
              return (
                <li key={e.id} className="flex flex-col gap-2 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <PersonCell name={e.name} sub={`${e.internId} · ${e.domainName}`} />
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className={e.tasksMet ? "text-emerald-700" : "text-slate-500"}>{e.tasksMet ? "✅" : "⬜"} Tasks {e.approved}/{e.required}</span>
                    <span className={e.paid ? "text-emerald-700" : "text-slate-500"}>{e.paid ? "✅" : "⬜"} Fee paid</span>
                    <Button size="sm" variant={ready ? "primary" : "outline"} disabled={!ready} onClick={() => setIssueId(e.id)} title={ready ? undefined : "Eligibility conditions not met"}>
                      <Stamp className="h-3.5 w-3.5" aria-hidden /> Issue
                    </Button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </Card>

      <TableCard>
        <FilterBar active={key !== "|all|all"} onReset={() => { setQ(""); setStatus("all"); setDomain("all"); }}>
          <SearchInput value={q} onChange={setQ} placeholder="Search certificate ID or student" />
          <FilterSelect label="Filter by status" value={status} onChange={setStatus} options={[{ value: "all", label: "All statuses" }, { value: "issued", label: "Issued" }, { value: "revoked", label: "Revoked" }]} />
          <FilterSelect label="Filter by domain" value={domain} onChange={setDomain} options={[{ value: "all", label: "All domains" }, ...domainOptions]} />
        </FilterBar>
        {table.loading ? <LoadingState label="Loading certificates" /> : table.error ? <EmptyState icon={<Award className="h-5 w-5" />} title="Could not load certificates" description={errorMessage(table.error)} /> : <DataTable caption="Certificates" columns={columns} rows={rows} rowKey={(c) => c.id} sort={table.sort} empty={<EmptyState icon={<Award className="h-5 w-5" />} title="No certificates match your filters" />} />}
        <Pagination {...pg} />
      </TableCard>

      <SideDrawer open={!!viewId} onClose={() => setViewId(null)} title="Certificate preview" footer={viewed ? <Button variant="outline" loading={downloading} onClick={async () => { setDownloading(true); try { await fileApi.certificate(viewed.id, viewed.verificationId); toast("Certificate downloaded."); } catch (e) { toast(errorMessage(e), "error"); } finally { setDownloading(false); } }}><Download className="h-4 w-4" aria-hidden /> Download PDF</Button> : undefined}>
        {viewId && detail.loading && <LoadingState label="Loading certificate" />}
        {viewed && (
          <>
            <CertificatePreview cert={viewed} />
            <DrawerSection title="Details">
              <dl className="mt-4 divide-y divide-slate-100">
                <InfoRow label="Status" value={<StatusBadge status={viewed.status} />} />
                <InfoRow label="Issued" value={formatDate(viewed.issuedAt)} />
                <InfoRow label="Verification link" value={<span className="break-all font-mono text-xs">/verify/{viewed.verificationId}</span>} />
              </dl>
              {viewed.revokeReason && <p className="mt-2 rounded-lg bg-red-50 p-2 text-xs text-red-700">Revoked {formatDate(viewed.revokedAt)}: {viewed.revokeReason}</p>}
            </DrawerSection>
            {viewedEnrollment?.eligibility && (
              <DrawerSection title="Eligibility">
                <ul className="space-y-1 text-sm">
                  <li>{viewedEnrollment.eligibility.tasksMet ? "✅" : "⬜"} ≥{viewedEnrollment.eligibility.requiredPercent}% tasks approved ({viewedEnrollment.progress.approved}/{viewedEnrollment.progress.total})</li>
                  <li>{viewedEnrollment.eligibility.endMet ? "✅" : "⬜"} End date reached ({formatDate(viewedEnrollment.internship.endDate)})</li>
                  <li>{viewedEnrollment.paid ? "✅" : "⬜"} Certificate fee paid</li>
                </ul>
              </DrawerSection>
            )}
          </>
        )}
      </SideDrawer>

      <ConfirmDialog
        open={!!issuing}
        onClose={() => setIssueId(null)}
        title="Issue certificate?"
        tone="success"
        confirmLabel="Issue certificate"
        message={<>Issue a certificate to <strong>{issuing?.name}</strong> for {issuing?.domainName}? All eligibility conditions are met.</>}
        onConfirm={async () => {
          if (!issuing) return;
          try {
            const r = await adminApi.issueCertificate(issuing.id);
            invalidate("admin:");
            toast(r.alreadyIssued ? "Certificate was already issued." : "Certificate issued.");
          } catch (e) {
            toast(errorMessage(e), "error");
          }
          setIssueId(null);
        }}
      />
      <ConfirmDialog
        open={!!revoking}
        onClose={() => setRevokeId(null)}
        title="Revoke certificate?"
        tone="danger"
        confirmLabel="Revoke"
        requireReason
        reasonLabel="Revocation reason"
        message={<>Revoke <strong>{revoking?.verificationId}</strong> issued to {revoking?.holderName}? The public verification page will show it as revoked.</>}
        onConfirm={async (reason) => {
          if (!revoking) return;
          try {
            await adminApi.revoke(revoking.id, reason);
            invalidate("admin:");
            toast("Certificate revoked.");
          } catch (e) {
            toast(errorMessage(e), "error");
          }
          setRevokeId(null);
        }}
      />
    </div>
  );
}

export const AdminCertificatesView = withQuery(CertificatesView);
