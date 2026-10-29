"use client";

import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, Layers, Pencil, Plus, Power } from "lucide-react";
import { Badge, Button, Card, Field, Input, InfoRow, Modal, Textarea } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog, EmptyState, FilterBar, FilterSelect, LoadingState, PageHeader, Pagination, SearchInput, SideDrawer, DrawerSection, StatusBadge } from "@/components/admin/admin-ui";
import { useAdminDomains, usePagination, withQuery, type QueryProps } from "@/hooks/use-admin";
import { useConfig } from "@/hooks/use-internship";
import { errorMessage } from "@/lib/api/client";
import { adminApi } from "@/lib/api/endpoints";
import { joinDomainDescription, mapAdminTask } from "@/lib/api/mappers";
import { invalidate, useQuery } from "@/lib/api/query";
import type { Domain } from "@/types";

const slugify = (name: string) => name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, "").slice(0, 80);

const domainSchema = z.object({
  name: z.string().trim().min(3, "Name must be at least 3 characters").max(50, "Keep it under 50 characters"),
  slug: z.string().trim().toLowerCase().regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "Use lowercase letters, numbers and dashes, e.g. web-development").max(80),
  category: z.string().trim().min(2, "Enter a category").max(80),
  description: z.string().trim().min(20, "Description must be at least 20 characters").max(1500),
  outcomes: z.string().trim().min(3, "Add at least one learning outcome"),
});
type DomainValues = z.input<typeof domainSchema>;

function DomainForm({ initial, categories, onDone }: { initial?: Domain; categories: string[]; onDone: () => void }) {
  const toast = useToast();
  const { register, handleSubmit, setError, setValue, getValues, formState: { errors, isSubmitting } } = useForm<DomainValues>({
    resolver: zodResolver(domainSchema),
    defaultValues: initial
      ? { name: initial.name, slug: initial.slug, category: initial.category, description: initial.description, outcomes: initial.learningOutcomes.join("\n") }
      : { category: "", slug: "" },
  });
  const submit = async (v: DomainValues) => {
    const parsed = domainSchema.parse(v);
    const body = {
      name: parsed.name,
      slug: parsed.slug,
      category: parsed.category,
      description: joinDomainDescription(parsed.description, parsed.outcomes.split("\n").map((s) => s.trim()).filter(Boolean)),
    };
    try {
      if (initial) await adminApi.updateDomain(initial.id, body);
      else await adminApi.createDomain(body);
    } catch (e) {
      setError(/slug/i.test(errorMessage(e)) ? "slug" : "name", { message: errorMessage(e) });
      return;
    }
    invalidate("admin:domains", "domains:", "admin:stats");
    toast(initial ? "Domain updated." : "Domain added.");
    onDone();
  };
  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2"><Field label="Domain name" required error={errors.name?.message}>{(id, d) => <Input id={id} aria-describedby={d} invalid={!!errors.name} {...register("name")} />}</Field></div>
        <Field label="Slug" required error={errors.slug?.message}>{(id, d) => <Input id={id} aria-describedby={d} maxLength={80} invalid={!!errors.slug} {...register("slug")} onFocus={() => { if (!getValues("slug")) setValue("slug", slugify(getValues("name") ?? "")); }} />}</Field>
      </div>
      <Field label="Category" required error={errors.category?.message}>
        {(id, d) => <><Input id={id} aria-describedby={d} list={`${id}-options`} placeholder="Select or type a category" invalid={!!errors.category} {...register("category")} /><datalist id={`${id}-options`}>{categories.map((c) => <option key={c} value={c} />)}</datalist></>}
      </Field>
      <Field label="Description" required error={errors.description?.message}>{(id, d) => <Textarea id={id} aria-describedby={d} rows={3} invalid={!!errors.description} {...register("description")} />}</Field>
      <Field label="Learning outcomes" required hint="One per line" error={errors.outcomes?.message}>{(id, d) => <Textarea id={id} aria-describedby={d} rows={4} invalid={!!errors.outcomes} {...register("outcomes")} />}</Field>
      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
        <Button variant="outline" onClick={onDone}>Cancel</Button>
        <Button type="submit" loading={isSubmitting}>{initial ? "Save changes" : "Add domain"}</Button>
      </div>
    </form>
  );
}

