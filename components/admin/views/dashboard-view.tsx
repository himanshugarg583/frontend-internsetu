"use client";

import Link from "next/link";
import { useMemo } from "react";
import { AlertTriangle, Award, Briefcase, CheckCircle2, Clock, IndianRupee, Inbox, ListPlus, Plus, Users } from "lucide-react";
import { Button, Card, CardTitle, EmptyState } from "@/components/ui";
import { LoadingState, PageHeader, PersonCell, StatCard, StatusBadge } from "@/components/admin/admin-ui";
import { BarChart, ChartCard, DonutChart, HBarList, LineChart } from "@/components/admin/charts";
import { errorMessage } from "@/lib/api/client";
import { adminApi } from "@/lib/api/endpoints";
import { mapPayment, num } from "@/lib/api/mappers";
import { useQuery } from "@/lib/api/query";
import { lastMonths, monthKey, monthLabel, pctChange } from "@/lib/admin-selectors";
import { formatCurrency, timeAgo } from "@/lib/utils";

const kindOf = (type: string) => (/FAILED|REJECTED|REVOKED|REFUNDED/.test(type) ? "warning" : /PAID|APPROVED|ISSUED/.test(type) ? "success" : "info");

export function AdminDashboardView() {
  const months = useMemo(() => lastMonths(8), []);
  const range = { from: `${months[0]}-01`, to: new Date().toISOString().slice(0, 10), groupBy: "month" };
  const stats = useQuery("admin:stats", adminApi.stats);
  const regs = useQuery(`admin:reports:registrations:${range.from}`, () => adminApi.registrationReport(range));
  const pays = useQuery(`admin:reports:payments:${range.from}`, () => adminApi.paymentReport(range));
  const overview = useQuery(`admin:reports:overview:${range.from}`, () => adminApi.reportsOverview(range));
  const allTime = useQuery("admin:reports:overview:all", () => adminApi.reportsOverview({ from: "2000-01-01", to: range.to }));
  const pendingSubs = useQuery("admin:task-submissions:dashboard", () => adminApi.submissions({ status: "PENDING", limit: 5, sortBy: "submittedAt", sortOrder: "desc" }));
  const recentPays = useQuery("admin:payments:dashboard", () => adminApi.payments({ limit: 5, sortBy: "createdAt", sortOrder: "desc" }));
  const unverified = useQuery("admin:users:unverified", () => adminApi.users({ emailVerified: false, limit: 5 }));
  const activity = useQuery("admin:activity:7", () => adminApi.activity(7));
  const activeCount = useQuery("admin:internships:active-count", () => adminApi.internships({ status: "ACTIVE", limit: 1 }));

  const m = useMemo(() => {
    const curMonth = months[months.length - 1];
    const prevMonth = months[months.length - 2];
    const regsByMonth: Record<string, number> = {};
    regs.data?.registrations.forEach((r) => { regsByMonth[monthKey(r.period)] = r.count; });
    const revByMonth: Record<string, number> = {};
    pays.data?.rows.filter((r) => r.status === "PAID").forEach((r) => { revByMonth[monthKey(r.period)] = (revByMonth[monthKey(r.period)] ?? 0) + num(r.totalAmount); });
    const issuedBy: Record<string, number> = {};
    overview.data?.certificates.rows.forEach((r) => { issuedBy[monthKey(r.period)] = (issuedBy[monthKey(r.period)] ?? 0) + r.valid; });
    const subs = allTime.data?.taskCompletion.submissions;
    return {
      regChange: pctChange(regsByMonth[curMonth] ?? 0, regsByMonth[prevMonth] ?? 0),
      active: activeCount.data?.meta.total ?? 0,
      revenue: num(stats.data?.revenue),
      revChange: pctChange(revByMonth[curMonth] ?? 0, revByMonth[prevMonth] ?? 0),
      issued: stats.data?.certificatesIssued ?? 0,
      certChange: pctChange(issuedBy[curMonth] ?? 0, issuedBy[prevMonth] ?? 0),
      regSeries: months.map((k) => ({ label: monthLabel(k), value: regsByMonth[k] ?? 0 })),
      revSeries: months.map((k) => ({ label: monthLabel(k), value: revByMonth[k] ?? 0 })),
      domainSeries: (allTime.data?.domainEnrollments.rows ?? []).filter((r) => r.total > 0).map((r) => ({ label: r.domain, value: r.total })).slice(0, 6),
      subSeries: [
        { label: "Pending Review", value: subs?.PENDING ?? 0 },
        { label: "Approved", value: subs?.APPROVED ?? 0 },
        { label: "Rejected", value: subs?.REJECTED ?? 0 },
      ],
      pending: pendingSubs.data?.items ?? [],
      pendingTotal: stats.data?.pendingSubmissions ?? 0,
      awaiting: unverified.data?.items ?? [],
      recentPayments: (recentPays.data?.items ?? []).map((p) => ({ ...mapPayment(p), name: p.user?.name ?? "Unknown" })),
      activity: (activity.data ?? []).map((a) => ({ id: `${a.type}-${a.id}`, at: a.at, text: a.message, kind: kindOf(a.type) })),
    };
  }, [months, regs.data, pays.data, overview.data, allTime.data, stats.data, pendingSubs.data, recentPays.data, unverified.data, activity.data, activeCount.data]);

  const now = new Date().toISOString();
  if (stats.loading) return <LoadingState label="Loading dashboard" />;
  if (stats.error)
    return <Card><EmptyState icon={<AlertTriangle className="h-5 w-5" />} title="Could not load dashboard" description={errorMessage(stats.error)} action={<Button variant="outline" onClick={() => void stats.refetch()}>Try again</Button>} /></Card>;

  const dot = (k: string) => (k === "success" ? "bg-emerald-500" : k === "warning" ? "bg-amber-500" : "bg-blue-500");

  return (
    <div className="space-y-6">
      <PageHeader
        title="Dashboard"
        description="Overview of the internship programme."
        action={
          <div className="flex flex-wrap gap-2">
            <Link href="/admin/domains?new=1" className="inline-flex h-10 items-center gap-2 rounded-lg border border-slate-300 bg-white px-4 text-sm font-medium text-slate-700 hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"><Plus className="h-4 w-4" aria-hidden /> Add Domain</Link>
            <Link href="/admin/tasks?new=1" className="inline-flex h-10 items-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-medium text-white shadow-sm hover:bg-blue-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"><ListPlus className="h-4 w-4" aria-hidden /> Create Task</Link>
          </div>
        }
      />
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Total Students" value={stats.data?.students ?? 0} icon={<Users className="h-5 w-5" />} change={m.regChange} hint="registrations vs last month" />
        <StatCard label="Active Internships" value={m.active} icon={<Briefcase className="h-5 w-5" />} tone="green" hint={`${stats.data?.enrollments ?? 0} total enrollments`} />
        <StatCard label="Total Revenue" value={formatCurrency(m.revenue)} icon={<IndianRupee className="h-5 w-5" />} tone="purple" change={m.revChange} hint="vs last month" />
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
              {m.pending.slice(0, 5).map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3 py-2.5">
                  <PersonCell name={s.enrollment?.user.name ?? "Unknown"} sub={`${s.task?.title ?? ""} · ${s.enrollment?.domain?.name ?? ""}`} />
                  <span className="shrink-0 text-xs text-slate-500">{timeAgo(s.submittedAt, now)}</span>
                </li>
              ))}
            </ul>
          )}
        </Card>
        <Card>
          <CardTitle>Recent activity</CardTitle>
          <ul className="space-y-3">
            {m.activity.map((a) => (
              <li key={a.id} className="flex gap-3 text-sm">
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${dot(a.kind)}`} aria-hidden />
                <div><p className="text-slate-700">{a.text}</p><p className="text-xs text-slate-400">{timeAgo(a.at, now)}</p></div>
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
                  <PersonCell name={p.name} sub={p.transactionId} />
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
                <li key={u.id} className="flex items-center justify-between gap-2"><PersonCell name={u.name} sub={u.college ?? undefined} /><StatusBadge status="pending_verification" label="Unverified" /></li>
              ))}
            </ul>
          )}
          <Link href="/admin/submissions" className="mt-4 flex items-center gap-2 text-sm text-blue-600 hover:underline"><Inbox className="h-4 w-4" aria-hidden /> {m.pendingTotal} submissions pending review</Link>
        </Card>
      </div>
    </div>
  );
}
