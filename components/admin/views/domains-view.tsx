"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, Layers, Pencil, Plus, Power } from "lucide-react";
import { Badge, Button, Card, Field, Input, InfoRow, Modal, Select, Textarea } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog, EmptyState, FilterBar, FilterSelect, PageHeader, Pagination, SearchInput, SideDrawer, DrawerSection, StatusBadge } from "@/components/admin/admin-ui";
import { domainCategories } from "@/data";
import { useAdminData, usePagination, withQuery, type QueryProps } from "@/hooks/use-admin";
import { useDemoStore } from "@/store/demo-store";
import type { Domain, DomainCategory } from "@/types";

const domainSchema = z.object({
  name: z.string().trim().min(3, "Name must be at least 3 characters").max(50, "Keep it under 50 characters"),
  code: z.string().trim().toUpperCase().regex(/^[A-Z]{2,4}$/, "Use 2–4 uppercase letters, e.g. WD"),
  category: z.enum(domainCategories as [DomainCategory, ...DomainCategory[]], { message: "Select a category" }),
  description: z.string().trim().min(20, "Description must be at least 20 characters").max(300),
  outcomes: z.string().trim().min(3, "Add at least one learning outcome"),
});
type DomainValues = z.input<typeof domainSchema>;

function DomainForm({ initial, onDone }: { initial?: Domain; onDone: () => void }) {
  const saveDomain = useDemoStore((s) => s.saveDomain);
  const toast = useToast();
  const { register, handleSubmit, setError, formState: { errors } } = useForm<DomainValues>({
    resolver: zodResolver(domainSchema),
    defaultValues: initial
      ? { name: initial.name, code: initial.code, category: initial.category, description: initial.description, outcomes: initial.learningOutcomes.join("\n") }
      : { category: undefined },
  });
  const submit = (v: DomainValues) => {
    const parsed = domainSchema.parse(v);
    const id = initial?.id ?? parsed.name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "");
    const res = saveDomain({
      id,
      code: parsed.code,
      name: parsed.name,
      category: parsed.category,
      description: parsed.description,
      learningOutcomes: parsed.outcomes.split("\n").map((s) => s.trim()).filter(Boolean),
      durations: initial?.durations ?? [1, 2, 3, 6],
      popular: initial?.popular,
      active: initial?.active ?? true,
    });
    if (!res.ok) { setError("name", { message: res.error }); return; }
    toast(initial ? "Domain updated (demo)." : "Domain added (demo).");
    onDone();
  };
  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2"><Field label="Domain name" required error={errors.name?.message}>{(id, d) => <Input id={id} aria-describedby={d} invalid={!!errors.name} {...register("name")} />}</Field></div>
        <Field label="Code" required error={errors.code?.message}>{(id, d) => <Input id={id} aria-describedby={d} maxLength={4} className="uppercase" invalid={!!errors.code} {...register("code")} />}</Field>
      </div>
      <Field label="Category" required error={errors.category?.message}>
        {(id, d) => <Select id={id} aria-describedby={d} invalid={!!errors.category} {...register("category")}><option value="">Select category</option>{domainCategories.map((c) => <option key={c}>{c}</option>)}</Select>}
      </Field>
      <Field label="Description" required error={errors.description?.message}>{(id, d) => <Textarea id={id} aria-describedby={d} rows={3} invalid={!!errors.description} {...register("description")} />}</Field>
      <Field label="Learning outcomes" required hint="One per line" error={errors.outcomes?.message}>{(id, d) => <Textarea id={id} aria-describedby={d} rows={4} invalid={!!errors.outcomes} {...register("outcomes")} />}</Field>
      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
        <Button variant="outline" onClick={onDone}>Cancel</Button>
        <Button type="submit">{initial ? "Save changes" : "Add domain"}</Button>
      </div>
    </form>
  );
}

