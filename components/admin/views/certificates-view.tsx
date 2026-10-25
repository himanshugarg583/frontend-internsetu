"use client";

import { useMemo, useState } from "react";
import { Award, Ban, Download, Eye, GraduationCap, Stamp } from "lucide-react";
import { Button, Card, CardTitle, DemoBanner, InfoRow } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog, DataTable, DrawerSection, EmptyState, FilterBar, FilterSelect, PageHeader, Pagination, PersonCell, SearchInput, SideDrawer, StatusBadge, TableCard, type Column } from "@/components/admin/admin-ui";
import { CERTIFICATE_TASK_THRESHOLD } from "@/data";
import { useAdminData, usePagination, withQuery, type QueryProps } from "@/hooks/use-admin";
import { downloadCertificate } from "@/lib/documents";
import { useDemoStore } from "@/store/demo-store";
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
    <svg viewBox="0 0 11 11" className="h-20 w-20" role="img" aria-label="Demo QR pattern (not scannable)">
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
      <p className="mt-1 text-xs font-semibold uppercase tracking-[0.2em] text-blue-700">InternSetu</p>
      <p className="mt-3 text-lg font-bold text-slate-900">Certificate of Internship Completion</p>
      <p className="mt-3 text-xs text-slate-500">This is to certify that</p>
      <p className="mt-1 font-serif text-2xl font-semibold text-slate-900">{cert.holderName}</p>
      <p className="mt-2 text-sm text-slate-600">has completed the <strong>{cert.domainName}</strong> internship from {formatDate(cert.startDate)} to {formatDate(cert.endDate)}.</p>
      <div className="mt-4 flex items-end justify-between text-left text-[11px] text-slate-500">
        <div><p>Certificate ID</p><p className="font-mono text-slate-800">{cert.verificationId}</p><p className="mt-1">Intern ID</p><p className="font-mono text-slate-800">{cert.internId}</p></div>
        <MockQr value={cert.verificationId} />
      </div>
      <p className="mt-3 text-[10px] font-medium uppercase text-amber-700">Sample / demo certificate — not valid for official use</p>
    </div>
  );
}

