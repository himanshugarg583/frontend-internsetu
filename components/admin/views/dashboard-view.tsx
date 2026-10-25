"use client";

import Link from "next/link";
import { useMemo } from "react";
import { Award, Briefcase, CheckCircle2, Clock, IndianRupee, Inbox, ListPlus, Plus, Users } from "lucide-react";
import { Card, CardTitle, EmptyState } from "@/components/ui";
import { PageHeader, PersonCell, StatCard, StatusBadge } from "@/components/admin/admin-ui";
import { BarChart, ChartCard, DonutChart, HBarList, LineChart } from "@/components/admin/charts";
import { DEMO_TODAY, REPORT_MONTHS } from "@/data";
import { useAdminData } from "@/hooks/use-admin";
import { countBy, monthKey, monthLabel, pctChange, revenueOf } from "@/lib/admin-selectors";
import { formatCurrency, timeAgo } from "@/lib/utils";

export function AdminDashboardView() {
  const d = useAdminData();

  const m = useMemo(() => {
    const curMonth = monthKey(DEMO_TODAY);
    const idx = (REPORT_MONTHS as readonly string[]).indexOf(curMonth);
    const prevMonth = idx > 0 ? REPORT_MONTHS[idx - 1] : "";
    const regsByMonth = countBy(d.students, (u) => monthKey(u.joinedAt));
    const success = d.payments.filter((p) => p.status === "success");
    const revByMonth: Record<string, number> = {};
    success.forEach((p) => { revByMonth[monthKey(p.createdAt)] = (revByMonth[monthKey(p.createdAt)] ?? 0) + p.amount; });
    const issued = d.certificates.filter((c) => c.status === "issued");
    const issuedBy = countBy(issued, (c) => monthKey(c.issuedAt ?? c.endDate));
    const domainCounts = countBy(d.enrollments, (e) => e.domain?.name ?? e.internship.domainId);
    const subCounts = countBy(d.submissions, (s) => (s.status === "submitted" ? "pending_review" : s.status));
    const pending = d.submissions.filter((s) => s.status === "pending_review" || s.status === "submitted").sort((a, b) => b.submittedAt.localeCompare(a.submittedAt));
    const awaiting = d.students.filter((u) => u.accountStatus === "pending_verification");
    const nameOfInternship = (id: string) => d.enrollmentById.get(id)?.user?.fullName ?? "A student";

    const activity = [
      ...d.students.map((u) => ({ id: `reg_${u.id}`, at: u.joinedAt, text: `${u.fullName} registered`, kind: "info" })),
      ...d.submissions.map((s) => ({ id: `sub_${s.id}`, at: s.submittedAt, text: `${nameOfInternship(s.internshipId)} submitted ${d.taskTitle(s.taskId).split(":")[0]}`, kind: "info" })),
      ...d.payments.map((p) => ({ id: `pay_${p.id}`, at: p.createdAt, text: `${d.userById.get(p.userId)?.fullName ?? "A student"} · payment ${p.status === "success" ? "successful" : p.status}`, kind: p.status === "success" ? "success" : "warning" })),
      ...issued.map((c) => ({ id: `cert_${c.id}`, at: c.issuedAt ?? c.endDate, text: `Certificate issued to ${c.holderName}`, kind: "success" })),
    ].sort((a, b) => new Date(b.at).getTime() - new Date(a.at).getTime()).slice(0, 7);

    return {
      regChange: pctChange(regsByMonth[curMonth] ?? 0, regsByMonth[prevMonth] ?? 0),
      active: d.enrollments.filter((e) => e.status === "active").length,
      revenue: revenueOf(d.payments),
      revChange: pctChange(revByMonth[curMonth] ?? 0, revByMonth[prevMonth] ?? 0),
      issued: issued.length,
      certChange: pctChange(issuedBy[curMonth] ?? 0, issuedBy[prevMonth] ?? 0),
      regSeries: REPORT_MONTHS.map((k) => ({ label: monthLabel(k), value: regsByMonth[k] ?? 0 })),
      revSeries: REPORT_MONTHS.map((k) => ({ label: monthLabel(k), value: revByMonth[k] ?? 0 })),
      domainSeries: Object.entries(domainCounts).map(([label, value]) => ({ label, value })).sort((a, b) => b.value - a.value).slice(0, 6),
      subSeries: [
        { label: "Pending Review", value: subCounts.pending_review ?? 0 },
        { label: "Approved", value: subCounts.approved ?? 0 },
        { label: "Rejected", value: subCounts.rejected ?? 0 },
      ],
      pending,
      awaiting,
      recentPayments: [...d.payments].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 5),
      activity,
    };
  }, [d]);

  const dot = (k: string) => (k === "success" ? "bg-emerald-500" : k === "warning" ? "bg-amber-500" : "bg-blue-500");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Overview of the internship programme. All figures are derived from local demo data."
        action={
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/domains?new=1" className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"><Plus className="h-4 w-4" aria-hidden /> Add Domain</Link>
            <Link href="/admin/tasks?new=1" className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"><ListPlus className="h-4 w-4" aria-hidden /> Create Task</Link>
          </div>
        }
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Students" value={d.students.length} icon={<Users className="h-5 w-5" />} change={m.regChange} hint="registrations vs last month" />
        <StatCard label="Active Internships" value={m.active} icon={<Briefcase className="h-5 w-5" />} tone="green" hint={`${d.enrollments.length} total enrollments`} />
        <StatCard label="Total Revenue" value={formatCurrency(m.revenue)} icon={<IndianRupee className="h-5 w-5" />} tone="purple" change={m.revChange} hint="vs last month (demo)" />
        <StatCard label="Certificates Issued" value={m.issued} icon={<Award className="h-5 w-5" />} tone="amber" change={m.certChange} hint="vs last month" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <ChartCard title="Student registrations"><BarChart data={m.regSeries} /></ChartCard>
        <ChartCard title="Revenue over time"><LineChart data={m.revSeries} format={(v) => (v >= 1000 ? `₹${(v / 1000).toFixed(1)}k` : `₹${Math.round(v)}`)} /></ChartCard>
        <ChartCard title="Top domains by enrollment"><HBarList data={m.domainSeries} /></ChartCard>
        <ChartCard title="Task submission status"><DonutChart data={m.subSeries} /></ChartCard>
      </div>

      <div className="grid gap-4 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <CardTitle action={<Link href="/admin/submissions" className="text-sm text-blue-600 hover:underline">Review all</Link>}>Pending task submissions</CardTitle>
          {m.pending.length === 0 ? (
            <EmptyState icon={<CheckCircle2 className="h-5 w-5" />} title="All caught up" description="No submissions awaiting review." />
          ) : (
            <ul className="divide-y divide-slate-100">
              {m.pending.slice(0, 5).map((s) => {
                const e = d.enrollmentById.get(s.internshipId);
                return (
                  <li key={s.id} className="flex items-center justify-between gap-3 py-2.5">
                    <PersonCell name={e?.user?.fullName ?? "Unknown"} sub={`${d.taskTitle(s.taskId)} · ${e?.domain?.name ?? ""}`} />
                    <span className="shrink-0 text-xs text-slate-500">{timeAgo(s.submittedAt, DEMO_TODAY)}</span>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
        <Card>
          <CardTitle>Recent activity</CardTitle>
          <ul className="space-y-3">
            {m.activity.map((a) => (
              <li key={a.id} className="flex gap-3 text-sm">
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${dot(a.kind)}`} aria-hidden />
                <div><p className="text-slate-700">{a.text}</p><p className="text-xs text-slate-400">{timeAgo(a.at, DEMO_TODAY)}</p></div>
              </li>
            ))}
          </ul>
        </Card>
        <Card className="lg:col-span-2">
          <CardTitle action={<Link href="/admin/payments" className="text-sm text-blue-600 hover:underline">View payments</Link>}>Recent payments</CardTitle>
          {m.recentPayments.length === 0 ? <EmptyState icon={<IndianRupee className="h-5 w-5" />} title="No payments yet" /> : (
            <ul className="divide-y divide-slate-100">
              {m.recentPayments.map((p) => (
                <li key={p.id} className="flex items-center justify-between gap-3 py-2.5 text-sm">
                  <PersonCell name={d.userById.get(p.userId)?.fullName ?? "Unknown"} sub={p.transactionId} />
                  <div className="flex shrink-0 items-center gap-3"><span className="font-medium">{formatCurrency(p.amount)}</span><StatusBadge status={p.status} /></div>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <CardTitle action={<Link href="/admin/students" className="text-sm text-blue-600 hover:underline">Students</Link>}>Students awaiting review</CardTitle>
          {m.awaiting.length === 0 ? <EmptyState icon={<Clock className="h-5 w-5" />} title="No pending accounts" /> : (
            <ul className="space-y-2.5">
              {m.awaiting.map((u) => (
                <li key={u.id} className="flex items-center justify-between gap-2"><PersonCell name={u.fullName} sub={u.college} /><StatusBadge status={u.accountStatus} label="Unverified" /></li>
              ))}
            </ul>
          )}
          <Link href="/admin/submissions" className="mt-4 flex items-center gap-2 text-sm text-blue-600 hover:underline"><Inbox className="h-4 w-4" aria-hidden /> {m.pending.length} submissions pending review</Link>
        </Card>
      </div>
    </div>
  );
}
