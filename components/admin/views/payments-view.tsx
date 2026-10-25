"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Clock, CreditCard, Download, Eye, IndianRupee, RotateCcw, XCircle } from "lucide-react";
import { Button, DemoBanner, InfoRow } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog, DataTable, DateFilter, DrawerSection, EmptyState, FilterBar, FilterSelect, PageHeader, Pagination, PersonCell, SearchInput, SideDrawer, StatCard, StatusBadge, TableCard, type Column } from "@/components/admin/admin-ui";
import { useAdminData, usePagination, useSort, withQuery, type QueryProps } from "@/hooks/use-admin";
import { inDateRange, revenueOf } from "@/lib/admin-selectors";
import { downloadReceipt } from "@/lib/documents";
import { useDemoStore } from "@/store/demo-store";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import type { Payment } from "@/types";

function PaymentsView({ initialQuery }: QueryProps) {
  const d = useAdminData();
  const refund = useDemoStore((s) => s.refundPayment);
  const toast = useToast();
  const [q, setQ] = useState(initialQuery);
  const [status, setStatus] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [viewId, setViewId] = useState<string | null>(null);
  const [refundId, setRefundId] = useState<string | null>(null);

  const internIdOf = (p: Payment) => (p.internshipId ? d.enrollmentById.get(p.internshipId) : d.enrollmentByUser.get(p.userId))?.internship.internId ?? "—";

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return d.payments.filter((p) =>
      (!term || p.id.toLowerCase().includes(term) || p.transactionId.toLowerCase().includes(term) || (d.userById.get(p.userId)?.fullName.toLowerCase().includes(term) ?? false)) &&
      (status === "all" || p.status === status) &&
      inDateRange(p.createdAt, from, to),
    );
  }, [d, q, status, from, to]);
  const sort = useSort(rows, "date", { name: (p) => d.userById.get(p.userId)?.fullName ?? "", amount: (p) => p.amount, date: (p) => p.createdAt });
  const key = [q, status, from, to].join("|");
  const pg = usePagination(sort.sorted, key);

  const totals = {
    revenue: revenueOf(rows),
    success: rows.filter((p) => p.status === "success").length,
    pending: rows.filter((p) => p.status === "pending").length,
    failed: rows.filter((p) => p.status === "failed").length,
    refunded: rows.filter((p) => p.status === "refunded").reduce((s, p) => s + p.amount, 0),
  };
  const viewed = viewId ? d.payments.find((p) => p.id === viewId) : undefined;
  const refunding = refundId ? d.payments.find((p) => p.id === refundId) : undefined;

  const receipt = (p: Payment) => {
    const u = d.userById.get(p.userId);
    if (!u) return;
    downloadReceipt(u, p);
    toast("Demo receipt generated locally.", "info");
  };

  const columns: Column<Payment>[] = [
    { key: "name", header: "Student", sortKey: "name", render: (p) => <PersonCell name={d.userById.get(p.userId)?.fullName ?? "Unknown"} sub={internIdOf(p)} /> },
    { key: "id", header: "Payment ID", render: (p) => <div><p className="font-mono text-xs">{p.id}</p><p className="font-mono text-[11px] text-slate-400">{p.transactionId}</p></div> },
    { key: "amount", header: "Amount", sortKey: "amount", render: (p) => <span className="whitespace-nowrap font-medium">{formatCurrency(p.amount)} <span className="text-xs text-slate-400">{p.currency ?? "INR"}</span></span> },
    { key: "purpose", header: "Purpose", render: (p) => <span className="text-slate-600">{p.purpose}</span> },
    { key: "date", header: "Date", sortKey: "date", render: (p) => <span className="whitespace-nowrap text-xs">{formatDateTime(p.createdAt)}</span> },
    { key: "status", header: "Status", render: (p) => <StatusBadge status={p.status} /> },
    {
      key: "actions", header: "Actions", render: (p) => (
        <div className="flex gap-1">
          <Button size="sm" variant="ghost" onClick={() => setViewId(p.id)} aria-label={`View payment ${p.id}`}><Eye className="h-4 w-4" /></Button>
          {(p.status === "success" || p.status === "refunded") && <Button size="sm" variant="ghost" onClick={() => receipt(p)} aria-label={`Download receipt ${p.id}`}><Download className="h-4 w-4" /></Button>}
          {p.status === "success" && <Button size="sm" variant="ghost" onClick={() => setRefundId(p.id)} aria-label={`Simulate refund ${p.id}`}><RotateCcw className="h-4 w-4 text-purple-600" /></Button>}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Payments" description="Certificate fee payments (demo records). No payment gateway is connected." />
      <DemoBanner className="mb-4">All payments and refunds on this page are simulated. No real money is charged or refunded and no gateway (Razorpay/Cashfree) is integrated.</DemoBanner>
      <div className="mb-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Net revenue (filtered)" value={formatCurrency(totals.revenue)} icon={<IndianRupee className="h-5 w-5" />} tone="purple" hint={`${formatCurrency(totals.refunded)} refunded`} />
        <StatCard label="Successful" value={totals.success} icon={<CheckCircle2 className="h-5 w-5" />} tone="green" />
        <StatCard label="Pending" value={totals.pending} icon={<Clock className="h-5 w-5" />} tone="amber" />
        <StatCard label="Failed" value={totals.failed} icon={<XCircle className="h-5 w-5" />} tone="red" />
      </div>
      <TableCard>
        <FilterBar active={key !== "|all||"} onReset={() => { setQ(""); setStatus("all"); setFrom(""); setTo(""); }}>
          <SearchInput value={q} onChange={setQ} placeholder="Search student or payment ID" />
          <FilterSelect label="Filter by status" value={status} onChange={setStatus} options={[{ value: "all", label: "All statuses" }, { value: "success", label: "Successful" }, { value: "pending", label: "Pending" }, { value: "failed", label: "Failed" }, { value: "refunded", label: "Refunded" }]} />
          <DateFilter label="From" value={from} onChange={setFrom} />
          <DateFilter label="to" value={to} onChange={setTo} />
        </FilterBar>
        <DataTable caption="Payments" columns={columns} rows={pg.rows} rowKey={(p) => p.id} sort={sort} empty={<EmptyState icon={<CreditCard className="h-5 w-5" />} title="No payments match your filters" />} />
        <Pagination {...pg} />
      </TableCard>

      <SideDrawer open={!!viewed} onClose={() => setViewId(null)} title="Payment details" footer={viewed && (viewed.status === "success" || viewed.status === "refunded") ? <Button variant="outline" onClick={() => receipt(viewed)}><Download className="h-4 w-4" aria-hidden /> Download demo receipt</Button> : undefined}>
        {viewed && (
          <>
            <DrawerSection title="Transaction">
              <dl className="divide-y divide-slate-100">
                <InfoRow label="Payment ID" value={<span className="font-mono text-xs">{viewed.id}</span>} />
                <InfoRow label="Transaction ref." value={<span className="font-mono text-xs">{viewed.transactionId}</span>} />
                <InfoRow label="Status" value={<StatusBadge status={viewed.status} />} />
                <InfoRow label="Purpose" value={viewed.purpose} />
                <InfoRow label="Method" value={viewed.method} />
                <InfoRow label="Date" value={formatDateTime(viewed.createdAt)} />
              </dl>
            </DrawerSection>
            <DrawerSection title="Amount">
              <dl className="divide-y divide-slate-100">
                <InfoRow label="Base fee" value={formatCurrency(viewed.base)} />
                <InfoRow label="GST" value={formatCurrency(viewed.gst)} />
                <InfoRow label={`Total (${viewed.currency ?? "INR"})`} value={formatCurrency(viewed.amount)} />
              </dl>
            </DrawerSection>
            <DrawerSection title="Student">
              <dl className="divide-y divide-slate-100">
                <InfoRow label="Name" value={d.userById.get(viewed.userId)?.fullName} />
                <InfoRow label="Email" value={d.userById.get(viewed.userId)?.email} />
                <InfoRow label="Intern ID" value={<span className="font-mono text-xs">{internIdOf(viewed)}</span>} />
              </dl>
            </DrawerSection>
            {viewed.status === "refunded" && <p className="rounded-lg bg-purple-50 p-3 text-sm text-purple-800">Simulated refund on {formatDateTime(viewed.refundedAt)} — {viewed.refundReason}</p>}
          </>
        )}
      </SideDrawer>

      <ConfirmDialog
        open={!!refunding}
        onClose={() => setRefundId(null)}
        title="Simulate refund?"
        tone="danger"
        confirmLabel="Mark as refunded (demo)"
        requireReason
        reasonLabel="Refund reason"
        message={<>Mark <strong>{refunding?.id}</strong> ({refunding ? formatCurrency(refunding.amount) : ""}) as refunded in local demo data. <strong>No real refund will be processed.</strong></>}
        onConfirm={(reason) => {
          if (!refunding) return;
          const res = refund(refunding.id, reason);
          toast(res.ok ? "Payment marked as refunded (simulation only)." : res.error, res.ok ? "success" : "error");
          setRefundId(null);
        }}
      />
    </div>
  );
}

export const AdminPaymentsView = withQuery(PaymentsView);