function CertificatesView({ initialQuery }: QueryProps) {
  const d = useAdminData();
  const issue = useDemoStore((s) => s.issueCertificate);
  const revoke = useDemoStore((s) => s.revokeCertificate);
  const toast = useToast();
  const [q, setQ] = useState(initialQuery);
  const [status, setStatus] = useState("all");
  const [domain, setDomain] = useState("all");
  const [viewId, setViewId] = useState<string | null>(null);
  const [revokeId, setRevokeId] = useState<string | null>(null);
  const [issueId, setIssueId] = useState<string | null>(null);

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return d.certificates.filter((c) => {
      const e = d.enrollmentById.get(c.internshipId);
      return (!term || c.verificationId.toLowerCase().includes(term) || c.id.toLowerCase().includes(term) || c.holderName.toLowerCase().includes(term)) &&
        (status === "all" || c.status === status) &&
        (domain === "all" || e?.internship.domainId === domain);
    }).sort((a, b) => (b.issuedAt ?? "").localeCompare(a.issuedAt ?? ""));
  }, [d, q, status, domain]);
  const key = [q, status, domain].join("|");
  const pg = usePagination(rows, key);

  const candidates = d.enrollments.filter((e) => e.status === "completed" && (!e.certificate || e.certificate.status === "revoked"));
  const viewed = viewId ? d.certificates.find((c) => c.id === viewId) : undefined;
  const viewedEnrollment = viewed ? d.enrollmentById.get(viewed.internshipId) : undefined;
  const revoking = revokeId ? d.certificates.find((c) => c.id === revokeId) : undefined;
  const issuing = issueId ? d.enrollmentById.get(issueId) : undefined;
  const verifyUrl = (c: Certificate) => `${typeof window !== "undefined" ? window.location.origin : ""}/verify?id=${encodeURIComponent(c.verificationId)}`;
  const domainOptions = [...new Set(d.certificates.map((c) => d.enrollmentById.get(c.internshipId)?.internship.domainId).filter(Boolean) as string[])].map((id) => ({ value: id, label: d.domainById.get(id)?.name ?? id }));

  const columns: Column<Certificate>[] = [
    { key: "id", header: "Certificate ID", render: (c) => <span className="whitespace-nowrap font-mono text-xs">{c.verificationId}</span> },
    { key: "name", header: "Student", render: (c) => <PersonCell name={c.holderName} sub={c.internId} /> },
    { key: "domain", header: "Domain", render: (c) => c.domainName },
    { key: "date", header: "Issued", render: (c) => <span className="whitespace-nowrap">{formatDate(c.issuedAt)}</span> },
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
      <PageHeader title="Certificates" description="Sample certificates issued through the demo flow." />
      <DemoBanner className="mb-4">Verification shown here is a demo. Certificates are not cryptographically signed or publicly registered.</DemoBanner>

      <Card className="mb-4">
        <CardTitle>Completed internships without an active certificate</CardTitle>
        {candidates.length === 0 ? <p className="text-sm text-slate-500">Every completed internship has a certificate.</p> : (
          <ul className="divide-y divide-slate-100">
            {candidates.map((e) => {
              const ready = Boolean(e.eligibility?.eligible && e.paid);
              return (
                <li key={e.internship.id} className="flex flex-col gap-2 py-2.5 sm:flex-row sm:items-center sm:justify-between">
                  <PersonCell name={e.user?.fullName ?? "Unknown"} sub={`${e.internship.internId} · ${e.domain?.name}`} />
                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <span className={e.eligibility?.tasksMet ? "text-emerald-700" : "text-slate-500"}>{e.eligibility?.tasksMet ? "✅" : "⬜"} Tasks {e.progress.approved}/{e.eligibility?.requiredApproved}</span>
                    <span className={e.paid ? "text-emerald-700" : "text-slate-500"}>{e.paid ? "✅" : "⬜"} Fee paid</span>
                    <Button size="sm" variant={ready ? "primary" : "outline"} disabled={!ready} onClick={() => setIssueId(e.internship.id)} title={ready ? undefined : "Eligibility conditions not met"}>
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
          <FilterSelect label="Filter by status" value={status} onChange={setStatus} options={[{ value: "all", label: "All statuses" }, { value: "issued", label: "Issued" }, { value: "processing", label: "Processing" }, { value: "revoked", label: "Revoked" }]} />
          <FilterSelect label="Filter by domain" value={domain} onChange={setDomain} options={[{ value: "all", label: "All domains" }, ...domainOptions]} />
        </FilterBar>
        <DataTable caption="Certificates" columns={columns} rows={pg.rows} rowKey={(c) => c.id} empty={<EmptyState icon={<Award className="h-5 w-5" />} title="No certificates match your filters" />} />
        <Pagination {...pg} />
      </TableCard>

      <SideDrawer open={!!viewed} onClose={() => setViewId(null)} title="Certificate preview" footer={viewed && viewed.status === "issued" ? <Button variant="outline" onClick={() => { downloadCertificate(viewed, verifyUrl(viewed)); toast("Sample certificate generated locally.", "info"); }}><Download className="h-4 w-4" aria-hidden /> Download sample</Button> : undefined}>
        {viewed && (
          <>
            <CertificatePreview cert={viewed} />
            <DrawerSection title="Details">
              <dl className="mt-4 divide-y divide-slate-100">
                <InfoRow label="Status" value={<StatusBadge status={viewed.status} />} />
                <InfoRow label="Issued" value={formatDate(viewed.issuedAt)} />
                <InfoRow label="Demo verification link" value={<span className="break-all font-mono text-xs">/verify?id={viewed.verificationId}</span>} />
              </dl>
              {viewed.revokeReason && <p className="mt-2 rounded-lg bg-red-50 p-2 text-xs text-red-700">Revoked {formatDate(viewed.revokedAt)}: {viewed.revokeReason}</p>}
            </DrawerSection>
            {viewedEnrollment?.eligibility && (
              <DrawerSection title="Eligibility (demo rules)">
                <ul className="space-y-1 text-sm">
                  <li>{viewedEnrollment.eligibility.tasksMet ? "✅" : "⬜"} ≥{Math.round(CERTIFICATE_TASK_THRESHOLD * 100)}% tasks approved ({viewedEnrollment.progress.approved}/{viewedEnrollment.progress.total})</li>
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
        title="Issue sample certificate?"
        tone="success"
        confirmLabel="Issue certificate"
        message={<>Issue a demo certificate to <strong>{issuing?.user?.fullName}</strong> for {issuing?.domain?.name}? All eligibility conditions are met.</>}
        onConfirm={() => {
          if (!issuing) return;
          const res = issue(issuing.internship.id);
          toast(res.ok ? "Sample certificate issued (demo)." : res.error, res.ok ? "success" : "error");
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
        message={<>Revoke <strong>{revoking?.verificationId}</strong> issued to {revoking?.holderName}? The demo verification page will show it as revoked.</>}
        onConfirm={(reason) => {
          if (!revoking) return;
          const res = revoke(revoking.id, reason);
          toast(res.ok ? "Certificate revoked (demo)." : res.error, res.ok ? "success" : "error");
          setRevokeId(null);
        }}
      />
    </div>
  );
}

export const AdminCertificatesView = withQuery(CertificatesView);
