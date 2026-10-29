"use client";

import { useMemo, useState } from "react";
import { Award, BarChart3, CheckCircle2, Download, IndianRupee, Users } from "lucide-react";
import { Button, Card } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { DateFilter, EmptyState, FilterBar, FilterSelect, LoadingState, PageHeader, StatCard, statusLabel } from "@/components/admin/admin-ui";
import { BarChart, ChartCard, DonutChart, HBarList, LineChart } from "@/components/admin/charts";
import { useAdminDomains } from "@/hooks/use-admin";
import { errorMessage } from "@/lib/api/client";
import { adminApi } from "@/lib/api/endpoints";
import { accountStatusFromApi, certificateStatusFromApi, mapPayment, num, paymentStatusFromApi, submissionStatusFromApi } from "@/lib/api/mappers";
import { useQuery } from "@/lib/api/query";
import type { Paged } from "@/lib/api/types";
import { adminInternshipStatus, downloadFile, monthKey, monthLabel, monthsBetween, toCsv } from "@/lib/admin-selectors";
import { formatCurrency } from "@/lib/utils";

const reportSections = [
  { id: "registrations", label: "Student registrations" },
  { id: "enrollments", label: "Domain-wise enrollments" },
  { id: "internships", label: "Internship status distribution" },
  { id: "tasks", label: "Task completion & approval rates" },
  { id: "revenue", label: "Monthly revenue" },
  { id: "payments", label: "Payment success/failure distribution" },
  { id: "certificates", label: "Certificates issued" },
] as const;
type ReportSectionId = (typeof reportSections)[number]["id"];

const inr = (v: number) => (v >= 1000 ? `â‚¹${(v / 1000).toFixed(1)}k` : `â‚¹${Math.round(v)}`);
const defaultRange = () => {
  const now = new Date();
  const from = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - 7, 1)).toISOString().slice(0, 10);
  return { from, to: now.toISOString().slice(0, 10) };
};
const apiEnrollmentLabel: Record<string, string> = { ACTIVE: "active", COMPLETED: "completed", CANCELLED: "cancelled" };

/** Fetches every page of a list endpoint (max 100 per page) for CSV export. */
async function fetchAll<T>(fetcher: (q: Record<string, string | number | boolean | undefined>) => Promise<Paged<T>>, q: Record<string, string | number | boolean | undefined>): Promise<T[]> {
  const out: T[] = [];
  for (let page = 1; page <= 50; page++) {
    const r = await fetcher({ ...q, page, limit: 100 });
    out.push(...r.items);
    if (page >= r.meta.pages) break;
  }
  return out;
}

