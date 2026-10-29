"use client";

import Link from "next/link";
import { useState } from "react";
import { AlertTriangle, CheckCircle2, Compass, Download, Lock, ReceiptText, ShieldCheck, Wallet } from "lucide-react";
import { Badge, Button, Card, CardTitle, EmptyState, Modal, PageHeader, Spinner } from "@/components/ui";
import { PaymentStatusBadge } from "@/components/dashboard/status-badges";
import { useToast } from "@/components/ui/toast";
import { usePayments } from "@/hooks/use-payments";
import { useCurrentUser } from "@/hooks/use-profile";
import { errorMessage } from "@/lib/api/client";
import { formatCurrency, formatDateTime } from "@/lib/utils";

export function PaymentsView() {
  const user = useCurrentUser();
  const toast = useToast();
  const { payments, paid, fee, eligibility, internship, pay: startPayment, downloadReceipt, certificateStatus, loading, error: loadError } = usePayments();
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [receiptId, setReceiptId] = useState<string | null>(null);

  if (loading) return <Spinner label="Loading payments" />;
  if (loadError && !internship)
    return <Card><EmptyState icon={<AlertTriangle className="h-6 w-6" />} title="Could not load payments" description={errorMessage(loadError)} /></Card>;

  if (!internship || !eligibility || !user)
    return (
      <div>
        <PageHeader title="Payments" />
        <Card><EmptyState icon={<Compass className="h-6 w-6" />} title="Nothing to pay yet" description="Enroll in an internship first." action={<Link href="/dashboard/domains" className="text-blue-600 hover:underline">Explore Domains</Link>} /></Card>
      </div>
    );

  const canPay = eligibility.eligible && !paid;
  const pay = async () => {
    setBusy(true); setError(null);
    const res = await startPayment();
    setBusy(false);
    if (res.ok) { setOpen(false); toast("Payment successful. Your certificate is being generated."); }
    else setError(res.error);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Payments" description="Manage your certificate payment and view receipts." />
      <Card>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <span className="w-fit rounded-xl bg-emerald-50 p-3 text-emerald-600"><ReceiptText className="h-7 w-7" aria-hidden /></span>
          <div className="flex-1">
            <h2 className="font-semibold">Certificate Fee Details</h2>
            <div className="mt-3 grid grid-cols-3 gap-3 text-sm">
              <div className="rounded-lg bg-slate-50 p-3"><p className="text-xs text-slate-500">Certificate Fee</p><p className="font-semibold">{formatCurrency(fee.base)}</p></div>
              <div className="rounded-lg bg-slate-50 p-3"><p className="text-xs text-slate-500">GST ({Math.round(fee.gstRate * 10000) / 100}%)</p><p className="font-semibold">{formatCurrency(fee.gst)}</p></div>
              <div className="rounded-lg bg-blue-50 p-3"><p className="text-xs text-blue-600">Total Amount</p><p className="font-bold text-blue-700">{formatCurrency(fee.total)}</p></div>
            </div>
          </div>
          <Button size="lg" disabled={!canPay} onClick={() => { setError(null); setOpen(true); }}>
            {paid ? <><CheckCircle2 className="h-4 w-4" aria-hidden /> Paid</> : <><Wallet className="h-4 w-4" aria-hidden /> Pay Now</>}
          </Button>
        </div>
        {!eligibility.eligible && (
          <div className="mt-4 flex gap-3 rounded-lg bg-amber-50 p-3 text-sm text-amber-800">
            <Lock className="h-5 w-5 shrink-0" aria-hidden />
            <div>You can make the payment after completing {eligibility.requiredPercent}% tasks.<br />Current Status: <strong className="text-red-600">Not Eligible Yet</strong>{" "}
              <span className="text-xs">(tasks {eligibility.tasksMet ? "✓" : "✗"} — <Link href="/dashboard/documents" className="underline">details</Link>)</span></div>
          </div>
        )}
        {paid && <p className="mt-4 text-sm text-emerald-700">Payment complete. Certificate status: {certificateStatus}. <Link href="/dashboard/documents" className="underline">View Documents</Link></p>}
      </Card>

      <Card>
        <CardTitle>Payment History</CardTitle>
        {payments.length === 0 ? (
          <EmptyState icon={<ReceiptText className="h-6 w-6" />} title="No payment history yet." description="Your payment transactions will appear here." />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-slate-50 text-xs text-slate-500"><tr><th scope="col" className="px-3 py-2 font-medium">Transaction ID</th><th scope="col" className="px-3 py-2 font-medium">Date</th><th scope="col" className="px-3 py-2 font-medium">Amount</th><th scope="col" className="px-3 py-2 font-medium">Method</th><th scope="col" className="px-3 py-2 font-medium">Status</th><th scope="col" className="px-3 py-2 font-medium">Receipt</th></tr></thead>
              <tbody className="divide-y divide-slate-100">
                {payments.map((p) => (
                  <tr key={p.id}>
                    <td className="px-3 py-3 font-mono text-xs">{p.transactionId} <Badge tone="slate" className="ml-1">{p.currency}</Badge></td>
                    <td className="px-3 py-3">{formatDateTime(p.createdAt)}</td>
                    <td className="px-3 py-3 font-medium">{formatCurrency(p.amount)}</td>
                    <td className="px-3 py-3">{p.method}</td>
                    <td className="px-3 py-3"><PaymentStatusBadge status={p.status} /></td>
                    <td className="px-3 py-3">
                      {p.status === "success" || p.status === "refunded" ? (
                        <Button size="sm" variant="outline" loading={receiptId === p.id} onClick={async () => {
                          setReceiptId(p.id);
                          const res = await downloadReceipt(p);
                          setReceiptId(null);
                          toast(res.ok ? "Receipt downloaded." : res.error, res.ok ? "success" : "error");
                        }}><Download className="h-3 w-3" aria-hidden /> Receipt</Button>
                      ) : <span className="text-xs text-slate-400">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={open} onClose={() => !busy && setOpen(false)} title="Checkout"
        footer={<><Button variant="outline" disabled={busy} onClick={() => setOpen(false)}>Cancel</Button><Button loading={busy} onClick={pay}>Pay {formatCurrency(fee.total)}</Button></>}>
        <div className="space-y-4">
          <div className="space-y-1 text-sm">
            <div className="flex justify-between"><span className="text-slate-500">Certificate Fee</span><span>{formatCurrency(fee.base)}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">GST ({Math.round(fee.gstRate * 10000) / 100}%)</span><span>{formatCurrency(fee.gst)}</span></div>
            <div className="flex justify-between border-t pt-2 font-semibold"><span>Total</span><span>{formatCurrency(fee.total)}</span></div>
          </div>
          <p className="text-sm text-slate-600">You&apos;ll complete the payment securely with Razorpay (UPI, cards, net banking and wallets).</p>
          {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <p className="flex items-center gap-1 text-xs text-slate-400"><ShieldCheck className="h-3 w-3" aria-hidden /> Card and UPI details are handled by Razorpay and never reach Infovance Technology.</p>
        </div>
      </Modal>
    </div>
  );
}
