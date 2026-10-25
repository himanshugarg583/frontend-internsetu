"use client";

import Link from "next/link";
import { Award, CheckCircle2, Circle, Compass, Download, ExternalLink, FileText, Info } from "lucide-react";
import { Badge, Card, DemoBanner, EmptyState, PageHeader } from "@/components/ui";
import { Button } from "@/components/ui";
import { CertificateStatusBadge } from "@/components/dashboard/status-badges";
import { OfferLetterButton } from "@/components/documents/offer-letter-button";
import { useToast } from "@/components/ui/toast";
import { useInternship } from "@/hooks/use-internship";
import { usePayments } from "@/hooks/use-payments";
import { useTasks } from "@/hooks/use-tasks";
import { downloadCertificate } from "@/lib/documents";
import { formatDate } from "@/lib/utils";

export function DocumentsView() {
  const toast = useToast();
  const { internship, offerLetter } = useInternship();
  const { progress } = useTasks();
  const { eligibility, certificateStatus, certificate, paid, demoEndReached, setDemoEndReached } = usePayments();

  if (!internship || !eligibility)
    return (
      <div>
        <PageHeader title="My Documents" />
        <Card><EmptyState icon={<Compass className="h-6 w-6" />} title="No documents yet" description="Enroll in an internship to receive your offer letter." action={<Link href="/dashboard/domains" className="text-blue-600 hover:underline">Explore Domains</Link>} /></Card>
      </div>
    );

  const verifyPath = certificate ? `/verify?id=${certificate.verificationId}` : "/verify";

  return (
    <div className="space-y-6">
      <PageHeader title="My Documents" description="Download your offer letter and certificate." />
      <DemoBanner>All downloads are locally generated sample documents, clearly watermarked. They are not officially issued.</DemoBanner>

      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
          <span className="w-fit rounded-xl bg-red-50 p-4 text-red-500"><FileText className="h-8 w-8" aria-hidden /></span>
          <div className="flex-1">
            <h2 className="font-semibold">Internship Offer Letter</h2>
            <p className="text-sm text-slate-500">Your offer letter has been generated and is ready to download.</p>
            <div className="mt-3 flex flex-wrap gap-6 text-sm">
              <div><p className="text-xs text-slate-500">Issued on</p><p className="font-medium">{formatDate(offerLetter?.issuedAt)}</p></div>
              <div><p className="text-xs text-slate-500">Status</p><Badge tone={offerLetter ? "green" : "slate"}>{offerLetter ? "Available" : "Not available"}</Badge></div>
              <div><p className="text-xs text-slate-500">Last downloaded</p><p className="font-medium">{formatDate(offerLetter?.downloadedAt)}</p></div>
            </div>
          </div>
          <OfferLetterButton />
        </div>
      </Card>

      <Card>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
          <span className="w-fit rounded-xl bg-purple-50 p-4 text-purple-600"><Award className="h-8 w-8" aria-hidden /></span>
          <div className="flex-1 space-y-4">
            <div>
              <h2 className="font-semibold">Internship Certificate</h2>
              <p className="text-sm text-slate-500">Complete 50% tasks and wait for the internship end date to unlock payment.</p>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-lg bg-slate-50 p-4 text-sm">
                <p className="mb-2 text-xs font-medium text-slate-500">Eligibility</p>
                <p className="flex items-center gap-2">{eligibility.tasksMet ? <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-label="Met" /> : <Circle className="h-4 w-4 text-slate-300" aria-label="Not met" />} {progress.percent}% tasks approved ({progress.approved}/{progress.total})</p>
                <p className="mt-1 flex items-center gap-2">{eligibility.endMet ? <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-label="Met" /> : <Circle className="h-4 w-4 text-slate-300" aria-label="Not met" />} End date: {formatDate(internship.endDate)}</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-4 text-sm">
                <p className="mb-2 text-xs font-medium text-slate-500">Payment</p>
                <Badge tone={paid ? "green" : eligibility.eligible ? "blue" : "slate"}>{paid ? "Paid (demo)" : eligibility.eligible ? "Due" : "Not yet due"}</Badge>
              </div>
              <div className="rounded-lg bg-slate-50 p-4 text-sm">
                <p className="mb-2 text-xs font-medium text-slate-500">Status</p>
                <CertificateStatusBadge status={certificateStatus} />
              </div>
            </div>

            {certificateStatus === "locked" && (
              <div className="rounded-lg bg-blue-50 p-4 text-sm text-blue-800">
                <p className="flex items-center gap-2 font-medium"><Info className="h-4 w-4" aria-hidden /> Certificate will be available after:</p>
                <ul className="mt-2 space-y-1 pl-6">
                  <li>✓ At least 50% tasks approved ({eligibility.requiredApproved} of {progress.total})</li>
                  <li>✓ Internship end date is completed</li>
                </ul>
                <p className="mt-2 text-xs">After eligibility, you can make the payment to get your certificate.</p>
              </div>
            )}

            {certificateStatus === "awaiting_payment" && (
              <Link href="/dashboard/payments" className="inline-flex h-10 items-center rounded-lg bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700">Unlock Certificate — Go to Payment</Link>
            )}
            {certificateStatus === "processing" && <p className="text-sm text-blue-700">Generating your sample certificate… this takes a few seconds.</p>}
            {certificate && (
              <div className="flex flex-col gap-3 rounded-lg border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-sm">
                  <p className="text-xs text-slate-500">Verification ID</p>
                  <p className="font-mono font-medium">{certificate.verificationId}</p>
                  <Link href={verifyPath} className="mt-1 inline-flex items-center gap-1 text-xs text-blue-600 hover:underline">Open verification page <ExternalLink className="h-3 w-3" aria-hidden /></Link>
                </div>
                <Button disabled={certificate.status !== "issued"} onClick={() => { downloadCertificate(certificate, `${window.location.origin}${verifyPath}`); toast("Sample certificate downloaded."); }}>
                  <Download className="h-4 w-4" aria-hidden /> Download Sample Certificate
                </Button>
              </div>
            )}

            <div className="rounded-lg border border-dashed border-amber-300 bg-amber-50/60 p-3 text-xs text-amber-800">
              <label className="flex items-center gap-2 font-medium">
                <input type="checkbox" className="h-4 w-4" checked={demoEndReached} onChange={(e) => setDemoEndReached(e.target.checked)} />
                Demo control: simulate that the internship end date has passed
              </label>
            </div>
          </div>
        </div>
      </Card>
    </div>
  );
}