export function AdminReportsView() {
  const { domains } = useAdminDomains();
  const toast = useToast();
  const [initial] = useState(defaultRange);
  const [from, setFrom] = useState<string>(initial.from);
  const [to, setTo] = useState<string>(initial.to);
  const [domain, setDomain] = useState("all");
  const [exportSection, setExportSection] = useState<ReportSectionId>("enrollments");
  const [exporting, setExporting] = useState(false);
  const invalidRange = Boolean(from && to && from > to);
  const range = { from: from || undefined, to: to || undefined, groupBy: "month" };
  const rk = `${from}:${to}`;
  const domainId = domain === "all" ? undefined : domain;

  const overview = useQuery(invalidRange ? null : `admin:reports:overview:${rk}`, () => adminApi.reportsOverview(range));
  const regs = useQuery(invalidRange ? null : `admin:reports:registrations:${rk}`, () => adminApi.registrationReport(range));
  const pays = useQuery(invalidRange ? null : `admin:reports:payments:${rk}`, () => adminApi.paymentReport(range));
  const tasks = useQuery(invalidRange ? null : `admin:reports:task-completion:${rk}:${domain}`, () => adminApi.taskCompletionReport({ from: range.from, to: range.to, domainId }));

  const r = useMemo(() => {
    const o = overview.data;
    const months = monthsBetween(from || initial.from, to || initial.to);
    const regBy: Record<string, number> = {};
    regs.data?.registrations.forEach((x) => { regBy[monthKey(x.period)] = x.count; });
    const revBy: Record<string, number> = {};
    pays.data?.rows.filter((x) => x.status === "PAID").forEach((x) => { revBy[monthKey(x.period)] = (revBy[monthKey(x.period)] ?? 0) + num(x.totalAmount); });
    const certBy: Record<string, number> = {};
    o?.certificates.rows.forEach((x) => { certBy[monthKey(x.period)] = (certBy[monthKey(x.period)] ?? 0) + x.valid; });
    const domainRows = (o?.domainEnrollments.rows ?? []).filter((x) => !domainId || x.domainId === domainId);
    const statusCounts = { ACTIVE: 0, COMPLETED: 0, CANCELLED: 0 } as Record<string, number>;
    domainRows.forEach((x) => Object.entries(x.byStatus).forEach(([k, v]) => { statusCounts[k] += v; }));
    const t = tasks.data;
    const studentCount = (regs.data?.registrations ?? []).reduce((a, x) => a + x.count, 0);
    return {
      studentCount,
      enrollmentCount: domainRows.reduce((a, x) => a + x.total, 0),
      subCount: t?.submissions.total ?? 0,
      payCount: o?.paymentStatus.total ?? 0,
      certCount: o?.certificates.total ?? 0,
      registrations: months.map((m) => ({ label: monthLabel(m), value: regBy[m] ?? 0 })),
      byDomain: domainRows.filter((x) => x.total > 0).map((x) => ({ label: x.domain, value: x.total })).slice(0, 8),
      internshipStatus: Object.entries(statusCounts).filter(([, v]) => v > 0).map(([k, v]) => ({ label: statusLabel(apiEnrollmentLabel[k]), value: v })).sort((a, b) => b.value - a.value),
      revenue: months.map((m) => ({ label: monthLabel(m), value: revBy[m] ?? 0 })),
      paymentStatus: (o?.paymentStatus.rows ?? []).filter((x) => x.count > 0).map((x) => ({ label: statusLabel(paymentStatusFromApi[x.status]), value: x.count })).sort((a, b) => b.value - a.value),
      certificates: months.map((m) => ({ label: monthLabel(m), value: certBy[m] ?? 0 })),
      approvalRate: Math.round(t?.approvalRate ?? 0),
      completionRate: t?.completionRate === null || t?.completionRate === undefined ? Math.round(t?.reviewedRate ?? 0) : Math.round(t.completionRate),
      submissionStatus: t ? (["PENDING", "APPROVED", "REJECTED"] as const).filter((k) => t.submissions[k] > 0).map((k) => ({ label: statusLabel(submissionStatusFromApi[k]), value: t.submissions[k] })).sort((a, b) => b.value - a.value) : [],
      revenueTotal: num(pays.data?.paidSummary.totalAmount),
      issued: (o?.certificates.rows ?? []).reduce((a, x) => a + x.valid, 0),
    };
  }, [overview.data, regs.data, pays.data, tasks.data, from, to, initial, domainId]);

  const loading = overview.loading || regs.loading || pays.loading || tasks.loading;
  const loadError = overview.error ?? regs.error ?? pays.error ?? tasks.error;
  const isEmpty = !r.studentCount && !r.enrollmentCount && !r.subCount && !r.payCount && !r.certCount;

  const exportCsv = async () => {
    const q = { from: from || undefined, to: to || undefined, domainId };
    setExporting(true);
    try {
      let rows: Record<string, string | number>[] = [];
      switch (exportSection) {
        case "registrations": {
          const users = await fetchAll(adminApi.users, { domainId });
          rows = users
            .filter((u) => (!from || u.createdAt.slice(0, 10) >= from) && (!to || u.createdAt.slice(0, 10) <= to))
            .map((u) => ({ Name: u.name, Email: u.email, College: u.college ?? "", Course: u.course ?? "", "Account status": statusLabel(accountStatusFromApi(u.status, u.emailVerifiedAt)), Registered: u.createdAt.slice(0, 10) }));
          break;
        }
        case "enrollments":
        case "internships": {
          const list = await fetchAll(adminApi.internships, q);
          rows = list.map((e) => ({ "Intern ID": e.internId, Student: e.user.name, Domain: e.domain.name, Start: e.startDate.slice(0, 10), End: e.endDate.slice(0, 10), Status: statusLabel(adminInternshipStatus(e.status, e.startDate)), "Approved tasks": e.progress?.approvedTasks ?? 0, "Total tasks": e.progress?.totalTasks ?? 0 }));
          break;
        }
        case "tasks": {
          const subs = await fetchAll(adminApi.submissions, q);
          rows = subs.map((s) => ({ "Submission ID": s.id, Student: s.enrollment?.user.name ?? "", Task: s.task?.title ?? "", Status: statusLabel(submissionStatusFromApi[s.status]), Submitted: s.submittedAt.slice(0, 10), Attempt: s.attempt }));
          break;
        }
        case "revenue":
        case "payments": {
          const list = await fetchAll(adminApi.payments, { from: q.from, to: q.to });
          rows = list
            .filter((p) => !domainId || p.enrollment?.domainId === domainId)
            .map((p) => { const m = mapPayment(p); return { "Payment ID": m.id, "Transaction ref": m.transactionId, Student: p.user?.name ?? "", Amount: m.amount, Currency: m.currency, Status: statusLabel(m.status), Date: m.createdAt.slice(0, 10) }; });
          break;
        }
        case "certificates": {
          const list = await fetchAll(adminApi.certificates, { domainId });
          rows = list
            .filter((c) => { const d = (c.createdAt ?? c.issueDate).slice(0, 10); return (!from || d >= from) && (!to || d <= to); })
            .map((c) => ({ "Certificate ID": c.verificationId, Student: c.user?.name ?? "", "Intern ID": c.enrollment?.internId ?? "", Domain: c.enrollment?.domain?.name ?? "", Status: statusLabel(certificateStatusFromApi[c.status]), Issued: c.issueDate.slice(0, 10) }));
          break;
        }
      }
      if (!rows.length) { toast("No records to export for the current filters.", "error"); return; }
      downloadFile(`infovance-${exportSection}-${from || "all"}-to-${to || "all"}.csv`, toCsv(rows));
      toast(`Exported ${rows.length} record(s) to CSV.`);
    } catch (e) {
      toast(errorMessage(e), "error");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Reports" description="Analytics from live platform data. Export the filtered records as CSV." />
      <Card className="p-4">
        <FilterBar active={from !== initial.from || to !== initial.to || domain !== "all"} onReset={() => { setFrom(initial.from); setTo(initial.to); setDomain("all"); }}>
          <DateFilter label="From" value={from} onChange={setFrom} />
          <DateFilter label="to" value={to} onChange={setTo} />
          <FilterSelect label="Filter by domain" value={domain} onChange={setDomain} options={[{ value: "all", label: "All domains" }, ...domains.map((x) => ({ value: x.id, label: x.name })).sort((a, b) => a.label.localeCompare(b.label))]} />
          <div className="flex items-center gap-2 sm:ml-auto">
            <FilterSelect label="Report to export" value={exportSection} onChange={(v) => setExportSection(v as ReportSectionId)} options={reportSections.map((s) => ({ value: s.id, label: s.label }))} />
            <Button onClick={() => void exportCsv()} loading={exporting}><Download className="h-4 w-4" aria-hidden /> Export CSV</Button>
          </div>
        </FilterBar>
        {from && to && from > to && <p role="alert" className="text-sm text-red-600">The start date must be before the end date.</p>}
      </Card>

      {loading ? (
        <Card><LoadingState label="Loading reports" /></Card>
      ) : loadError ? (
        <Card><EmptyState icon={<BarChart3 className="h-5 w-5" />} title="Could not load reports" description={errorMessage(loadError)} /></Card>
      ) : isEmpty ? (
        <Card><EmptyState icon={<BarChart3 className="h-5 w-5" />} title="No records match these filters" description="Widen the date range or choose a different domain." /></Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="New registrations" value={r.studentCount} icon={<Users className="h-5 w-5" />} />
            <StatCard label="Revenue (successful)" value={formatCurrency(r.revenueTotal)} icon={<IndianRupee className="h-5 w-5" />} tone="purple" />
            <StatCard label="Approval rate" value={`${r.approvalRate}%`} icon={<CheckCircle2 className="h-5 w-5" />} tone="green" hint={`task completion ${r.completionRate}%`} />
            <StatCard label="Certificates issued" value={r.issued} icon={<Award className="h-5 w-5" />} tone="amber" />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <ChartCard title="Student registrations"><BarChart data={r.registrations} /></ChartCard>
            <ChartCard title="Domain-wise enrollments"><HBarList data={r.byDomain} /></ChartCard>
            <ChartCard title="Internship status distribution"><DonutChart data={r.internshipStatus} /></ChartCard>
            <ChartCard title={`Task review outcomes Â· ${r.approvalRate}% approval`}><DonutChart data={r.submissionStatus} /></ChartCard>
            <ChartCard title="Monthly revenue"><LineChart data={r.revenue} format={inr} /></ChartCard>
            <ChartCard title="Payment success / failure"><DonutChart data={r.paymentStatus} /></ChartCard>
            <ChartCard title="Certificates issued"><BarChart data={r.certificates} color="#f59e0b" /></ChartCard>
          </div>
        </>
      )}
    </div>
  );
}
