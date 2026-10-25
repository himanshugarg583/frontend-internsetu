"use client";

import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Eye, ListChecks, Pencil, Plus, Power } from "lucide-react";
import { Badge, Button, Field, Input, InfoRow, Modal, Select, Tabs, Textarea } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { ConfirmDialog, DataTable, DrawerSection, EmptyState, FilterBar, FilterSelect, PageHeader, Pagination, SearchInput, SideDrawer, StatusBadge, TableCard, type Column } from "@/components/admin/admin-ui";
import { useAdminData, usePagination, withQuery, type QueryProps } from "@/hooks/use-admin";
import { useDemoStore } from "@/store/demo-store";
import { randomId } from "@/lib/utils";
import type { AdminTask, LinkRequirement } from "@/types";

const taskSchema = z
  .object({
    title: z.string().trim().min(5, "Title must be at least 5 characters").max(80),
    description: z.string().trim().min(15, "Description must be at least 15 characters").max(300),
    instructions: z.string().trim().min(5, "Add at least one instruction"),
    type: z.enum(["joining", "domain"]),
    domainId: z.string(),
    requires: z.enum(["github", "linkedin", "both"]),
    order: z.coerce.number<number>().int("Must be a whole number").min(0, "Order must be 0 or more").max(50),
  })
  .refine((v) => v.type === "joining" || v.domainId !== "", { path: ["domainId"], message: "Select a domain for domain tasks" });
type TaskValues = z.input<typeof taskSchema>;

const reqLabel = (r: LinkRequirement[]) => (r.length === 2 ? "GitHub + LinkedIn" : r[0] === "github" ? "GitHub" : "LinkedIn");

function TaskForm({ initial, onDone }: { initial?: AdminTask; onDone: () => void }) {
  const d = useAdminData();
  const saveTask = useDemoStore((s) => s.saveTask);
  const toast = useToast();
  const { register, handleSubmit, control, formState: { errors } } = useForm<TaskValues>({
    resolver: zodResolver(taskSchema),
    defaultValues: initial
      ? { title: initial.title, description: initial.description, instructions: initial.details.join("\n"), type: initial.type, domainId: initial.domainId ?? "", requires: initial.requires.length === 2 ? "both" : initial.requires[0], order: initial.order }
      : { type: "domain", domainId: "", requires: "github", order: 1 },
  });
  const type = useWatch({ control, name: "type" });
  const submit = (raw: TaskValues) => {
    const v = taskSchema.parse(raw);
    saveTask({
      id: initial?.id ?? randomId("task"),
      title: v.title,
      description: v.description,
      details: v.instructions.split("\n").map((s) => s.trim()).filter(Boolean),
      type: v.type,
      isJoining: v.type === "joining" || undefined,
      domainId: v.type === "joining" ? null : v.domainId,
      requires: v.requires === "both" ? ["github", "linkedin"] : [v.requires],
      order: v.order,
      active: initial?.active ?? true,
    });
    toast(initial ? "Task updated (demo)." : "Task created (demo).");
    onDone();
  };
  return (
    <form onSubmit={handleSubmit(submit)} noValidate className="space-y-4">
      <Field label="Task title" required error={errors.title?.message}>{(id, dd) => <Input id={id} aria-describedby={dd} invalid={!!errors.title} {...register("title")} />}</Field>
      <Field label="Description" required error={errors.description?.message}>{(id, dd) => <Textarea id={id} aria-describedby={dd} rows={2} invalid={!!errors.description} {...register("description")} />}</Field>
      <Field label="Instructions" required hint="One instruction per line" error={errors.instructions?.message}>{(id, dd) => <Textarea id={id} aria-describedby={dd} rows={4} invalid={!!errors.instructions} {...register("instructions")} />}</Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Task type" required>{(id) => <Select id={id} {...register("type")}><option value="joining">Joining task</option><option value="domain">Domain task</option></Select>}</Field>
        <Field label="Domain" required={type === "domain"} error={errors.domainId?.message}>
          {(id, dd) => <Select id={id} aria-describedby={dd} disabled={type === "joining"} invalid={!!errors.domainId} {...register("domainId")}><option value="">{type === "joining" ? "All domains" : "Select domain"}</option>{d.domains.map((x) => <option key={x.id} value={x.id}>{x.name}</option>)}</Select>}
        </Field>
        <Field label="Submission requirement" required>{(id) => <Select id={id} {...register("requires")}><option value="github">GitHub URL</option><option value="linkedin">LinkedIn URL</option><option value="both">Both GitHub and LinkedIn</option></Select>}</Field>
        <Field label="Display order" required error={errors.order?.message}>{(id, dd) => <Input id={id} type="number" min={0} aria-describedby={dd} invalid={!!errors.order} {...register("order")} />}</Field>
      </div>
      <div className="flex justify-end gap-2 border-t border-slate-100 pt-4">
        <Button variant="outline" onClick={onDone}>Cancel</Button>
        <Button type="submit">{initial ? "Save changes" : "Create task"}</Button>
      </div>
    </form>
  );
}

