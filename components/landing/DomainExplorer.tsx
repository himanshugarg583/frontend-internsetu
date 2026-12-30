"use client";

import { useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { RotateCcw, Search, SearchX, SlidersHorizontal } from "lucide-react";
import { allDurations, allSkills, domainCategories, landingDomains } from "@/data/domains";
import { DomainCard } from "./DomainCard";
import { Tilt, Unfold } from "./home3d/motion-3d";

export function DomainExplorer() {
  const params = useSearchParams();
  const router = useRouter();
  const [q, setQ] = useState(params.get("q") ?? "");
  const [category, setCategory] = useState("");
  const [skills, setSkills] = useState<string[]>([]);
  const [duration, setDuration] = useState("");
  const [availableOnly, setAvailableOnly] = useState(false);

  const results = useMemo(() => {
    const term = q.trim().toLowerCase();
    return landingDomains.filter((d) =>
      (!term || d.name.toLowerCase().includes(term) || d.description.toLowerCase().includes(term) || d.skills.some((s) => s.toLowerCase().includes(term))) &&
      (!category || d.category === category) &&
      skills.every((s) => d.skills.includes(s)) &&
      (!duration || d.durations.includes(Number(duration))) &&
      (!availableOnly || d.available),
    );
  }, [q, category, skills, duration, availableOnly]);

  const active = Boolean(q || category || skills.length || duration || availableOnly);
  const reset = () => {
    setQ(""); setCategory(""); setSkills([]); setDuration(""); setAvailableOnly(false);
    if (params.get("q")) router.replace("/explore-internships", { scroll: false });
  };
  const toggleSkill = (s: string) => setSkills((cur) => (cur.includes(s) ? cur.filter((x) => x !== s) : [...cur, s]));
  const field = "h-11 w-full rounded-xl border border-slate-300 bg-white px-3 text-sm text-slate-800 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20";

  return (
    <div id="domains" className="scroll-mt-24">
      <div className="slab3d rounded-2xl border border-slate-200 bg-white p-4 sm:p-5">
        <div className="grid gap-3 md:grid-cols-[2fr_1fr_1fr]">
          <label className="relative block">
            <span className="sr-only">Search domains</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden />
            <input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search by domain or skill…" className={`${field} pl-9`} />
          </label>
          <label>
            <span className="sr-only">Category</span>
            <select value={category} onChange={(e) => setCategory(e.target.value)} className={field}>
              <option value="">All categories</option>
              {domainCategories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </label>
          <label>
            <span className="sr-only">Duration</span>
            <select value={duration} onChange={(e) => setDuration(e.target.value)} className={field}>
              <option value="">Any duration</option>
              {allDurations.map((d) => <option key={d} value={d}>{d} weeks</option>)}
            </select>
          </label>
        </div>
        <fieldset className="mt-4">
          <legend className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-slate-500"><SlidersHorizontal className="h-3.5 w-3.5" aria-hidden />Skills</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {allSkills.map((s) => {
              const on = skills.includes(s);
              return (
                <button key={s} type="button" aria-pressed={on} onClick={() => toggleSkill(s)}
                  className={`rounded-full border px-3 py-1 text-xs font-medium transition focus-visible:outline-2 focus-visible:outline-indigo-600 ${on ? "border-indigo-600 bg-indigo-600 text-white" : "border-slate-200 bg-white text-slate-600 hover:border-indigo-300"}`}>{s}</button>
              );
            })}
          </div>
        </fieldset>
        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4">
          <label className="flex items-center gap-2 text-sm text-slate-700">
            <input type="checkbox" checked={availableOnly} onChange={(e) => setAvailableOnly(e.target.checked)} className="h-4 w-4 rounded border-slate-300 accent-indigo-600" />
            Show available domains only
          </label>
          <div className="flex items-center gap-3">
            <p className="text-sm text-slate-500" aria-live="polite">{results.length} of {landingDomains.length} domains</p>
            <button type="button" onClick={reset} disabled={!active} className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-semibold text-indigo-700 hover:bg-indigo-50 disabled:cursor-not-allowed disabled:text-slate-300 disabled:hover:bg-transparent">
              <RotateCcw className="h-3.5 w-3.5" aria-hidden />Reset filters
            </button>
          </div>
        </div>
      </div>

      {results.length ? (
        <Unfold rotateX={34} z={-160} origin="50% 0%" className="mt-9"><ul className="grid gap-5 transform-3d sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">{results.map((d) => <li key={d.slug}><Tilt max={7}><DomainCard domain={d} detailed /></Tilt></li>)}</ul></Unfold>
      ) : (
        <div className="mt-8 flex flex-col items-center rounded-2xl border border-dashed border-slate-300 bg-slate-50 px-6 py-16 text-center">
          <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-white text-slate-400 shadow-sm"><SearchX className="h-7 w-7" aria-hidden /></span>
          <h3 className="mt-4 text-lg font-bold text-slate-900">No domains match your filters</h3>
          <p className="mt-1 max-w-sm text-sm text-slate-600">Try a different search term, remove some skills or choose another category.</p>
          <button type="button" onClick={reset} className="btn-primary mt-6">Clear all filters</button>
        </div>
      )}
    </div>
  );
}