function DomainsView({ initialQuery, openNew }: QueryProps) {
  const d = useAdminData();
  const setDomainActive = useDemoStore((s) => s.setDomainActive);
  const toast = useToast();
  const [q, setQ] = useState(initialQuery);
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [editing, setEditing] = useState<Domain | "new" | null>(openNew ? "new" : null);
  const [viewing, setViewing] = useState<string | null>(null);
  const [toggle, setToggle] = useState<Domain | null>(null);

  const stats = useMemo(() => {
    const m = new Map<string, { students: number; tasks: number }>();
    d.domains.forEach((x) => m.set(x.id, { students: 0, tasks: 0 }));
    d.enrollments.forEach((e) => { const s = m.get(e.internship.domainId); if (s) s.students++; });
    d.adminTasks.forEach((t) => { if (t.domainId) { const s = m.get(t.domainId); if (s) s.tasks++; } });
    return m;
  }, [d]);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return d.domains.filter((x) =>
      (!term || x.name.toLowerCase().includes(term) || x.code.toLowerCase().includes(term) || x.description.toLowerCase().includes(term)) &&
      (category === "all" || x.category === category) &&
      (status === "all" || (x.active !== false ? "active" : "inactive") === status),
    );
  }, [d.domains, q, category, status]);
  const key = [q, category, status].join("|");
  const pg = usePagination(filtered, key, 9);
  const viewed = viewing ? d.domains.find((x) => x.id === viewing) : undefined;

  return (
    <div>
      <PageHeader title="Domains" description={`${d.domains.length} internship domains · ${d.domains.filter((x) => x.active !== false).length} active`} action={<Button onClick={() => setEditing("new")}><Plus className="h-4 w-4" aria-hidden /> Add Domain</Button>} />
      <FilterBar active={key !== "|all|all"} onReset={() => { setQ(""); setCategory("all"); setStatus("all"); }}>
        <SearchInput value={q} onChange={setQ} placeholder="Search domains" />
        <FilterSelect label="Filter by category" value={category} onChange={setCategory} options={[{ value: "all", label: "All categories" }, ...domainCategories.map((c) => ({ value: c, label: c }))]} />
        <FilterSelect label="Filter by status" value={status} onChange={setStatus} options={[{ value: "all", label: "All statuses" }, { value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }]} />
      </FilterBar>
      {pg.rows.length === 0 ? (
        <Card><EmptyState icon={<Layers className="h-5 w-5" />} title="No domains found" description="Adjust the search or filters." /></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {pg.rows.map((x) => {
            const s = stats.get(x.id) ?? { students: 0, tasks: 0 };
            const active = x.active !== false;
            return (
              <Card key={x.id} className="flex flex-col">
                <div className="flex items-start gap-3">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-blue-50 text-sm font-bold text-blue-700" aria-hidden>{x.code}</span>
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-slate-900">{x.name}</p>
                    <p className="text-xs text-slate-500">{x.category}</p>
                  </div>
                  <StatusBadge status={active ? "active" : "inactive"} />
                </div>
                <p className="mt-3 line-clamp-2 flex-1 text-sm text-slate-600">{x.description}</p>
                <div className="mt-3 flex gap-2 text-xs"><Badge tone="blue">{s.students} students</Badge><Badge tone="purple">{s.tasks} tasks</Badge></div>
                <div className="mt-4 flex gap-1 border-t border-slate-100 pt-3">
                  <Button size="sm" variant="ghost" onClick={() => setViewing(x.id)}><Eye className="h-4 w-4" aria-hidden /> View</Button>
                  <Button size="sm" variant="ghost" onClick={() => setEditing(x)}><Pencil className="h-4 w-4" aria-hidden /> Edit</Button>
                  <Button size="sm" variant="ghost" className={active ? "text-red-600" : "text-emerald-600"} onClick={() => setToggle(x)}><Power className="h-4 w-4" aria-hidden /> {active ? "Deactivate" : "Activate"}</Button>
                </div>
              </Card>
            );
          })}
        </div>
      )}
      <Pagination {...pg} />

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing === "new" ? "Add domain" : "Edit domain"} size="lg">
        {editing !== null && <DomainForm initial={editing === "new" ? undefined : editing} onDone={() => setEditing(null)} />}
      </Modal>

      <SideDrawer open={!!viewed} onClose={() => setViewing(null)} title={viewed?.name ?? "Domain"}>
        {viewed && (
          <>
            <DrawerSection title="Details">
              <dl className="divide-y divide-slate-100">
                <InfoRow label="Code" value={viewed.code} />
                <InfoRow label="Category" value={viewed.category} />
                <InfoRow label="Status" value={<StatusBadge status={viewed.active !== false ? "active" : "inactive"} />} />
                <InfoRow label="Enrolled students" value={stats.get(viewed.id)?.students ?? 0} />
                <InfoRow label="Linked tasks" value={stats.get(viewed.id)?.tasks ?? 0} />
                <InfoRow label="Durations" value={viewed.durations.map((m) => `${m}m`).join(", ")} />
              </dl>
            </DrawerSection>
            <DrawerSection title="Description"><p className="text-sm text-slate-600">{viewed.description}</p></DrawerSection>
            <DrawerSection title="Learning outcomes"><ul className="list-disc space-y-1 pl-5 text-sm text-slate-600">{viewed.learningOutcomes.map((o) => <li key={o}>{o}</li>)}</ul></DrawerSection>
            <DrawerSection title="Tasks">
              <ul className="space-y-1 text-sm">{d.adminTasks.filter((t) => t.domainId === viewed.id).sort((a, b) => a.order - b.order).map((t) => <li key={t.id} className="flex justify-between gap-2"><span>{t.title}</span><StatusBadge status={t.active ? "active" : "inactive"} /></li>)}</ul>
            </DrawerSection>
          </>
        )}
      </SideDrawer>

      <ConfirmDialog
        open={!!toggle}
        onClose={() => setToggle(null)}
        title={toggle?.active !== false ? "Deactivate domain?" : "Activate domain?"}
        tone={toggle?.active !== false ? "danger" : "success"}
        confirmLabel={toggle?.active !== false ? "Deactivate" : "Activate"}
        message={toggle?.active !== false
          ? <><strong>{toggle?.name}</strong> will be hidden from new enrollments (demo). Existing {stats.get(toggle?.id ?? "")?.students ?? 0} enrollment(s) are not affected.</>
          : <><strong>{toggle?.name}</strong> will be available for new enrollments again (demo).</>}
        onConfirm={() => {
          if (!toggle) return;
          setDomainActive(toggle.id, toggle.active === false);
          toast(`${toggle.name} ${toggle.active === false ? "activated" : "deactivated"} (demo).`);
          setToggle(null);
        }}
      />
    </div>
  );
}

export const AdminDomainsView = withQuery(DomainsView);
