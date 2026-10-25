"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Ban, Eye, Plus, ShieldCheck, Users } from "lucide-react";
import { Button, Field, Input, InfoRow, Modal, ProgressBar } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog, DataTable, DrawerSection, EmptyState, FilterBar, FilterSelect, PageHeader, Pagination, PersonCell, SearchInput, SideDrawer, StatusBadge, TableCard, type Column } from "@/components/admin/admin-ui";
import { useAdminData, usePagination, useSort, withQuery, type QueryProps } from "@/hooks/use-admin";
import { useDemoStore } from "@/store/demo-store";
import { formatCurrency, formatDate } from "@/lib/utils";
import type { User } from "@/types";

const studentSchema = z.object({
  fullName: z.string().trim().min(3, "Enter the full name (min 3 characters)").max(60),
  email: z.string().trim().min(1, "Email is required").email("Enter a valid email"),
  phone: z.string().trim().regex(/^\+?91?[ -]?[6-9]\d{9}$/, "Enter a valid 10-digit Indian mobile number"),
  college: z.string().trim().min(2, "College is required"),
  course: z.string().trim().min(2, "Course is required"),
  year: z.string().min(1, "Select a year"),
  city: z.string().trim().min(2, "City is required"),
});
type StudentValues = z.infer<typeof studentSchema>;

function AddStudentModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const addStudent = useDemoStore((s) => s.addStudent);
  const toast = useToast();
  const { register, handleSubmit, reset, setError, formState: { errors } } = useForm<StudentValues>({ resolver: zodResolver(studentSchema), defaultValues: { year: "" } });
  const submit = (v: StudentValues) => {
    const res = addStudent(v);
    if (!res.ok) { setError("email", { message: res.error }); return; }
    toast(`${v.fullName} added (demo). Account is pending verification.`);
    reset();
    onClose();
  };
  return (
    <Modal open={open} onClose={onClose} title="Add student (demo)" size="lg">
      <form onSubmit={handleSubmit(submit)} noValidate className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" required error={errors.fullName?.message}>{(id, d) => <Input id={id} aria-describedby={d} invalid={!!errors.fullName} {...register("fullName")} />}</Field>
        <Field label="Email" required error={errors.email?.message}>{(id, d) => <Input id={id} type="email" aria-describedby={d} invalid={!!errors.email} {...register("email")} />}</Field>
        <Field label="Phone" required error={errors.phone?.message}>{(id, d) => <Input id={id} aria-describedby={d} placeholder="+91 9876543210" invalid={!!errors.phone} {...register("phone")} />}</Field>
        <Field label="City" required error={errors.city?.message}>{(id, d) => <Input id={id} aria-describedby={d} invalid={!!errors.city} {...register("city")} />}</Field>
        <Field label="College" required error={errors.college?.message}>{(id, d) => <Input id={id} aria-describedby={d} invalid={!!errors.college} {...register("college")} />}</Field>
        <Field label="Course" required error={errors.course?.message}>{(id, d) => <Input id={id} aria-describedby={d} invalid={!!errors.course} {...register("course")} />}</Field>
        <Field label="Year" required error={errors.year?.message}>
          {(id, d) => (
            <select id={id} aria-describedby={d} {...register("year")} className="block h-10 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500">
              <option value="">Select year</option>
              {["1st Year", "2nd Year", "3rd Year", "4th Year", "Final Year"].map((y) => <option key={y}>{y}</option>)}
            </select>
          )}
        </Field>
        <div className="flex items-end justify-end gap-2 sm:col-span-2">
          <Button variant="outline" onClick={onClose}>Cancel</Button>
          <Button type="submit">Add student</Button>
        </div>
      </form>
    </Modal>
  );
}