function DomainsView({ initialQuery, openNew }: QueryProps) {
  const d = useAdminDomains();
  const config = useConfig();
  const toast = useToast();
  const [q, setQ] = useState(initialQuery);
  const [category, setCategory] = useState("all");
  const [status, setStatus] = useState("all");
  const [editing, setEditing] = useState<Domain | "new" | null>(openNew ? "new" : null);
  const [viewing, setViewing] = useState<string | null>(null);
  const [toggle, setToggle] = useState<Domain | null>(null);
  const domainCategories = useMemo(() => [...new Set(d.domains.map((x) => x.category))].sort(), [d.domains]);

  const stats = useMemo(() => {
    const m = new Map<string, { students: number; tasks: number }>();
    d.domains.forEach((x) => m.set(x.id, { students: d.counts.get(x.id)?.enrollments ?? 0, tasks: d.counts.get(x.id)?.tasks ?? 0 }));
    return m;
  }, [d.domains, d.counts]);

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
  const viewedBase = viewing ? d.domains.find((x) => x.id === viewing) : undefined;
  const viewed = viewedBase ? { ...viewedBase, durations: config.data?.allowedDurationsWeeks ?? [] } : undefined;
  const viewedTasks = useQuery(viewing ? `admin:domain-tasks:${viewing}` : null, () => adminApi.domainTasks(viewing!));

  return (
    <div>
      <PageHeader title="Domains" description={`${d.domains.length} internship domains · ${d.domains.filter((x) => x.active !== false).length} active`} action={<Button onClick={() => setEditing("new")}><Plus className="h-4 w-4" aria-hidden /> Add Domain</Button>} />
      <FilterBar active={key !== "|all|all"} onReset={() => { setQ(""); setCategory("all"); setStatus("all"); }}>
        <SearchInput value={q} onChange={setQ} placeholder="Search domains" />
        <FilterSelect label="Filter by category" value={category} onChange={setCategory} options={[{ value: "all", label: "All categories" }, ...domainCategories.map((c) => ({ value: c, label: c }))]} />
        <FilterSelect label="Filter by status" value={status} onChange={setStatus} options={[{ value: "all", label: "All statuses" }, { value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }]} />
      </FilterBar>
      {d.loading ? <Card><LoadingState label="Loading domains" /></Card> : d.error ? <Card><EmptyState icon={<Layers className="h-5 w-5" />} title="Could not load domains" description={errorMessage(d.error)} /></Card> : pg.rows.length === 0 ? (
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
        {editing !== null && <DomainForm initial={editing === "new" ? undefined : editing} categories={domainCategories} onDone={() => setEditing(null)} />}
      </Modal>

      <SideDrawer open={!!viewed} onClose={() => setViewing(null)} title={viewed?.name ?? "Domain"}>
        {viewed && (
          <>
            <DrawerSection title="Details">
              <dl className="divide-y divide-slate-100">
                <InfoRow label="Slug" value={viewed.slug} />
                <InfoRow label="Category" value={viewed.category} />
                <InfoRow label="Status" value={<StatusBadge status={viewed.active !== false ? "active" : "inactive"} />} />
                <InfoRow label="Enrolled students" value={stats.get(viewed.id)?.students ?? 0} />
                <InfoRow label="Linked tasks" value={stats.get(viewed.id)?.tasks ?? 0} />
                <InfoRow label="Durations" value={viewed.durations.map((w) => `${w}w`).join(", ")} />
              </dl>
            </DrawerSection>
            <DrawerSection title="Description"><p className="text-sm text-slate-600">{viewed.description}</p></DrawerSection>
            {viewed.learningOutcomes.length > 0 && <DrawerSection title="Learning outcomes"><ul className="list-disc space-y-1 pl-5 text-sm text-slate-600">{viewed.learningOutcomes.map((o) => <li key={o}>{o}</li>)}</ul></DrawerSection>}
            <DrawerSection title="Tasks">
              <ul className="space-y-1 text-sm">{(viewedTasks.data ?? []).map(mapAdminTask).sort((a, b) => a.order - b.order).map((t) => <li key={t.id} className="flex justify-between gap-2"><span>{t.title}</span><StatusBadge status={t.active ? "active" : "inactive"} /></li>)}</ul>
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
          ? <><strong>{toggle?.name}</strong> will be hidden from new enrollments. Existing {stats.get(toggle?.id ?? "")?.students ?? 0} enrollment(s) are not affected.</>
          : <><strong>{toggle?.name}</strong> will be available for new enrollments again.</>}
        onConfirm={async () => {
          if (!toggle) return;
          try {
            await adminApi.setDomainStatus(toggle.id, toggle.active === false);
            invalidate("admin:domains", "domains:", "admin:stats");
            toast(`${toggle.name} ${toggle.active === false ? "activated" : "deactivated"}.`);
          } catch (e) {
            toast(errorMessage(e), "error");
          }
          setToggle(null);
        }}
      />
    </div>
  );
}

export const AdminDomainsView = withQuery(DomainsView);
