"use client";

import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, ListChecks, Pencil, Plus, Power } from "lucide-react";
import { Badge, Button, Field, Input, InfoRow, Modal, Select, Tabs, Textarea } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog, DataTable, DrawerSection, EmptyState, FilterBar, FilterSelect, LoadingState, PageHeader, Pagination, SearchInput, SideDrawer, StatusBadge, TableCard, type Column } from "@/components/admin/admin-ui";
import { useAdminDomains, useDebounced, useServerTable, withQuery, type QueryProps } from "@/hooks/use-admin";
import { errorMessage } from "@/lib/api/client";
import { adminApi } from "@/lib/api/endpoints";
import { joinTaskDescription, mapAdminTask } from "@/lib/api/mappers";
import { invalidate, useQuery } from "@/lib/api/query";
import type { AdminTask, LinkRequirement } from "@/types";

const taskSchema = z
  .object({
    title: z.string().trim().min(5, "Title must be at least 5 characters").max(80),
    description: z.string().trim().min(15, "Description must be at least 15 characters").max(1000),
    instructions: z.string().trim().min(5, "Add at least one instruction"),
    type: z.enum(["joining", "domain"]),
    domainId: z.string(),
    requires: z.enum(["github", "linkedin", "both"]),
    order: z.coerce.number<number>().int("Must be a whole number").min(0, "Order must be 0 or more").max(50),
  })
  .refine((v) => v.domainId !== "", { path: ["domainId"], message: "Select a domain" });
type TaskValues = z.input<typeof taskSchema>;

const reqLabel = (r: LinkRequirement[]) => (r.length === 2 ? "GitHub + LinkedIn" : r[0] === "github" ? "GitHub" : "LinkedIn");

function TaskForm({ initial, onDone }: { initial?: AdminTask; onDone: () => void }) {
  const d = useAdminDomains();
  const toast = useToast();
  const { register, handleSubmit, control, setError, formState: { errors, isSubmitting } } = useForm<TaskValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: initial
      ? { title: initial.title, description: initial.description, instructions: initial.details.join("\n"), type: initial.type, domainId: initial.domainId ?? "", requires: initial.requires.length === 2 ? "both" : initial.requires[0], order: initial.order }
      : { type: "domain", domainId: "", requires: "github", order: 1 },
  });
  const type = useWatch({ control, name: "type" });
  const submit = async (raw: TaskValues) => {
    const v = taskSchema.parse(raw);
    const body = {
      title: v.title,
      description: joinTaskDescription(v.description, v.instructions.split("\n").map((s) => s.trim()).filter(Boolean)),
      sequence: v.order,
      requiresGithub: v.requires !== "linkedin",
      requiresLinkedin: v.requires !== "github",
    };
    try {
      if (initial) await adminApi.updateTask(initial.id, body);
      else await adminApi.createTask(v.domainId, { ...body, isJoiningTask: v.type === "joining" });
    } catch (e) {
      setError(/sequence|duplicate/i.test(errorMessage(e)) ? "order" : "title", { message: /duplicate/i.test(errorMessage(e)) ? "Another task in this domain already uses this display order." : errorMessage(e) });
      return;
    }
    invalidate("admin:tasks", "admin:domain-tasks:", "admin:domains");
    toast(initial ? "Task updated." : "Task created.");
    onDone();
  };
  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
      <Field label="Task title" required error={errors.title?.message}>{(id, dd) => <Input id={id} aria-describedby={dd} invalid={!!errors.title} {...register("title")} />}</Field>
      <Field label="Description" required error={errors.description?.message}>{(id, dd) => <Textarea id={id} aria-describedby={dd} rows={2} invalid={!!errors.description} {...register("description")} />}</Field>
      <Field label="Instructions" required hint="One instruction per line" error={errors.instructions?.message}>{(id, dd) => <Textarea id={id} aria-describedby={dd} rows={4} invalid={!!errors.instructions} {...register("instructions")} />}</Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Task type" required>{(id) => <Select id={id} disabled={Boolean(initial)} {...register("type")}><option value="joining">Joining task</option><option value="domain">Domain task</option></Select>}</Field>
        <Field label="Domain" required error={errors.domainId?.message}>
          {(id, dd) => <Select id={id} aria-describedby={dd} disabled={Boolean(initial)} invalid={!!errors.domainId} {...register("domainId")}><option value="">{type === "joining" ? "Select domain for joining task" : "Select domain"}</option>{d.domains.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</Select>}
        </Field>
        <Field label="Submission requirement" required>{(id) => <Select id={id} {...register("requires")}><option value="github">GitHub URL</option><option value="linkedin">LinkedIn URL</option><option value="both">Both GitHub and LinkedIn</option></Select>}</Field>
        <Field label="Display order" required error={errors.order?.message}>{(id, dd) => <Input id={id} type="number" min={0} aria-describedby={dd} invalid={!!errors.order} {...register("order")} />}</Field>
      </div>
      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
        <Button variant="outline" onClick={onDone}>Cancel</Button>
        <Button type="submit" loading={isSubmitting}>{initial ? "Save changes" : "Create task"}</Button>
      </div>
    </form>
  );
}

