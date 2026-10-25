"use client";

import { useMemo, useState } from "react";
import { Award, BarChart3, CheckCircle2, Download, IndianRupee, Users } from "lucide-react";
import { Button, Card } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { DateFilter, EmptyState, FilterBar, FilterSelect, PageHeader, StatCard, statusLabel } from "@/components/admin/admin-ui";
import { BarChart, ChartCard, DonutChart, HBarList, LineChart } from "@/components/admin/charts";
import { REPORT_DEFAULT_RANGE, REPORT_MONTHS, reportSections, type ReportSectionId } from "@/data";
import { useAdminData } from "@/hooks/use-admin";
import { countBy, downloadFile, inDateRange, monthKey, monthLabel, revenueOf, toCsv } from "@/lib/admin-selectors";
import { formatCurrency } from "@/lib/utils";

const inr = (v: number) => (v >= 1000 ? `₹${(v / 1000).toFixed(1)}k` : `₹${Math.round(v)}`);
const toSeries = (rec: Record<string, number>, labeler: (k: string) => string = (k) => k) => Object.entries(rec).map(([k, value]) => ({ label: labeler(k), value })).sort((a, b) => b.value - a.value);

export function AdminReportsView() {
  const d = useAdminData();
  const toast = useToast();
  const [from, setFrom] = useState<string>(REPORT_DEFAULT_RANGE.from);
  const [to, setTo] = useState<string>(REPORT_DEFAULT_RANGE.to);
  const [domain, setDomain] = useState("all");
  const [exportSection, setExportSection] = useState<ReportSectionId>("enrollments");

  const r = useMemo(() => {
    const inDomain = (domainId?: string) => domain === "all" || domainId === domain;
    const students = d.students.filter((u) => inDateRange(u.joinedAt, from, to) && (domain === "all" || d.enrollmentByUser.get(u.id)?.internship.domainId === domain));
    const enrollments = d.enrollments.filter((e) => inDateRange(e.internship.enrolledAt, from, to) && inDomain(e.internship.domainId));
    const subs = d.submissions.filter((s) => inDateRange(s.submittedAt, from, to) && inDomain(d.enrollmentById.get(s.internshipId)?.internship.domainId));
    const payments = d.payments.filter((p) => inDateRange(p.createdAt, from, to) && inDomain((p.internshipId ? d.enrollmentById.get(p.internshipId) : d.enrollmentByUser.get(p.userId))?.internship.domainId));
    const certs = d.certificates.filter((c) => c.issuedAt && inDateRange(c.issuedAt, from, to) && inDomain(d.enrollmentById.get(c.internshipId)?.internship.domainId));
    const months = REPORT_MONTHS.filter((m) => (!from || m >= from.slice(0, 7)) && (!to || m <= to.slice(0, 7)));
    const regBy = countBy(students, (u) => monthKey(u.joinedAt));
    const revBy: Record<string, number> = {};
    payments.filter((p) => p.status === "success").forEach((p) => { revBy[monthKey(p.createdAt)] = (revBy[monthKey(p.createdAt)] ?? 0) + p.amount; });
    const certBy = countBy(certs.filter((c) => c.status === "issued"), (c) => monthKey(c.issuedAt!));
    const reviewed = subs.filter((s) => s.status === "approved" || s.status === "rejected");
    const approved = subs.filter((s) => s.status === "approved").length;
    const totalTasks = enrollments.reduce((s, e) => s + e.progress.total, 0);
    const approvedTasks = enrollments.reduce((s, e) => s + e.progress.approved, 0);
    return {
      students, enrollments, subs, payments, certs,
      registrations: months.map((m) => ({ label: monthLabel(m), value: regBy[m] ?? 0 })),
      byDomain: toSeries(countBy(enrollments, (e) => e.domain?.name ?? e.internship.domainId)).slice(0, 8),
      internshipStatus: toSeries(countBy(enrollments, (e) => e.status), statusLabel),
      revenue: months.map((m) => ({ label: monthLabel(m), value: revBy[m] ?? 0 })),
      paymentStatus: toSeries(countBy(payments, (p) => p.status), statusLabel),
      certificates: months.map((m) => ({ label: monthLabel(m), value: certBy[m] ?? 0 })),
      approvalRate: reviewed.length ? Math.round((approved / reviewed.length) * 100) : 0,
      completionRate: totalTasks ? Math.round((approvedTasks / totalTasks) * 100) : 0,
      submissionStatus: toSeries(countBy(subs, (s) => (s.status === "submitted" ? "pending_review" : s.status)), statusLabel),
      revenueTotal: revenueOf(payments),
      issued: certs.filter((c) => c.status === "issued").length,
    };
  }, [d, from, to, domain]);

  const isEmpty = !r.students.length && !r.enrollments.length && !r.subs.length && !r.payments.length && !r.certs.length;

  const exportCsv = () => {
    const name = (id: string) => d.userById.get(id)?.fullName ?? "";
    let rows: Record<string, string | number>[] = [];
    switch (exportSection) {
      case "registrations": rows = r.students.map((u) => ({ Name: u.fullName, Email: u.email, College: u.college, Course: u.course, "Account status": statusLabel(u.accountStatus), Registered: u.joinedAt.slice(0, 10) })); break;
      case "enrollments":
      case "internships": rows = r.enrollments.map((e) => ({ "Intern ID": e.internship.internId, Student: e.user?.fullName ?? "", Domain: e.domain?.name ?? "", Start: e.internship.startDate, End: e.internship.endDate, Status: statusLabel(e.status), "Approved tasks": e.progress.approved, "Total tasks": e.progress.total })); break;
      case "tasks": rows = r.subs.map((s) => ({ "Submission ID": s.id, Student: d.enrollmentById.get(s.internshipId)?.user?.fullName ?? "", Task: d.taskTitle(s.taskId), Status: statusLabel(s.status), Submitted: s.submittedAt.slice(0, 10), Attempt: s.attempt })); break;
      case "revenue":
      case "payments": rows = r.payments.map((p) => ({ "Payment ID": p.id, "Transaction ref": p.transactionId, Student: name(p.userId), Amount: p.amount, Currency: p.currency ?? "INR", Status: statusLabel(p.status), Date: p.createdAt.slice(0, 10) })); break;
      case "certificates": rows = r.certs.map((c) => ({ "Certificate ID": c.verificationId, Student: c.holderName, "Intern ID": c.internId, Domain: c.domainName, Status: statusLabel(c.status), Issued: c.issuedAt?.slice(0, 10) ?? "" })); break;
    }
    if (!rows.length) { toast("No records to export for the current filters.", "error"); return; }
    downloadFile(`internsetu-${exportSection}-${from || "all"}-to-${to || "all"}.csv`, toCsv(rows));
    toast(`Exported ${rows.length} record(s) to CSV.`);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Reports" description="Analytics derived from local demo records. Export the filtered records as CSV." />
      <Card className="p-4">
        <FilterBar active={from !== REPORT_DEFAULT_RANGE.from || to !== REPORT_DEFAULT_RANGE.to || domain !== "all"} onReset={() => { setFrom(REPORT_DEFAULT_RANGE.from); setTo(REPORT_DEFAULT_RANGE.to); setDomain("all"); }}>
          <DateFilter label="From" value={from} onChange={setFrom} />
          <DateFilter label="to" value={to} onChange={setTo} />
          <FilterSelect label="Filter by domain" value={domain} onChange={setDomain} options={[{ value: "all", label: "All domains" }, ...[...new Set(d.enrollments.map((e) => e.internship.domainId))].map((id) => ({ value: id, label: d.domainById.get(id)?.name ?? id })).sort((a, b) => a.label.localeCompare(b.label))]} />
          <div className="flex items-center gap-2 sm:ml-auto">
            <FilterSelect label="Report to export" value={exportSection} onChange={(v) => setExportSection(v as ReportSectionId)} options={reportSections.map((s) => ({ value: s.id, label: s.label }))} />
            <Button onClick={exportCsv}><Download className="h-4 w-4" aria-hidden /> Export CSV</Button>
          </div>
        </FilterBar>
        {from && to && from > to && <p role="alert" className="text-sm text-red-600">The start date must be before the end date.</p>}
      </Card>

      {isEmpty ? (
        <Card><EmptyState icon={<BarChart3 className="h-5 w-5" />} title="No records match these filters" description="Widen the date range or choose a different domain." /></Card>
      ) : (
        <>
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatCard label="New registrations" value={r.students.length} icon={<Users className="h-5 w-5" />} />
            <StatCard label="Revenue (successful)" value={formatCurrency(r.revenueTotal)} icon={<IndianRupee className="h-5 w-5" />} tone="purple" />
            <StatCard label="Approval rate" value={`${r.approvalRate}%`} icon={<CheckCircle2 className="h-5 w-5" />} tone="green" hint={`task completion ${r.completionRate}%`} />
            <StatCard label="Certificates issued" value={r.issued} icon={<Award className="h-5 w-5" />} tone="amber" />
          </div>
          <div className="grid gap-4 lg:grid-cols-2">
            <ChartCard title="Student registrations"><BarChart data={r.registrations} /></ChartCard>
            <ChartCard title="Domain-wise enrollments"><HBarList data={r.byDomain} /></ChartCard>
            <ChartCard title="Internship status distribution"><DonutChart data={r.internshipStatus} /></ChartCard>
            <ChartCard title={`Task review outcomes · ${r.approvalRate}% approval`}><DonutChart data={r.submissionStatus} /></ChartCard>
            <ChartCard title="Monthly revenue"><LineChart data={r.revenue} format={inr} /></ChartCard>
            <ChartCard title="Payment success / failure"><DonutChart data={r.paymentStatus} /></ChartCard>
            <ChartCard title="Certificates issued"><BarChart data={r.certificates} color="#f59e0b" /></ChartCard>
          </div>
        </>
      )}
    </div>
  );
}
