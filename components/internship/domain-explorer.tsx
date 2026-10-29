"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { useForm, useWatch } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { AlertTriangle, Search, SearchX, Star } from "lucide-react";
import { Badge, Button, Card, EmptyState, Field, Input, Modal, Select, Spinner } from "@/components/ui";
import { useToast } from "@/components/ui/toast";
import { useConfig, useInternship, qk } from "@/hooks/use-internship";
import { errorMessage } from "@/lib/api/client";
import { studentApi } from "@/lib/api/endpoints";
import { mapDomain } from "@/lib/api/mappers";
import { useQuery } from "@/lib/api/query";
import { cn, formatDate } from "@/lib/utils";
import { enrollSchema, type EnrollValues } from "@/lib/validation";
import type { Domain, DomainCategory } from "@/types";

const addWeeks = (isoDate: string, weeks: number) => {
  const d = new Date(`${isoDate}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + weeks * 7 - 1);
  return d.toISOString().slice(0, 10);
};
const todayIst = () => new Date(Date.now() + 5.5 * 3600_000).toISOString().slice(0, 10);

export function DomainExplorer() {
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState<DomainCategory | "all">("all");
  const [selected, setSelected] = useState<Domain | null>(null);
  const { internship, domain: enrolledDomain } = useInternship();
  const config = useConfig();
  const list = useQuery(qk.domains, () => studentApi.domains());
  const domains = useMemo(() => (list.data?.items ?? []).map((d) => mapDomain(d, config.data?.allowedDurationsWeeks ?? [])), [list.data, config.data]);
  const domainCategories = useMemo(() => [...new Set(domains.map((d) => d.category))].sort(), [domains]);

  const filtered = useMemo(
    () =>
      domains.filter(
        (d) =>
          (category === "all" || d.category === category) &&
          (d.name.toLowerCase().includes(query.toLowerCase()) || d.description.toLowerCase().includes(query.toLowerCase())),
      ),
    [domains, query, category],
  );

  if (list.loading) return <Spinner label="Loading domains" />;
  if (list.error)
    return <Card><EmptyState icon={<AlertTriangle className="h-6 w-6" />} title="Could not load domains" description={errorMessage(list.error)} action={<Button variant="outline" onClick={() => void list.refetch()}>Try again</Button>} /></Card>;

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
                <p className="mt-3 text-xs text-slate-500">Durations: {d.durations.join(", ")} weeks</p>
                <Button className="mt-4" variant={isMine ? "secondary" : internship ? "outline" : "primary"} disabled={Boolean(internship)} onClick={() => setSelected(d)}>
                  {isMine ? "Currently Enrolled" : internship ? "One internship at a time" : "Enroll"}
                </Button>
              </Card>
            );
          })}
        </div>
      )}
      <EnrollModal domain={selected} durations={config.data?.allowedDurationsWeeks ?? []} onClose={() => setSelected(null)} />
    </div>
  );
}

const DURATION_FEES: Record<number, number> = {
  4: 129,
  6: 169,
  8: 199,
  12: 299,
  16: 399,
  20: 499,
  24: 599,
};

function EnrollModal({ domain, durations, onClose }: { domain: Domain | null; durations: number[]; onClose: () => void }) {
  const router = useRouter();
  const toast = useToast();
  const { enroll } = useInternship();
  const config = useConfig();
  const minDate = todayIst();
  const { register, handleSubmit, control, reset, formState: { errors, isSubmitting } } = useForm<EnrollValues>({
    resolver: zodResolver(enrollSchema),
    defaultValues: { durationWeeks: durations[0] ?? 4, startDate: minDate },
  });
  const [dur, start] = useWatch({ control, name: ["durationWeeks", "startDate"] });

  const close = () => { reset(); onClose(); };
  const onSubmit = async (v: EnrollValues) => {
    if (!domain) return;
    const res = await enroll(domain.id, v.durationWeeks, v.startDate);
    if (!res.ok) { toast(res.error, "error"); return; }
    toast(`Enrolled in ${domain.name}. Your offer letter is ready.`);
    close();
    router.push("/dashboard");
  };

  return (
    <Modal open={Boolean(domain)} onClose={close} title={`Enroll in ${domain?.name ?? ""}`}
      footer={<><Button variant="outline" onClick={close}>Cancel</Button><Button type="submit" form="enroll-form" loading={isSubmitting}>Confirm Enrollment</Button></>}>
      <form id="enroll-form" onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
        <Field label="Duration" required error={errors.durationWeeks?.message}>
          {(id, d) => (
            <Select id={id} aria-describedby={d} {...register("durationWeeks", { valueAsNumber: true })}>
              {durations.map((w) => {
                const price = config.data?.durationFees?.[w] ?? DURATION_FEES[w];
                return (
                  <option key={w} value={w}>
                    {w} week{w > 1 ? "s" : ""}{price ? ` — ₹${price} (incl. GST)` : ""}
                  </option>
                );
              })}
            </Select>
          )}
        </Field>
        <Field label="Start date" required error={errors.startDate?.message}>
          {(id, d) => <Input id={id} aria-describedby={d} type="date" min={minDate} invalid={!!errors.startDate} {...register("startDate")} />}
        </Field>
        {start && dur > 0 && (
          <p className="text-sm text-slate-600">
            Your internship will run from <strong>{formatDate(start)}</strong> to <strong>{formatDate(addWeeks(start, dur))}</strong>
            {(() => {
              const price = config.data?.durationFees?.[dur] ?? DURATION_FEES[dur];
              return price ? <> ({dur} weeks — <strong>₹{price}</strong> incl. GST)</> : null;
            })()}.
          </p>
        )}
      </form>
    </Modal>
  );
}

