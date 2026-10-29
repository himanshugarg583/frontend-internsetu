"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertTriangle, Award, CheckCircle2, Circle, Compass, Download, ExternalLink, FileText, Info } from "lucide-react";
import { Badge, Card, EmptyState, PageHeader, Spinner } from "@/components/ui";
import { Button } from "@/components/ui";
import { CertificateStatusBadge } from "@/components/dashboard/status-badges";
import { OfferLetterButton } from "@/components/documents/offer-letter-button";
import { useToast } from "@/components/ui/toast";
import { useInternship } from "@/hooks/use-internship";
import { usePayments } from "@/hooks/use-payments";
import { useTasks } from "@/hooks/use-tasks";
import { errorMessage, API_URL } from "@/lib/api/client";
import { fileApi } from "@/lib/api/endpoints";
import { formatDate } from "@/lib/utils";

export function DocumentsView() {
  const toast = useToast();
  const { internship, offerLetter, loading, error, refetch } = useInternship();
  const { progress } = useTasks();
  const { eligibility, certificateStatus, certificate, paid } = usePayments();
  const [downloading, setDownloading] = useState(false);

  if (loading) return <Spinner label="Loading documents" />;
  if (error && !internship)
    return <Card><EmptyState icon={<AlertTriangle className="h-6 w-6" />} title="Could not load your documents" description={errorMessage(error)} action={<Button variant="outline" onClick={refetch}>Try again</Button>} /></Card>;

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
              <p className="text-sm text-slate-500">Complete {eligibility.requiredPercent}% tasks to unlock payment and download your certificate.</p>
            </div>
            <div className="grid gap-4 md:grid-cols-3">
              <div className="rounded-lg bg-slate-50 p-4 text-sm">
                <p className="mb-2 text-xs font-medium text-slate-500">Eligibility</p>
                <p className="flex items-center gap-2">{eligibility.tasksMet ? <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-label="Met" /> : <Circle className="h-4 w-4 text-slate-300" aria-label="Not met" />} {progress.percent}% tasks approved ({progress.approved}/{progress.total})</p>
                <p className="mt-1 flex items-center gap-2">{eligibility.tasksMet || eligibility.endMet ? <CheckCircle2 className="h-4 w-4 text-emerald-600" aria-label="Met" /> : <Circle className="h-4 w-4 text-slate-300" aria-label="Not met" />} Required progress: {eligibility.requiredPercent}%</p>
              </div>
              <div className="rounded-lg bg-slate-50 p-4 text-sm">
                <p className="mb-2 text-xs font-medium text-slate-500">Payment</p>
                <Badge tone={paid ? "green" : eligibility.eligible ? "blue" : "slate"}>{paid ? "Paid" : eligibility.eligible ? "Due" : "Not yet due"}</Badge>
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
                  <li>✓ At least {eligibility.requiredPercent}% tasks approved ({eligibility.requiredApproved} of {progress.total})</li>
                </ul>
                <p className="mt-2 text-xs">After completing required tasks, you can make the payment to get your certificate.</p>
              </div>
            )}

            {certificateStatus === "awaiting_payment" && (
              <Link href="/dashboard/payments" className="inline-flex h-10 items-center rounded-lg bg-blue-600 px-4 text-sm font-medium text-white hover:bg-blue-700">Unlock Certificate — Go to Payment</Link>
            )}
            {certificateStatus === "processing" && <p className="text-sm text-blue-700">Generating your certificate… this takes a few seconds.</p>}
            {certificate && (
              <div className="flex flex-col gap-3 rounded-lg border border-slate-200 p-4 sm:flex-row sm:items-center sm:justify-between">
                <div className="text-sm">
                  <p className="text-xs text-slate-500">Verification ID</p>
                  <p className="font-mono font-medium">{certificate.verificationId}</p>
                  <Link href={verifyPath} className="mt-1 inline-flex items-center gap-1 text-xs text-blue-600 hover:underline">Open verification page <ExternalLink className="h-3 w-3" aria-hidden /></Link>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <a
                    href={`${API_URL}/certificates/verify/${encodeURIComponent(certificate.verificationId)}/certificate`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex h-10 items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 text-sm font-medium text-slate-700 shadow-sm hover:bg-slate-50"
                  >
                    <ExternalLink className="h-4 w-4" aria-hidden /> View Certificate
                  </a>
                  <Button
                    disabled={certificate.status !== "issued"}
                    loading={downloading}
                    onClick={async () => {
                      setDownloading(true);
                      try {
                        await fileApi.certificate(certificate.id, certificate.verificationId);
                        toast("Certificate downloaded.");
                      } catch (e) {
                        toast(errorMessage(e), "error");
                      } finally {
                        setDownloading(false);
                      }
                    }}
                  >
                    <Download className="h-4 w-4" aria-hidden /> Download Certificate
                  </Button>
                </div>
              </div>
            )}

          </div>
        </div>
      </Card>
    </div>
  );
}
