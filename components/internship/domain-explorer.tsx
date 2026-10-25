"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Search, SearchX, Star } from "lucide-react";
import { Badge, Button, Card, DemoBanner, EmptyState, Field, Input, Modal, Select } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { DEMO_TODAY, domainCategories, domains, durationOptions } from "@/data";
import { useInternship } from "@/hooks/use-internship";
import { addMonths, cn, formatDate } from "@/lib/utils";
import { enrollSchema, type EnrollValues } from "@/lib/validation";
import type { Domain, DomainCategory } from "@/types";

export function DomainExplorer() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<DomainCategory | "all">("all");
  const [selected, setSelected] = useState<Domain | null>(null);
  const { internship, domain: enrolledDomain } = useInternship();

  const filtered = useMemo(
    () =>
      domains.filter(
        (d) =>
          (category === "all" || d.category === category) &&
          (d.name.toLowerCase().includes(query.toLowerCase()) || d.description.toLowerCase().includes(query.toLowerCase())),
      ),
    [query, category],
  );

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 md:flex-row">
        <div className="relative flex-1">
          <label htmlFor="domain-search" className="sr-only">Search domains</label>
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
          <Input id="domain-search" placeholder="Search domains (e.g. Python, Marketing)" className="pl-9" value={query} onChange={(e) => setQuery(e.target.value)} />
        </div>
      </div>
      <div className="flex flex-wrap gap-2" role="group" aria-label="Filter by category">
        {(["all", ...domainCategories] as const).map((c) => (
          <button
            key={c}
            type="button"
            aria-pressed={category === c}
            onClick={() => setCategory(c)}
            className={cn("rounded-full border px-3 py-1.5 text-sm font-medium transition", category === c ? "border-blue-600 bg-blue-600 text-white" : "border-slate-200 bg-white text-slate-600 hover:bg-slate-50")}
          >
            {c === "all" ? `All (${domains.length})` : c}
          </button>
        ))}
      </div>
      {filtered.length === 0 ? (
        <Card><EmptyState icon={<SearchX className="h-6 w-6" />} title="No domains found" description="Try a different keyword or category." action={<Button variant="outline" onClick={() => { setQuery(""); setCategory("all"); }}>Clear filters</Button>} /></Card>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((d) => {
            const isMine = enrolledDomain?.id === d.id;
            return (
              <Card key={d.id} className="flex flex-col">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold">{d.name}</h3>
                  {d.popular && <Badge tone="amber" icon={<Star className="h-3 w-3" aria-hidden />}>Popular</Badge>}
                </div>
                <p className="mt-1 text-xs text-slate-400">{d.category}</p>
                <p className="mt-2 flex-1 text-sm text-slate-600">{d.description}</p>
                <p className="mt-3 text-xs text-slate-500">Durations: {d.durations.join(", ")} months · 5 tasks</p>
                <Button className="mt-4" variant={isMine ? "secondary" : internship ? "outline" : "primary"} disabled={Boolean(internship)} onClick={() => setSelected(d)}>
                  {isMine ? "Currently Enrolled" : internship ? "One internship at a time" : "Enroll"}
                </Button>
              </Card>
            );
          })}
        </div>
      )}
      <EnrollModal domain={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

function EnrollModal({ domain, onClose }: { domain: Domain | null; onClose: () => void }) {
  const router = useRouter();
  const toast = useToast();
  const { enroll } = useInternship();
  const minDate = DEMO_TODAY.slice(0, 10);
  const { register, handleSubmit, control, reset, formState: { errors, isSubmitting } } = useForm<EnrollValues>({
    resolver: zodResolver(enrollSchema),
    defaultValues: { durationMonths: 3, startDate: minDate },
  });
  const [dur, start] = useWatch({ control, name: ["durationMonths", "startDate"] });

  const close = () => { reset(); onClose(); };
  const onSubmit = async (v: EnrollValues) => {
    if (!domain) return;
    await new Promise((r) => setTimeout(r, 600));
    const res = enroll(domain.id, v.durationMonths, v.startDate);
    if (!res.ok) { toast(res.error, "error"); return; }
    toast(`Enrolled in ${domain.name} (demo). Your offer letter is ready.`);
    close();
    router.push("/dashboard");
  };

  return (
    <Modal open={Boolean(domain)} onClose={close} title={`Enroll in ${domain?.name ?? ""}`}
      footer={<><Button variant="outline" onClick={close}>Cancel</Button><Button type="submit" form="enroll-form" loading={isSubmitting}>Confirm Enrollment</Button></>}>
      <form id="enroll-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <DemoBanner>Mock enrollment — creates a local demo internship and a unique Intern ID in this browser session only.</DemoBanner>
        <Field label="Duration" required error={errors.durationMonths?.message}>
          {(id, d) => <Select id={id} aria-describedby={d} {...register("durationMonths", { valueAsNumber: true })}>{durationOptions.map((m) => <option key={m} value={m}>{m} month{m > 1 ? "s" : ""}</option>)}</Select>}
        </Field>
        <Field label="Start date" required error={errors.startDate?.message}>
          {(id, d) => <Input id={id} aria-describedby={d} type="date" min={minDate} invalid={!!errors.startDate} {...register("startDate")} />}
        </Field>
        {start && dur > 0 && <p className="text-sm text-slate-600">Your internship will run from <strong>{formatDate(start)}</strong> to <strong>{formatDate(addMonths(start, dur))}</strong>.</p>}
      </form>
    </Modal>
  );
}

