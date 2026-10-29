"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, Clock, CreditCard, Download, Eye, IndianRupee, RotateCcw, XCircle } from "lucide-react";
import { InfoRow } from "@/components/ui";
import { Button } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog, DataTable, DateFilter, DrawerSection, EmptyState, FilterBar, FilterSelect, LoadingState, PageHeader, Pagination, PersonCell, SearchInput, SideDrawer, StatCard, StatusBadge, TableCard, type Column } from "@/components/admin/admin-ui";
import { useDebounced, useServerTable, withQuery, type QueryProps } from "@/hooks/use-admin";
import { errorMessage } from "@/lib/api/client";
import { adminApi, fileApi } from "@/lib/api/endpoints";
import { mapPayment, num, paymentStatusToApi } from "@/lib/api/mappers";
import { invalidate, useQuery } from "@/lib/api/query";
import type { ApiPayment } from "@/lib/api/types";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import type { Payment, PaymentStatus } from "@/types";

type Row = Payment & { name: string; email: string; internId: string };
const toRow = (p: ApiPayment): Row => ({ ...mapPayment(p), name: p.user?.name ?? "Unknown", email: p.user?.email ?? "", internId: p.enrollment?.internId ?? "—" });

function PaymentsView({ initialQuery }: QueryProps) {
  const toast = useToast();
  const [q, setQ] = useState(initialQuery);
  const [status, setStatus] = useState("all");
  const [from, setFrom] = useState("");
  const [to, setTo] = useState("");
  const [viewId, setViewId] = useState<string | null>(null);
  const [refundId, setRefundId] = useState<string | null>(null);
  const search = useDebounced(q.trim());

  const table = useServerTable("payments", adminApi.payments, {
    search: search || undefined,
    status: status === "all" ? undefined : paymentStatusToApi[status as PaymentStatus],
    from: from || undefined,
    to: to || undefined,
  }, { sortKey: "date", dir: "desc", sortMap: { date: "createdAt", amount: "totalAmount" } });
  const rows = useMemo(() => table.items.map(toRow), [table.items]);
  const { sort, pg } = table;
  const key = [q, status, from, to].join("|");
  const internIdOf = (p: Row) => p.internId;

  const dist = useQuery(`admin:reports:overview:payments:${from}:${to}`, () => adminApi.reportsOverview({ from: from || "2000-01-01", to: to || undefined }));
  const byStatus = (s: string) => dist.data?.paymentStatus.rows.find((r) => r.status === s);
  const totals = {
    revenue: num(byStatus("PAID")?.totalAmount),
    success: byStatus("PAID")?.count ?? 0,
    pending: byStatus("CREATED")?.count ?? 0,
    failed: byStatus("FAILED")?.count ?? 0,
    refunded: num(byStatus("REFUNDED")?.totalAmount),
  };
  const detail = useQuery(viewId ? `admin:payment:${viewId}` : null, () => adminApi.payment(viewId!));
  const viewed = detail.data ? toRow(detail.data) : undefined;
  const refunding = refundId ? (rows.find((p) => p.id === refundId) ?? (viewed?.id === refundId ? viewed : undefined)) : undefined;

  const receipt = async (p: Payment) => {
    try {
      await fileApi.receipt(p.id, p.orderId);
      toast("Receipt downloaded.");
    } catch (e) {
      toast(errorMessage(e), "error");
    }
  };

  const columns: Column<Row>[] = [
    { key: "name", header: "Student", render: (p) => <PersonCell name={p.name} sub={internIdOf(p)} /> },
    { key: "id", header: "Payment ID", render: (p) => <div><p className="font-mono text-xs">{p.id}</p><p className="font-mono text-[11px] text-slate-400">{p.transactionId}</p></div> },
    { key: "amount", header: "Amount", sortKey: "amount", render: (p) => <span className="whitespace-nowrap font-medium">{formatCurrency(p.amount)} <span className="text-xs text-slate-400">{p.currency ?? "INR"}</span></span> },
    { key: "purpose", header: "Purpose", render: (p) => <span className="text-slate-600">{p.purpose}</span> },
    { key: "date", header: "Date", sortKey: "date", render: (p) => <span className="whitespace-nowrap text-xs">{formatDateTime(p.createdAt)}</span> },
    { key: "status", header: "Status", render: (p) => <StatusBadge status={p.status} /> },
    {
      key: "actions", header: "Actions", render: (p) => (
        <div className="flex gap-1">
          <Button size="sm" variant="ghost" onClick={() => setViewId(p.id)} aria-label={`View payment ${p.id}`}><Eye className="h-4 w-4" /></Button>
          {(p.status === "success" || p.status === "refunded") && <Button size="sm" variant="ghost" onClick={() => void receipt(p)} aria-label={`Download receipt ${p.id}`}><Download className="h-4 w-4" /></Button>}
          {p.status === "success" && <Button size="sm" variant="ghost" onClick={() => setRefundId(p.id)} aria-label={`Refund ${p.id}`}><RotateCcw className="h-4 w-4 text-purple-600" /></Button>}
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Payments" description="Certificate fee payments processed through Razorpay." />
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
        {table.loading ? <LoadingState label="Loading payments" /> : table.error ? <EmptyState icon={<CreditCard className="h-5 w-5" />} title="Could not load payments" description={errorMessage(table.error)} /> : <DataTable caption="Payments" columns={columns} rows={rows} rowKey={(p) => p.id} sort={sort} empty={<EmptyState icon={<CreditCard className="h-5 w-5" />} title="No payments match your filters" />} />}
        <Pagination {...pg} />
      </TableCard>

      <SideDrawer open={!!viewId} onClose={() => setViewId(null)} title="Payment details" footer={viewed && (viewed.status === "success" || viewed.status === "refunded") ? <Button variant="outline" onClick={() => void receipt(viewed)}><Download className="h-4 w-4" aria-hidden /> Download receipt</Button> : undefined}>
        {viewId && detail.loading && <LoadingState label="Loading payment" />}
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
                <InfoRow label="Name" value={viewed.name} />
                <InfoRow label="Email" value={viewed.email} />
                <InfoRow label="Intern ID" value={<span className="font-mono text-xs">{internIdOf(viewed)}</span>} />
              </dl>
            </DrawerSection>
            {viewed.status === "refunded" && <p className="rounded-lg bg-purple-50 p-3 text-sm text-purple-800">Refunded on {formatDateTime(viewed.refundedAt)}. Any certificate issued for this payment was revoked.</p>}
          </>
        )}
      </SideDrawer>

      <ConfirmDialog
        open={!!refunding}
        onClose={() => setRefundId(null)}
        title="Refund payment?"
        tone="danger"
        confirmLabel="Refund"
        requireReason
        reasonLabel="Refund reason"
        message={<>Refund <strong>{refunding?.transactionId}</strong> ({refunding ? formatCurrency(refunding.amount) : ""}) via Razorpay? <strong>The certificate issued for this payment will be revoked.</strong></>}
        onConfirm={async (reason) => {
          if (!refunding) return;
          try {
            await adminApi.refund(refunding.id, reason);
            invalidate("admin:");
            toast("Payment refunded.");
          } catch (e) {
            toast(errorMessage(e), "error");
          }
          setRefundId(null);
        }}
      />
    </div>
  );
}

export const AdminPaymentsView = withQuery(PaymentsView);