type TabKey = "all" | "joining" | "domain";

function TasksView({ initialQuery, openNew }: QueryProps) {
  const d = useAdminDomains();
  const toast = useToast();
  const [tab, setTab] = useState<TabKey>("all");
  const [q, setQ] = useState(initialQuery);
  const [domain, setDomain] = useState("all");
  const [status, setStatus] = useState("all");
  const [editing, setEditing] = useState<AdminTask | "new" | null>(openNew ? "new" : null);
  const [viewing, setViewing] = useState<string | null>(null);
  const [toggle, setToggle] = useState<AdminTask | null>(null);
  const search = useDebounced(q.trim());

  const table = useServerTable("tasks", adminApi.tasks, {
    type: tab === "all" ? undefined : tab,
    search: search || undefined,
    domainId: domain === "all" ? undefined : domain,
    isActive: status === "all" ? undefined : status === "active",
  }, { pageSize: 10 });
  const items = table.items;
  const filtered = useMemo(() => items.map(mapAdminTask), [items]);
  const pg = table.pg;
  const counts = {
    all: useQuery("admin:tasks:count:all", () => adminApi.tasks({ limit: 1 })).data?.meta.total ?? 0,
    joining: useQuery("admin:tasks:count:joining", () => adminApi.tasks({ limit: 1, type: "joining" })).data?.meta.total ?? 0,
    domain: useQuery("admin:tasks:count:domain", () => adminApi.tasks({ limit: 1, type: "domain" })).data?.meta.total ?? 0,
  };
  const viewed = viewing ? filtered.find((t) => t.id === viewing) : undefined;
  const submissionCount = (id: string) => items.find((t) => t.id === id)?._count?.submissions ?? 0;

  const columns: Column<AdminTask>[] = [
    { key: "order", header: "#", render: (t) => <span className="text-slate-500">{t.order}</span> },
    { key: "title", header: "Task", render: (t) => <div className="max-w-xs"><p className="font-medium text-slate-900">{t.title}</p><p className="truncate text-xs text-slate-500">{t.description}</p></div> },
    { key: "type", header: "Type", render: (t) => <Badge tone={t.type === "joining" ? "purple" : "blue"}>{t.type === "joining" ? "Joining" : "Domain"}</Badge> },
    { key: "domain", header: "Domain", render: (t) => (t.domainId ? d.domainById.get(t.domainId)?.name ?? items.find((x) => x.id === t.id)?.domain?.name ?? t.domainId : <span className="text-slate-500">All domains</span>) },
    { key: "req", header: "Requires", render: (t) => <span className="whitespace-nowrap text-slate-600">{reqLabel(t.requires)}</span> },
    { key: "status", header: "Status", render: (t) => <StatusBadge status={t.active ? "active" : "inactive"} /> },
    {
      key: "actions", header: "Actions", render: (t) => (
        <div className="flex gap-1">
          <Button size="sm" variant="ghost" onClick={() => setViewing(t.id)} aria-label={`View ${t.title}`}><Eye className="h-4 w-4" /></Button>
          <Button size="sm" variant="ghost" onClick={() => setEditing(t)} aria-label={`Edit ${t.title}`}><Pencil className="h-4 w-4" /></Button>
          <Button size="sm" variant="ghost" onClick={() => setToggle(t)} aria-label={`${t.active ? "Deactivate" : "Activate"} ${t.title}`}><Power className={t.active ? "h-4 w-4 text-red-600" : "h-4 w-4 text-emerald-600"} /></Button>
        </div>
      ),
    },
  ];

  return (
    <div>
      <PageHeader title="Tasks" description={`${counts.all} tasks across ${d.domains.length} domains.`} action={<Button onClick={() => setEditing("new")}><Plus className="h-4 w-4" aria-hidden /> Create Task</Button>} />
      <TableCard>
        <div className="mb-4">
          <Tabs<TabKey> label="Task type" value={tab} onChange={setTab} tabs={[
            { value: "all", label: `All Tasks (${counts.all})` },
            { value: "joining", label: `Joining Tasks (${counts.joining})` },
            { value: "domain", label: `Domain Tasks (${counts.domain})` },
          ]} />
        </div>
        <FilterBar active={q !== "" || domain !== "all" || status !== "all"} onReset={() => { setQ(""); setDomain("all"); setStatus("all"); }}>
          <SearchInput value={q} onChange={setQ} placeholder="Search tasks" />
          <FilterSelect label="Filter by domain" value={domain} onChange={setDomain} options={[{ value: "all", label: "All domains" }, ...d.domains.map((x) => ({ value: x.id, label: x.name }))]} />
          <FilterSelect label="Filter by status" value={status} onChange={setStatus} options={[{ value: "all", label: "All statuses" }, { value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }]} />
        </FilterBar>
        {table.loading ? <LoadingState label="Loading tasks" /> : table.error ? <EmptyState icon={<ListChecks className="h-5 w-5" />} title="Could not load tasks" description={errorMessage(table.error)} /> : <DataTable caption="Tasks" columns={columns} rows={filtered} rowKey={(t) => t.id} empty={<EmptyState icon={<ListChecks className="h-5 w-5" />} title="No tasks match your filters" />} />}
        <Pagination {...pg} />
      </TableCard>

      <Modal open={editing !== null} onClose={() => setEditing(null)} title={editing === "new" ? "Create task" : "Edit task"} size="lg">
        {editing !== null && <TaskForm initial={editing === "new" ? undefined : editing} onDone={() => setEditing(null)} />}
      </Modal>

      <SideDrawer open={!!viewed} onClose={() => setViewing(null)} title={viewed?.title ?? "Task"}>
        {viewed && (
          <>
            <DrawerSection title="Details">
              <dl className="divide-y divide-slate-100">
                <InfoRow label="Type" value={viewed.type === "joining" ? "Joining task" : "Domain task"} />
                <InfoRow label="Domain" value={viewed.domainId ? d.domainById.get(viewed.domainId)?.name : "All domains"} />
                <InfoRow label="Submission requirement" value={reqLabel(viewed.requires)} />
                <InfoRow label="Display order" value={viewed.order} />
                <InfoRow label="Status" value={<StatusBadge status={viewed.active ? "active" : "inactive"} />} />
                <InfoRow label="Submissions received" value={submissionCount(viewed.id)} />
              </dl>
            </DrawerSection>
            <DrawerSection title="Description"><p className="text-sm text-slate-600">{viewed.description}</p></DrawerSection>
            {viewed.details.length > 0 && <DrawerSection title="Instructions"><ol className="list-decimal space-y-1 pl-5 text-sm text-slate-600">{viewed.details.map((x) => <li key={x}>{x}</li>)}</ol></DrawerSection>}
          </>
        )}
      </SideDrawer>

      <ConfirmDialog
        open={!!toggle}
        onClose={() => setToggle(null)}
        title={toggle?.active ? "Deactivate task?" : "Activate task?"}
        tone={toggle?.active ? "danger" : "success"}
        confirmLabel={toggle?.active ? "Deactivate" : "Activate"}
        message={toggle?.active
          ? <><strong>{toggle?.title}</strong> will be hidden from students. Existing submissions ({submissionCount(toggle?.id ?? "")}) are kept.</>
          : <><strong>{toggle?.title}</strong> will be marked active again.</>}
        onConfirm={async () => {
          if (!toggle) return;
          try {
            await adminApi.setTaskStatus(toggle.id, !toggle.active);
            invalidate("admin:tasks", "admin:domain-tasks:", "admin:domains");
            toast(`Task ${toggle.active ? "deactivated" : "activated"}.`);
          } catch (e) {
            toast(errorMessage(e), "error");
          }
          setToggle(null);
        }}
      />
    </div>
  );
}

export const AdminTasksView = withQuery(TasksView);
