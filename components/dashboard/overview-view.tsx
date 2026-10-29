"use client";

import Link from "next/link";
import { AlertTriangle, Award, BadgeCheck, CheckCircle2, Circle, Code2, Compass, Info, ListChecks, TrendingUp } from "lucide-react";
import { Badge, Button, Card, CardTitle, EmptyState, ProgressBar, Spinner } from "@/components/ui";
import { StatCard } from "@/components/dashboard/stat-card";
import { CertificateStatusBadge, InternshipStatusBadge, certificateStatusMeta } from "@/components/dashboard/status-badges";
import { useDashboard } from "@/hooks/use-dashboard";
import { errorMessage } from "@/lib/api/client";
import { cn, formatDate, timeAgo } from "@/lib/utils";

export function OverviewView() {
  const d = useDashboard();
  const firstName = d.user?.fullName.split(" ")[0] ?? "there";
  const now = new Date().toISOString();

  if (d.loading) return <Spinner label="Loading dashboard" />;
  if (d.error && !d.internship)
    return <Card><EmptyState icon={<AlertTriangle className="h-6 w-6" />} title="Could not load your dashboard" description={errorMessage(d.error)} action={<Button variant="outline" onClick={d.refetch}>Try again</Button>} /></Card>;

  if (!d.internship || !d.domain || !d.status) {
    return (
      <div>
        <h1 className="text-2xl font-bold">Welcome, {firstName}! 👋</h1>
        <p className="mt-1 text-sm text-slate-500">You are not enrolled in an internship yet.</p>
        <Card className="mt-6">
          <EmptyState icon={<Compass className="h-6 w-6" />} title="Start your internship" description="Explore domains, choose a duration and start date, and your dashboard will be created instantly." action={<Link href="/dashboard/domains" className="inline-flex h-10 items-center rounded-lg bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700">Explore Domains</Link>} />
        </Card>
      </div>
    );
  }

  const { internship, domain, status, progress, eligibility, certificateStatus, nextTask, activity } = d;
  const alerts: { text: string; ok: boolean }[] = eligibility
    ? [
        { text: `${eligibility.requiredPercent}% tasks approved (${progress.approved}/${progress.total} done, ${eligibility.requiredApproved} needed)`, ok: eligibility.tasksMet },
        { text: `Internship end date (${formatDate(internship.endDate)})`, ok: eligibility.endMet },
      ]
    : [];
  const showOfferAlert = !d.offerLetter?.downloadedAt;
  const rejected = d.tasks.filter((t) => t.status === "rejected");

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-bold">Welcome back, {firstName}! 👋</h1>
          <p className="mt-1 text-sm text-slate-500">Here&apos;s your internship overview and progress.</p>
        </div>
        <p className="text-sm text-slate-500">{formatDate(now)}</p>
      </div>

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Internship Status" value={status[0].toUpperCase() + status.slice(1)} tone="green" icon={<BadgeCheck className="h-4 w-4" />} />
        <StatCard label="Progress" value={`${progress.percent}%`} icon={<TrendingUp className="h-4 w-4" />} sub={<ProgressBar value={progress.percent} label="Internship progress" />} />
        <StatCard label="Tasks Approved" value={`${progress.approved} / ${progress.total}`} tone="red" icon={<ListChecks className="h-4 w-4" />} />
        <StatCard label="Certificate Status" value={certificateStatusMeta[certificateStatus].label} tone={certificateStatus === "issued" ? "green" : "amber"} icon={<Award className="h-4 w-4" />} />
      </div>

      <div className="grid gap-6 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardTitle action={<InternshipStatusBadge status={status} />}>My Internship</CardTitle>
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-1 text-sm">
              <p className="text-lg font-semibold text-slate-900">{domain.name}</p>
              <p className="text-slate-500">Intern ID: <span className="font-medium text-slate-800">{internship.internId}</span></p>
              <p className="text-slate-500">Start Date: <span className="font-medium text-slate-800">{formatDate(internship.startDate)}</span> · End Date: <span className="font-medium text-slate-800">{formatDate(internship.endDate)}</span></p>
            </div>
            <div className="hidden rounded-2xl bg-blue-50 p-5 text-blue-600 sm:block"><Code2 className="h-10 w-10" aria-hidden /></div>
          </div>
          <div className="mt-4">
            <div className="mb-1 flex justify-between text-xs text-slate-500"><span>Overall progress</span><span>{progress.percent}%</span></div>
            <ProgressBar value={progress.percent} label="Overall progress" />
          </div>
        </Card>

        <Card>
          <CardTitle>Certificate</CardTitle>
          <div className="flex items-center gap-2"><CertificateStatusBadge status={certificateStatus} /></div>
          <p className="mt-3 text-sm text-slate-500">
            {certificateStatus === "locked" && `Unlocks after ${eligibility?.requiredPercent ?? 50}% tasks are approved.`}
            {certificateStatus === "awaiting_payment" && "You are eligible! Complete the payment to generate your certificate."}
            {certificateStatus === "processing" && "Your certificate is being generated."}
            {certificateStatus === "issued" && "Your certificate is ready to download."}
            {certificateStatus === "revoked" && "This certificate has been revoked."}
          </p>
          <Link href={certificateStatus === "awaiting_payment" ? "/dashboard/payments" : "/dashboard/documents"} className="mt-4 inline-flex text-sm font-medium text-blue-600 hover:underline">
            {certificateStatus === "awaiting_payment" ? "Go to Payments →" : "View Documents →"}
          </Link>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardTitle>Next Step</CardTitle>
          {showOfferAlert ? (
            <>
              <p className="text-sm font-medium">Download your offer letter</p>
              <p className="mt-1 text-sm text-slate-500">The joining task unlocks after you download your offer letter.</p>
              <Link href="/dashboard/documents" className="mt-4 flex h-10 items-center justify-center rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700">Go to Documents</Link>
            </>
          ) : nextTask ? (
            <>
              <p className="text-sm font-medium">{nextTask.status === "rejected" ? "Resubmit" : nextTask.status === "unlocked" ? "Complete" : "Awaiting review:"} {nextTask.title}</p>
              <p className="mt-1 text-sm text-slate-500">{nextTask.description}</p>
              <Link href={`/dashboard/tasks?task=${nextTask.id}`} className="mt-4 flex h-10 items-center justify-center rounded-lg bg-blue-600 text-sm font-medium text-white hover:bg-blue-700">Go to Tasks</Link>
            </>
          ) : (
            <p className="text-sm text-slate-500">All tasks are approved. Great work! 🎉</p>
          )}
        </Card>

        <Card>
          <CardTitle>Important Alerts</CardTitle>
          <ul className="space-y-3 text-sm">
            {showOfferAlert && <li className="flex gap-2 text-amber-700"><AlertTriangle className="h-4 w-4 shrink-0" aria-hidden /> Offer letter not downloaded yet.</li>}
            {rejected.map((t) => <li key={t.id} className="flex gap-2 text-red-700"><AlertTriangle className="h-4 w-4 shrink-0" aria-hidden /> {t.title} needs changes — please resubmit.</li>)}
            {certificateStatus === "locked" && <li className="flex gap-2 text-slate-600"><Info className="h-4 w-4 shrink-0 text-blue-600" aria-hidden /> Your certificate will be available after:</li>}
            {alerts.map((a) => (
              <li key={a.text} className="flex gap-2 pl-6 text-slate-600">
                {a.ok ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" aria-label="Done" /> : <Circle className="h-4 w-4 shrink-0 text-slate-300" aria-label="Pending" />}
                {a.text}
              </li>
            ))}
          </ul>
        </Card>
      </div>

      <Card>
        <CardTitle action={<Badge tone="slate">{activity.length} events</Badge>}>Recent Activity</CardTitle>
        <ul className="divide-y divide-slate-100">
          {activity.slice(0, 6).map((a) => (
            <li key={a.id} className="flex items-center justify-between gap-3 py-3 text-sm">
              <span className="flex items-center gap-3">
                <span className={cn("rounded-md p-1", a.kind === "success" ? "bg-emerald-50 text-emerald-600" : a.kind === "warning" ? "bg-amber-50 text-amber-600" : "bg-blue-50 text-blue-600")}>
                  <CheckCircle2 className="h-4 w-4" aria-hidden />
                </span>
                {a.text}
              </span>
              <span className="shrink-0 text-xs text-slate-400">{timeAgo(a.createdAt, now)}</span>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}

