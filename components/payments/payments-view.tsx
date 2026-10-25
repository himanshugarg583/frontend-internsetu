"use client";

import Link from "next/link";
import { useState } from "react";
import { CheckCircle2, Compass, Download, Lock, ReceiptText, ShieldCheck, Wallet } from "lucide-react";
import { Badge, Button, Card, CardTitle, DemoBanner, EmptyState, Modal, PageHeader } from "@/components/ui";
import { PaymentStatusBadge } from "@/components/dashboard/status-badges";
import { useToast } from "@/components/ui/toast";
import { paymentMethods } from "@/data";
import { usePayments } from "@/hooks/use-payments";
import { useCurrentUser } from "@/hooks/use-profile";
import { downloadReceipt } from "@/lib/documents";
import { cn, formatCurrency, formatDateTime } from "@/lib/utils";

export function PaymentsView() {
  const user = useCurrentUser();
  const toast = useToast();
  const { payments, paid, fee, eligibility, internship, payDemo, certificateStatus } = usePayments();
  const [open, setOpen] = useState(false);
  const [method, setMethod] = useState<string>(paymentMethods[0]);
  const [fail, setFail] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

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
    const res = await payDemo(internship.id, method, fail);
    setBusy(false);
    if (res.ok) { setOpen(false); toast("Demo payment successful — no real money charged."); }
    else setError(res.error);
  };

  return (
    <div className="space-y-6">
      <PageHeader title="Payments" description="Manage your certificate payment and view receipts." />
      <DemoBanner>Demo Payment — No real money charged. No payment gateway is integrated.</DemoBanner>
      <Card>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
          <span className="w-fit rounded-xl bg-emerald-50 p-3 text-emerald-600"><ReceiptText className="h-7 w-7" aria-hidden /></span>
          <div className="flex-1">
            <h2 className="font-semibold">Certificate Fee Details</h2>
            <div className="mt-3 grid grid-cols-3 gap-3 text-sm">
              <div className="rounded-lg bg-slate-50 p-3"><p className="text-xs text-slate-500">Certificate Fee</p><p className="font-semibold">{formatCurrency(fee.base)}</p></div>
              <div className="rounded-lg bg-slate-50 p-3"><p className="text-xs text-slate-500">GST ({fee.gstRate * 100}%)</p><p className="font-semibold">{formatCurrency(fee.gst)}</p></div>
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
            <div>You can make the payment after completing 50% tasks and the internship end date.<br />Current Status: <strong className="text-red-600">Not Eligible Yet</strong>{" "}
              <span className="text-xs">(tasks {eligibility.tasksMet ? "✓" : "✗"}, end date {eligibility.endMet ? "✓" : "✗"} — <Link href="/dashboard/documents" className="underline">demo controls</Link>)</span></div>
          </div>
        )}
        {paid && <p className="mt-4 text-sm text-emerald-700">Payment complete (demo). Certificate status: {certificateStatus}. <Link href="/dashboard/documents" className="underline">View Documents</Link></p>}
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
                    <td className="px-3 py-3 font-mono text-xs">{p.transactionId} <Badge tone="amber" className="ml-1">Demo</Badge></td>
                    <td className="px-3 py-3">{formatDateTime(p.createdAt)}</td>
                    <td className="px-3 py-3 font-medium">{formatCurrency(p.amount)}</td>
                    <td className="px-3 py-3">{p.method}</td>
                    <td className="px-3 py-3"><PaymentStatusBadge status={p.status} /></td>
                    <td className="px-3 py-3">
                      {p.status === "success" ? <Button size="sm" variant="outline" onClick={() => { downloadReceipt(user, p); toast("Demo receipt downloaded."); }}><Download className="h-3 w-3" aria-hidden /> Receipt</Button> : <span className="text-xs text-slate-400">—</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      <Modal open={open} onClose={() => !busy && setOpen(false)} title="Demo Checkout"
        footer={<><Button variant="outline" disabled={busy} onClick={() => setOpen(false)}>Cancel</Button><Button loading={busy} onClick={pay}>Pay {formatCurrency(fee.total)} (Demo)</Button></>}>
        <div className="space-y-4">
          <div className="rounded-lg border-2 border-amber-300 bg-amber-50 p-3 text-center text-sm font-semibold text-amber-800">Demo Payment — No real money charged</div>
          <div className="space-y-1 text-sm">
            <div className="flex justify-between"><span className="text-slate-500">Certificate Fee</span><span>{formatCurrency(fee.base)}</span></div>
            <div className="flex justify-between"><span className="text-slate-500">GST (18%)</span><span>{formatCurrency(fee.gst)}</span></div>
            <div className="flex justify-between border-t pt-2 font-semibold"><span>Total</span><span>{formatCurrency(fee.total)}</span></div>
          </div>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Simulated payment method</legend>
            <div className="grid grid-cols-3 gap-2">
              {paymentMethods.map((m) => (
                <label key={m} className={cn("cursor-pointer rounded-lg border p-3 text-center text-sm", method === m ? "border-blue-600 bg-blue-50 text-blue-700" : "border-slate-200")}>
                  <input type="radio" name="method" value={m} checked={method === m} onChange={() => setMethod(m)} className="sr-only" />{m}
                </label>
              ))}
            </div>
          </fieldset>
          <label className="flex items-center gap-2 text-xs text-slate-600"><input type="checkbox" checked={fail} onChange={(e) => setFail(e.target.checked)} className="h-4 w-4" /> Simulate a failed payment</label>
          {error && <p role="alert" className="rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
          <p className="flex items-center gap-1 text-xs text-slate-400"><ShieldCheck className="h-3 w-3" aria-hidden /> No card or UPI details are collected.</p>
        </div>
      </Modal>
    </div>
  );
}
