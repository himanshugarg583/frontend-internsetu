"use client";

import Link from "next/link";
import { AlertTriangle, CheckCircle2, Circle, FileText, Layers } from "lucide-react";
import { Button, Card, CardTitle, EmptyState, InfoRow, PageHeader, Spinner } from "@/components/ui";
import { errorMessage } from "@/lib/api/client";
import { InternshipStatusBadge } from "@/components/dashboard/status-badges";
import { OfferLetterButton } from "@/components/documents/offer-letter-button";
import { DomainExplorer } from "@/components/internship/domain-explorer";
import { useInternship } from "@/hooks/use-internship";
import { useTasks } from "@/hooks/use-tasks";
import { cn, formatDate } from "@/lib/utils";

export function InternshipView() {
  const { internship, domain, status, offerLetter, timeline, loading, error, refetch } = useInternship();
  const { progress } = useTasks();

  if (loading) return <Spinner label="Loading internship" />;
  if (error && !internship)
    return <Card><EmptyState icon={<AlertTriangle className="h-6 w-6" />} title="Could not load your internship" description={errorMessage(error)} action={<Button variant="outline" onClick={refetch}>Try again</Button>} /></Card>;

  if (!internship) {
    return (
      <div>
        <PageHeader title="Explore Domains" description="You are not enrolled yet. Pick a domain to start your virtual internship." />
        <DomainExplorer />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader title="My Internship" description="View your internship details and documents." />
      <div className="grid gap-6 lg:grid-cols-3">
        <Card className="lg:col-span-2">
          <div className="mb-4 flex items-start gap-4">
            <span className="rounded-xl bg-blue-50 p-3 text-blue-600"><Layers className="h-7 w-7" aria-hidden /></span>
            <div className="flex-1">
              <div className="flex flex-wrap items-center gap-2"><h2 className="text-lg font-semibold">{domain.name}</h2><InternshipStatusBadge status={status} /></div>
              <p className="text-sm text-slate-500">Intern ID: {internship.internId}</p>
            </div>
          </div>
          <dl className="divide-y divide-slate-100">
            <InfoRow label="Duration" value={`${internship.durationWeeks} Week${internship.durationWeeks > 1 ? "s" : ""}`} />
            <InfoRow label="Start Date" value={formatDate(internship.startDate)} />
            <InfoRow label="End Date" value={formatDate(internship.endDate)} />
            <InfoRow label="Domain" value={`${domain.name} · ${domain.category}`} />
            <InfoRow label="Mentor" value={internship.mentor ?? "Not Assigned Yet"} />
            <InfoRow label="Progress" value={`${progress.percent}% (${progress.approved}/${progress.total} tasks approved)`} />
          </dl>
        </Card>
        <Card className="flex flex-col items-center justify-center text-center">
          <span className="rounded-xl bg-blue-50 p-4 text-blue-600"><FileText className="h-8 w-8" aria-hidden /></span>
          <h2 className="mt-3 font-semibold">Offer Letter</h2>
          <p className="mt-1 text-sm text-slate-500">Your offer letter is ready to download.</p>
          <p className="mt-1 text-xs text-slate-400">Issued on: {formatDate(offerLetter?.issuedAt)}</p>
          <OfferLetterButton className="mt-4 w-full" />
        </Card>
      </div>

      <Card>
        <CardTitle>Internship Description</CardTitle>
        <p className="text-sm text-slate-600">{domain.description}</p>
        <div className="mt-5 grid gap-6 md:grid-cols-2">
          <div className="rounded-xl bg-blue-50/60 p-5">
            <h3 className="mb-3 text-sm font-semibold text-blue-700">What you will learn</h3>
            <ul className="space-y-2 text-sm">
              {domain.learningOutcomes.map((o) => <li key={o} className="flex gap-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-blue-600" aria-hidden /> {o}</li>)}
            </ul>
          </div>
          <div>
            <h3 className="mb-3 text-sm font-semibold">Timeline</h3>
            <ol className="relative space-y-4 border-l border-slate-200 pl-6">
              {timeline.map((t) => (
                <li key={t.label} className="relative">
                  <span className={cn("absolute -left-[33px] rounded-full bg-white", t.done ? "text-emerald-600" : "text-slate-300")}>
                    {t.done ? <CheckCircle2 className="h-5 w-5" aria-label="Completed" /> : <Circle className="h-5 w-5" aria-label="Upcoming" />}
                  </span>
                  <p className="text-sm font-medium">{t.label}</p>
                  <p className="text-xs text-slate-500">{formatDate(t.date)}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
        <p className="mt-6 text-sm text-slate-500">Want to see other domains? <Link href="/dashboard/domains" className="text-blue-600 hover:underline">Browse the catalogue</Link></p>
      </Card>
    </div>
  );
}