function StudentsView({ initialQuery, openNew }: QueryProps) {
  const d = useAdminData();
  const setAccountStatus = useDemoStore((s) => s.setAccountStatus);
  const toast = useToast();
  const [q, setQ] = useState(initialQuery);
  const [domain, setDomain] = useState("all");
  const [status, setStatus] = useState("all");
  const [account, setAccount] = useState("all");
  const [viewId, setViewId] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<User | null>(null);
  const [adding, setAdding] = useState(openNew);

  const rows = useMemo(() => {
    const term = q.trim().toLowerCase();
    return d.students
      .map((u) => ({ user: u, enrollment: d.enrollmentByUser.get(u.id) }))
      .filter(({ user, enrollment }) =>
        (!term || [user.fullName, user.email, user.college].some((v) => v.toLowerCase().includes(term))) &&
        (domain === "all" || enrollment?.internship.domainId === domain) &&
        (status === "all" || (enrollment?.status ?? "not_enrolled") === status) &&
        (account === "all" || user.accountStatus === account),
      );
  }, [d, q, domain, status, account]);

  const sort = useSort(rows, "joined", {
    name: (r) => r.user.fullName,
    college: (r) => r.user.college,
    domain: (r) => r.enrollment?.domain?.name ?? "",
    joined: (r) => r.user.joinedAt,
  });
  const filterKey = [q, domain, status, account].join("|");
  const pg = usePagination(sort.sorted, filterKey);

  const viewed = viewId ? d.students.find((u) => u.id === viewId) : undefined;
  const viewedEnrollment = viewed ? d.enrollmentByUser.get(viewed.id) : undefined;
  const enrolledDomains = [...new Set(d.enrollments.map((e) => e.internship.domainId))].map((id) => d.domainById.get(id)).filter(Boolean);

  const columns: Column<(typeof rows)[number]>[] = [
    { key: "name", header: "Student", sortKey: "name", render: (r) => <PersonCell name={r.user.fullName} sub={r.user.email} /> },
    { key: "phone", header: "Phone", render: (r) => <span className="whitespace-nowrap text-slate-600">{r.user.phone}</span> },
    { key: "college", header: "College / Course", sortKey: "college", render: (r) => <div className="max-w-[220px]"><p className="truncate">{r.user.college}</p><p className="truncate text-xs text-slate-500">{r.user.course}</p></div> },
    { key: "domain", header: "Domain", sortKey: "domain", render: (r) => r.enrollment?.domain?.name ?? <span className="text-slate-400">—</span> },
    { key: "status", header: "Internship", render: (r) => <StatusBadge status={r.enrollment?.status ?? "not_enrolled"} /> },
    { key: "account", header: "Account", render: (r) => <StatusBadge status={r.user.accountStatus} /> },
    { key: "joined", header: "Registered", sortKey: "joined", render: (r) => <span className="whitespace-nowrap">{formatDate(r.user.joinedAt)}</span> },
    {
      key: "actions", header: "Actions", render: (r) => (
        <div className="flex gap-1">
          <Button size="sm" variant="ghost" onClick={() => setViewId(r.user.id)} aria-label={`View ${r.user.fullName}`}><Eye className="h-4 w-4" /></Button>
          <Button size="sm" variant="ghost" onClick={() => setConfirm(r.user)} aria-label={`${r.user.accountStatus === "suspended" ? "Unblock" : "Block"} ${r.user.fullName}`}>
            {r.user.accountStatus === "suspended" ? <ShieldCheck className="h-4 w-4 text-emerald-600" /> : <Ban className="h-4 w-4 text-red-600" />}
          </Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Students" description={`${d.students.length} registered students. Account status (login access) is separate from internship status.`} action={<Button onClick={() => setAdding(true)}><Plus className="h-4 w-4" aria-hidden /> Add Student</Button>} />
      <TableCard>
        <FilterBar active={filterKey !== "|all|all|all"} onReset={() => { setQ(""); setDomain("all"); setStatus("all"); setAccount("all"); }}>
          <SearchInput value={q} onChange={setQ} placeholder="Search name, email or college" />
          <FilterSelect label="Filter by domain" value={domain} onChange={setDomain} options={[{ value: "all", label: "All domains" }, ...enrolledDomains.map((x) => ({ value: x!.id, label: x!.name }))]} />
          <FilterSelect label="Filter by internship status" value={status} onChange={setStatus} options={[{ value: "all", label: "All internship statuses" }, ...["active", "completed", "pending", "cancelled", "not_enrolled"].map((s) => ({ value: s, label: s === "not_enrolled" ? "Not enrolled" : s[0].toUpperCase() + s.slice(1) }))]} />
          <FilterSelect label="Filter by account status" value={account} onChange={setAccount} options={[{ value: "all", label: "All accounts" }, { value: "active", label: "Active" }, { value: "pending_verification", label: "Pending verification" }, { value: "suspended", label: "Blocked" }]} />
        </FilterBar>
        <DataTable caption="Students" columns={columns} rows={pg.rows} rowKey={(r) => r.user.id} sort={sort} empty={<EmptyState icon={<Users className="h-5 w-5" />} title="No students match your filters" description="Try a different search term or clear the filters." />} />
        <Pagination {...pg} />
      </TableCard>

      <SideDrawer open={!!viewed} onClose={() => setViewId(null)} title={viewed?.fullName ?? "Student"}>
        {viewed && (
          <>
            <DrawerSection title="Profile">
              <dl className="divide-y divide-slate-100">
                <InfoRow label="Email" value={viewed.email} />
                <InfoRow label="Phone" value={viewed.phone} />
                <InfoRow label="College" value={viewed.college} />
                <InfoRow label="Course / Year" value={`${viewed.course} · ${viewed.year}`} />
                <InfoRow label="City" value={viewed.city || "—"} />
                <InfoRow label="Registered" value={formatDate(viewed.joinedAt)} />
                <InfoRow label="Account status" value={<StatusBadge status={viewed.accountStatus} />} />
              </dl>
            </DrawerSection>
            {viewedEnrollment ? (
              <>
                <DrawerSection title="Internship">
                  <dl className="divide-y divide-slate-100">
                    <InfoRow label="Intern ID" value={<span className="font-mono text-xs">{viewedEnrollment.internship.internId}</span>} />
                    <InfoRow label="Domain" value={viewedEnrollment.domain?.name} />
                    <InfoRow label="Duration" value={`${formatDate(viewedEnrollment.internship.startDate)} – ${formatDate(viewedEnrollment.internship.endDate)}`} />
                    <InfoRow label="Status" value={<StatusBadge status={viewedEnrollment.status} />} />
                    <InfoRow label="Offer letter" value={viewedEnrollment.offerLetter ? (viewedEnrollment.offerLetter.downloadedAt ? "Issued · downloaded" : "Issued · not downloaded") : "Not issued"} />
                  </dl>
                  <div className="mt-3">
                    <p className="mb-1 text-xs text-slate-500">{viewedEnrollment.progress.approved}/{viewedEnrollment.progress.total} tasks approved</p>
                    <ProgressBar value={viewedEnrollment.progress.percent} label="Task progress" />
                  </div>
                </DrawerSection>
                <DrawerSection title="Tasks">
                  <ul className="space-y-1.5 text-sm">
                    {viewedEnrollment.tasks.map((t) => <li key={t.id} className="flex items-center justify-between gap-2"><span className="truncate text-slate-700">{t.title}</span><StatusBadge status={t.status === "locked" ? "inactive" : t.status === "unlocked" ? "pending" : t.status} label={t.status === "locked" ? "Locked" : t.status === "unlocked" ? "Not submitted" : undefined} /></li>)}
                  </ul>
                </DrawerSection>
                <DrawerSection title="Payments & certificate">
                  {viewedEnrollment.payments.length === 0 ? <p className="text-sm text-slate-500">No payments yet.</p> : (
                    <ul className="space-y-1.5 text-sm">{viewedEnrollment.payments.map((p) => <li key={p.id} className="flex justify-between gap-2"><span className="font-mono text-xs text-slate-600">{p.transactionId}</span><span>{formatCurrency(p.amount)} <StatusBadge status={p.status} /></span></li>)}</ul>
                  )}
                  <p className="mt-3 text-sm">Certificate: <StatusBadge status={viewedEnrollment.certificate?.status ?? (viewedEnrollment.eligibility?.eligible ? (viewedEnrollment.paid ? "eligible" : "awaiting_payment") : "not_eligible")} /></p>
                </DrawerSection>
              </>
            ) : <p className="text-sm text-slate-500">This student has not enrolled in an internship yet.</p>}
          </>
        )}
      </SideDrawer>

      <ConfirmDialog
        open={!!confirm}
        onClose={() => setConfirm(null)}
        title={confirm?.accountStatus === "suspended" ? "Unblock student?" : "Block student?"}
        tone={confirm?.accountStatus === "suspended" ? "success" : "danger"}
        confirmLabel={confirm?.accountStatus === "suspended" ? "Unblock" : "Block"}
        message={confirm?.accountStatus === "suspended"
          ? <>Restore login access for <strong>{confirm?.fullName}</strong>? Their internship data is unchanged.</>
          : <>Block <strong>{confirm?.fullName}</strong>? They will not be able to sign in to the demo. Internship records are kept.</>}
        onConfirm={() => {
          if (!confirm) return;
          const next = confirm.accountStatus === "suspended" ? (confirm.emailVerified ? "active" : "pending_verification") : "suspended";
          setAccountStatus(confirm.id, next);
          toast(`${confirm.fullName} ${next === "suspended" ? "blocked" : "unblocked"} (demo).`);
          setConfirm(null);
        }}
      />
      <AddStudentModal open={adding} onClose={() => setAdding(false)} />
    </div>
  );
}

export const AdminStudentsView = withQuery(StudentsView);