type TabKey = "all" | "joining" | "domain";

function TasksView({ initialQuery, openNew }: QueryProps) {
  const d = useAdminData();
  const setTaskActive = useDemoStore((s) => s.setTaskActive);
  const toast = useToast();
  const [tab, setTab] = useState<TabKey>("all");
  const [q, setQ] = useState(initialQuery);
  const [domain, setDomain] = useState("all");
  const [status, setStatus] = useState("all");
  const [editing, setEditing] = useState<AdminTask | "new" | null>(openNew ? "new" : null);
  const [viewing, setViewing] = useState<string | null>(null);
  const [toggle, setToggle] = useState<AdminTask | null>(null);

  const filtered = useMemo(() => {
    const term = q.trim().toLowerCase();
    return d.adminTasks
      .filter((t) =>
        (tab === "all" || t.type === tab) &&
        (!term || t.title.toLowerCase().includes(term) || t.description.toLowerCase().includes(term)) &&
        (domain === "all" || t.domainId === domain) &&
        (status === "all" || (t.active ? "active" : "inactive") === status),
      )
      .sort((a, b) => (a.domainId ?? "").localeCompare(b.domainId ?? "") || a.order - b.order);
  }, [d.adminTasks, tab, q, domain, status]);
  const key = [tab, q, domain, status].join("|");
  const pg = usePagination(filtered, key, 10);
  const viewed = viewing ? d.adminTasks.find((t) => t.id === viewing) : undefined;
  const submissionCount = (id: string) => d.submissions.filter((s) => s.taskId === id).length;

  const columns: Column<AdminTask>[] = [
    { key: "order", header: "#", render: (t) => <span className="text-slate-500">{t.order}</span> },
    { key: "title", header: "Task", render: (t) => <div className="max-w-xs"><p className="font-medium text-slate-900">{t.title}</p><p className="truncate text-xs text-slate-500">{t.description}</p></div> },
    { key: "type", header: "Type", render: (t) => <Badge tone={t.type === "joining" ? "purple" : "blue"}>{t.type === "joining" ? "Joining" : "Domain"}</Badge> },
    { key: "domain", header: "Domain", render: (t) => (t.domainId ? d.domainById.get(t.domainId)?.name ?? t.domainId : <span className="text-slate-500">All domains</span>) },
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
      <PageHeader title="Tasks" description={`${d.adminTasks.length} tasks across ${d.domains.length} domains. Changes apply to the local demo catalogue.`} action={<Button onClick={() => setEditing("new")}><Plus className="h-4 w-4" aria-hidden /> Create Task</Button>} />
      <TableCard>
        <div className="mb-4">
          <Tabs<TabKey> label="Task type" value={tab} onChange={setTab} tabs={[
            { value: "all", label: `All Tasks (${d.adminTasks.length})` },
            { value: "joining", label: `Joining Tasks (${d.adminTasks.filter((t) => t.type === "joining").length})` },
            { value: "domain", label: `Domain Tasks (${d.adminTasks.filter((t) => t.type === "domain").length})` },
          ]} />
        </div>
        <FilterBar active={q !== "" || domain !== "all" || status !== "all"} onReset={() => { setQ(""); setDomain("all"); setStatus("all"); }}>
          <SearchInput value={q} onChange={setQ} placeholder="Search tasks" />
          <FilterSelect label="Filter by domain" value={domain} onChange={setDomain} options={[{ value: "all", label: "All domains" }, ...d.domains.map((x) => ({ value: x.id, label: x.name }))]} />
          <FilterSelect label="Filter by status" value={status} onChange={setStatus} options={[{ value: "all", label: "All statuses" }, { value: "active", label: "Active" }, { value: "inactive", label: "Inactive" }]} />
        </FilterBar>
        <DataTable caption="Tasks" columns={columns} rows={pg.rows} rowKey={(t) => t.id} empty={<EmptyState icon={<ListChecks className="h-5 w-5" />} title="No tasks match your filters" />} />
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
            <DrawerSection title="Instructions"><ol className="list-decimal space-y-1 pl-5 text-sm text-slate-600">{viewed.details.map((x) => <li key={x}>{x}</li>)}</ol></DrawerSection>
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
          ? <><strong>{toggle?.title}</strong> will be marked inactive in the demo catalogue. Existing submissions ({submissionCount(toggle?.id ?? "")}) are kept.</>
          : <><strong>{toggle?.title}</strong> will be marked active again.</>}
        onConfirm={() => {
          if (!toggle) return;
          setTaskActive(toggle.id, !toggle.active);
          toast(`Task ${toggle.active ? "deactivated" : "activated"} (demo).`);
          setToggle(null);
        }}
      />
    </div>
  );
}

export const AdminTasksView = withQuery(TasksView);
